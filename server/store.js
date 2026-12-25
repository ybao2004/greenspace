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
  return { categories, products, orders: [], contacts: [], admins: [] }
}

// Mỗi lần ghi chỉ thay đổi một bản ghi. Xếp hàng thao tác ghi trên một máy chủ.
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
    const existing = await db
      .listCollections({ name: { $in: ['categories', 'products'] } }, { nameOnly: true })
      .toArray()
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
      // Kho cũ chưa có hộp thư. Chỉ ghi lại khi người dùng thay đổi dữ liệu.
      local.contacts ??= []
    } catch (e) {
      if (e.code !== 'ENOENT') throw e
      await save(initial())
    }
  }
  let queue = Promise.resolve()
  return {
    client,
    async all(key) {
      if (!db) return structuredClone(local[key])
      return db
        .collection(key)
        .find({}, { projection: { _id: 0 } })
        .sort({ _id: 1 })
        .toArray()
    },
    async put(key, record, insert = false) {
      const { id } = record
      if (db) {
        if (insert) await db.collection(key).insertOne({ ...record })
        else await db.collection(key).replaceOne({ id }, record)
      } else {
        const rows = local[key]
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
      const result = queue.then(fn)
      queue = result.catch(() => {})
      return result
    },
  }
}
module.exports = { openStore }
