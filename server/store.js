const fs = require('node:fs/promises')
const path = require('node:path')
const { MongoClient } = require('mongodb')
const seed = require('../data/products.json')

function initial() {
  const categories = [...new Set(seed.map((p) => p.category))].map((name, i) => ({
    id: i + 1,
    name,
  }))
  const products = seed.map(({ category, ...p }) => ({
    ...p,
    categoryId: categories.find((c) => c.name === category).id,
  }))
  return { categories, products, orders: [], contacts: [], admins: [], customers: [] }
}

// Một máy chủ duy nhất xếp hàng các lần ghi, kể cả thao tác xác nhận nhiều cây.
async function openStore(directory, uri, name) {
  let client, db, local
  const file = path.join(directory, 'store.json')
  async function save(data) {
    await fs.writeFile(file + '.tmp', JSON.stringify(data, null, 2), { mode: 0o600 })
    await fs.rename(file + '.tmp', file)
    local = data
  }
  if (uri) {
    if (!name) throw Error('Thiếu MONGODB_DB_NAME')
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 9000 })
    await client.connect()
    db = client.db(name)
    // Không nạp lại cây mẫu khi quản trị đã chủ động xóa hết dữ liệu.
    const existing = (await db.listCollections({}, { nameOnly: true }).toArray()).filter((c) =>
      ['categories', 'products'].includes(c.name),
    )
    const data = initial()
    for (const key of Object.keys(data))
      await db.collection(key).createIndex({ id: 1 }, { unique: true })
    if (!existing.length) {
      for (const key of ['categories', 'products']) await db.collection(key).insertMany(data[key])
    }
  } else {
    await fs.mkdir(directory, { recursive: true })
    try {
      local = JSON.parse(await fs.readFile(file, 'utf8'))
      // Kho cũ chưa có hộp thư/tài khoản khách. Chỉ ghi lại khi người dùng thay đổi dữ liệu.
      local.contacts ??= []
    } catch (e) {
      if (e.code !== 'ENOENT') throw e
      await save(initial())
    }
  }
  // MongoDB độc lập: lưu các mức tồn đích trước khi sửa từng cây.
  // Nếu ứng dụng dừng giữa chừng, đặt lại đúng các mức này khi khởi động.
  async function finishStockChange(id, plan, target = 'Đã xác nhận') {
    for (const { productId, stock } of plan) {
      const result = await db
        .collection('products')
        .updateOne({ id: productId }, { $set: { stock } })
      if (!result.matchedCount) throw Error('Thiếu sản phẩm khi phục hồi đơn')
    }
    await db
      .collection('orders')
      .updateOne(
        { id, stockPlan: { $exists: true } },
        { $set: { status: target }, $unset: { stockPlan: '', stockTarget: '' } },
      )
  }
  let interrupted = Boolean(db)
  async function recover() {
    if (!interrupted) return
    const pending = await db
      .collection('orders')
      .find({ stockPlan: { $exists: true } })
      .toArray()
    for (const row of pending) await finishStockChange(row.id, row.stockPlan, row.stockTarget)
    interrupted = false
  }
  await recover()
  let queue = Promise.resolve()
  return {
    client,
    async all(key) {
      if (!db) return structuredClone(local[key] || [])
      return db
        .collection(key)
        .find({}, { projection: { _id: 0 } })
        .sort({ _id: 1 })
        .toArray()
    },
    async changeOrderStock(order, plan, previous) {
      if (!db) {
        const levels = new Map(plan.map((p) => [p.productId, p.stock]))
        await save({
          ...local,
          products: local.products.map((p) =>
            levels.has(p.id) ? { ...p, stock: levels.get(p.id) } : p,
          ),
          orders: local.orders.map((o) => (o.id === order.id ? order : o)),
        })
        return
      }
      interrupted = true
      const result = await db
        .collection('orders')
        .updateOne(
          { id: order.id, status: previous, stockPlan: { $exists: false } },
          { $set: { stockPlan: plan, stockTarget: order.status } },
        )
      if (!result.matchedCount) throw Object.assign(Error('Đơn đã thay đổi.'), { codeHTTP: 409 })
      await finishStockChange(order.id, plan, order.status)
      interrupted = false
    },
    async put(key, record, insert = false) {
      const { id } = record
      if (db) {
        if (insert) await db.collection(key).insertOne({ ...record })
        else await db.collection(key).replaceOne({ id }, record)
      } else {
        const rows = local[key] || []
        await save({
          ...local,
          [key]: insert ? [...rows, record] : rows.map((r) => (r.id === id ? record : r)),
        })
      }
    },
    async remove(key, id) {
      if (db) await db.collection(key).deleteOne({ id })
      else await save({ ...local, [key]: local[key].filter((r) => r.id !== id) })
    },
    write(fn) {
      const result = queue.then(recover).then(fn)
      queue = result.catch(() => {})
      return result
    },
  }
}
module.exports = { openStore }
