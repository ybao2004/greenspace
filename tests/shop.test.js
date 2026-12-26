const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { once } = require('node:events')
const { randomBytes } = require('node:crypto')
const { createApp } = require('../server/app')
const { openStore } = require('../server/store')
const { summarize, monthOf } = require('../src/summary.mjs')

const { requestOptions } = require('../src/api.mjs')
const mongo = process.env.GS_TEST_MONGO === '1'
const uri = mongo ? 'mongodb://127.0.0.1:27193' : undefined
const dbName = 'greenspace_test_' + randomBytes(8).toString('hex')
let server,
  db,
  dir,
  url,
  cookie = '',
  csrf = '',
  receipt
const account = { username: 'admin', password: randomBytes(18).toString('hex') }
const order = {
  name: 'Khách thử',
  phone: '0900000000',
  address: 'Địa chỉ mẫu',
  items: [
    { id: 1, qty: 2 },
    { id: 2, qty: 1 },
  ],
}
before(async () => {
  const base = path.resolve('.local')
  await fs.mkdir(base, { recursive: true })
  dir = await fs.mkdtemp(path.join(base, 'test-'))
  db = await openStore(dir, uri, dbName)
  server = createApp(db, { dbName }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port + '/api/'
})
after(async () => {
  server?.close()
  if (
    dir &&
    path.dirname(dir) === path.resolve('.local') &&
    path.basename(dir).startsWith('test-')
  ) {
    if (mongo) {
      if (db?.client) {
        await db.client.db(dbName).dropDatabase()
        await db.client.close()
      }
    } else await fs.unlink(path.join(dir, 'store.json'))
    await fs.rmdir(dir)
  }
})

async function request(route, method = 'GET', body, expected = 200, token = csrf) {
  const options = requestOptions(method, body, token)
  options.headers.cookie = cookie
  const res = await fetch(url + route, options)
  const data = await res.json()
  assert.equal(res.status, expected, method + ' ' + route + ' ' + (data.error || ''))
  const header = res.headers.get('set-cookie')
  if (header) cookie = header.split(';')[0]
  if (data.csrf) csrf = data.csrf
  return data
}
const snapshot = () => request('admin/data')
const products = 'admin/products/'
const orders = 'admin/orders/'
const cats = 'admin/categories/'

test('B01–B02 · 10 cây, 3 danh mục, chi tiết và mã không tồn tại', async () => {
  assert.equal((await request('products')).length, 10)
  assert.equal((await request('categories')).length, 3)
  assert.equal((await request('products/1')).price, 45000)
  await request('products/999', 'GET', null, 404)
})
test('S01 · khách không có quyền quản trị', async () => {
  assert.equal((await request('session')).setup, true)
  await request('admin/order-alerts', 'GET', null, 401)
  await request('admin/order-alerts?list=1', 'GET', null, 401)
  await request('admin/data', 'GET', null, 401)
  for (const [route, method] of [
    ['admin/products', 'POST'],
    [products + 1, 'PUT'],
    [products + 1, 'DELETE'],
    ['admin/categories', 'POST'],
    [cats + 1, 'PUT'],
    [cats + 1, 'DELETE'],
    [orders + 'demo', 'PATCH'],
    ['admin/contacts/1', 'PATCH'],
  ])
    await request(route, method, {}, 401)
})
test('B04 · từ chối dữ liệu sai và không tạo đơn', async () => {
  for (const b of [
    { name: ' ' },
    { phone: '123' },
    { address: '' },
    { items: [] },
    { items: [{ id: 1, qty: -1 }] },
    { items: [{ id: 1, qty: 0.5 }] },
    {
      items: [
        { id: 1, qty: 1 },
        { id: 1, qty: 1 },
      ],
    },
  ]) {
    const res = await fetch(url + 'orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'X-GreenSpace': '1' },
      body: JSON.stringify({ ...order, ...b }),
    })
    assert.ok([400, 409].includes(res.status))
  }
  await request('orders', 'POST', { ...order, items: [{ id: 1, qty: 99 }] }, 409)
  await request('orders', 'POST', { ...order, items: [{ id: 1, qty: 1, price: 3 }] }, 409)
  await request('orders', 'POST', { ...order, items: [{ id: 999, qty: 1 }] }, 404)
  assert.equal((await db.all('orders')).length, 0)
})
test('B03–B05 · tổng do máy chủ tính và đơn vẫn còn khi mở lại dữ liệu', async () => {
  receipt = await request('orders', 'POST', { ...order, total: 1000 }, 201)
  assert.equal(receipt.total, 155000)
  const reopened = await openStore(dir, uri, dbName)
  const [saved] = await reopened.all('orders')
  await reopened.client?.close()
  assert.equal(saved.id, receipt.id)
  assert.equal(saved.status, 'Chờ xác nhận')
})
test('B06 · lỗi ghi không trả chi tiết nội bộ và không lưu đơn', async () => {
  const put = db.put
  db.put = async () => {
    throw Error('private path')
  }
  try {
    const result = await request('orders', 'POST', order, 500)
    assert.ok(!result.error.includes('private'))
    assert.equal((await db.all('orders')).length, 1)
  } finally {
    db.put = put
  }
})
let contactCode
const inquiry = { name: 'An', email: 'an@example.org', message: 'Cây nào hợp bàn học?' }
test('LH01 · kiểm tra liên hệ, không cho khách xem danh sách', async () => {
  for (const data of [
    { name: ' ' },
    { email: 'a@b' },
    { message: ' ' },
    { message: 'a'.repeat(2001) },
  ])
    await request('contacts', 'POST', { ...inquiry, ...data }, 400)
  assert.equal((await db.all('contacts')).length, 0)
  await request('contacts', 'GET', null, 404)
})
test('LH02 · chỉ trả mã riêng, lưu bền và giới hạn thông tin khi tra cứu', async () => {
  const result = await request('contacts', 'POST', { ...inquiry, resolved: true, reply: 'x' }, 201)
  assert.deepEqual(Object.keys(result), ['code'])
  contactCode = result.code
  assert.match(contactCode, /^[0-9A-F]{32}$/)
  const reopened = await openStore(dir, uri, dbName)
  const [saved] = await reopened.all('contacts')
  await reopened.client?.close()
  assert.ok(!JSON.stringify(saved).includes(contactCode))
  assert.equal(saved.resolved, null)
  assert.equal(saved.reply, '')
  const data = await request('contacts/lookup', 'POST', { code: contactCode.toLowerCase() })
  assert.equal(data.message, inquiry.message)
  assert.equal(data.email, undefined)
  assert.equal(data.name, undefined)
  assert.equal(data.codeHash, undefined)
  assert.equal(data.id, undefined)
  await request('contacts/lookup', 'POST', { code: saved.id }, 400)
  await request('contacts/lookup', 'POST', { code: '0'.repeat(32) }, 404)
})
test('A01 · thiết lập một lần, lưu mật khẩu băm và thay phiên', async () => {
  const old = cookie
  await request('login', 'POST', { ...account, setup: true })
  assert.notEqual(old, cookie)
  const [admin] = await db.all('admins')
  assert.match(admin.hash, /^\$argon2id/)
  assert.ok(!JSON.stringify(admin).includes(account.password))
  assert.equal((await request('session')).admin, true)
  await request('login', 'POST', { ...account, setup: true }, 409)
  const data = await snapshot()
  assert.equal(data.admins, undefined)
  assert.equal(data.orders[0].id, receipt.id)
})
test('LH03 · quản trị đọc, trả lời, mở lại và đánh dấu đã xử lý', async () => {
  const [item] = (await snapshot()).contacts
  assert.equal(item.email, inquiry.email)
  assert.equal(item.codeHash, undefined)
  const path = 'admin/contacts/' + item.id
  const reply = 'Bạn có thể chọn Trầu bà.'
  await request(path, 'PATCH', { reply }, 403, '')
  await request(path, 'PATCH', { reply: ' ' }, 400)
  await request(path, 'PATCH', { resolved: 'x' }, 400)
  await request(path, 'PATCH', { reply })
  await request(path, 'PATCH', { reply }, 409)
  const lookup = () => request('contacts/lookup', 'POST', { code: contactCode })
  assert.equal((await lookup()).reply, reply)
  assert.ok((await lookup()).resolved)
  await request(path, 'PATCH', { resolved: false })
  assert.equal((await lookup()).resolved, null)
  await request(path, 'PATCH', { resolved: true })
  assert.ok((await lookup()).resolved)
  assert.equal((await lookup()).reply, reply)
  await request('admin/contacts/unknown', 'PATCH', { resolved: true }, 404)
  const reopened = await openStore(dir, uri, dbName)
  try {
    const saved = await reopened.all('contacts')
    assert.equal(saved.length, 1)
    assert.equal(saved[0].id, item.id)
    assert.equal(saved[0].reply, reply)
    assert.ok(saved[0].resolved && saved[0].replied)
  } finally {
    await reopened.client?.close()
  }
})
test('S03 · thiếu hoặc sai CSRF', async () => {
  await request(products + 1, 'DELETE', {}, 403, '')
  await request(cats + 1, 'PUT', { name: 'test' }, 403, 'invalid')
  assert.equal((await snapshot()).categories[0].name, 'Cây mọng nước')
})
test('A04–A11 · tạo, sửa, ẩn, hiện, xóa cây và bảo vệ danh mục', async () => {
  const cat = await request('admin/categories', 'POST', { name: 'Danh mục thử' }, 201)
  await request(cats + cat.id, 'PUT', { name: 'Đổi tên' })
  const original = await request('products/1')
  const p = await request(
    'admin/products',
    'POST',
    { ...original, name: 'Thử', categoryId: cat.id },
    201,
  )
  await request(cats + cat.id, 'DELETE', undefined, 409)
  await request(products + p.id, 'PUT', { ...p, price: -1 }, 400)
  await request(products + p.id, 'PUT', { ...p, stock: -1 }, 400)
  await request(products + p.id, 'PUT', { ...p, visible: false })
  assert.equal((await request('products')).length, 10)
  await request('products/' + p.id, 'GET', null, 404)
  await request('orders', 'POST', { ...order, items: [{ id: p.id, qty: 1 }] }, 409)
  await request(products + p.id, 'PUT', { ...p, stock: 0 })
  assert.equal((await request('products/' + p.id)).stock, 0)
  await request('orders', 'POST', { ...order, items: [{ id: p.id, qty: 1 }] }, 409)
  await request(products + p.id, 'DELETE', undefined)
  await request(cats + cat.id, 'DELETE', undefined)
  await request(products + 2, 'DELETE', {}, 409)
})
test('A06, A12–A15 · giá cũ, tồn kho và trạng thái đơn', async () => {
  const p = await request('products/2')
  await request(products + 2, 'PUT', { ...p, price: 70000 })
  const second = await request('orders', 'POST', order, 201)
  assert.equal(second.total, 160000)
  const url1 = orders + receipt.id
  await request(orders + second.id, 'PATCH', { status: 'Đã hủy' })
  await request(url1, 'PATCH', { status: 'Đã giao hàng' }, 409)
  await request(products + 2, 'PUT', { ...p, stock: 0 })
  await request(url1, 'PATCH', { status: 'Đã xác nhận' }, 409)
  await request(products + 2, 'PUT', p)
  for (const status of ['Đã xác nhận', 'Đang giao hàng', 'Đã giao hàng'])
    await request(url1, 'PATCH', { status })
  await request(url1, 'PATCH', { status: 'Đã hủy' }, 409)
  const [cancelled, done] = (await snapshot()).orders
  assert.equal(cancelled.status, 'Đã hủy')
  assert.equal(done.total, 155000)
  assert.ok(done.delivered)
})
test('A03, A16–A18 · chỉ tính đơn đã giao, tháng Việt Nam và ngưỡng tồn', async () => {
  await request('orders', 'POST', order, 201)
  const data = await snapshot()
  const s = summarize(data.products, data.orders, monthOf(new Date()))
  assert.equal(s.revenue, 155000)
  assert.deepEqual(
    s.sales.map((x) => x.qty),
    [2, 1],
  )
  assert.equal(monthOf('2026-12-31T18:00:00Z'), '2027-01')
  const empty = summarize(
    [0, 1, 3, 4].map((stock) => ({ stock })),
    data.orders,
    '2000-01',
  )
  assert.equal(empty.revenue, 0)
  assert.deepEqual(
    empty.low.map((p) => p.stock),
    [1, 3],
  )
})

test('DH01 · mã riêng đọc đúng đơn, không lộ thông tin người nhận', async () => {
  assert.equal(receipt.paymentMethod, 'COD')
  const query = (code, expected = 200) => request('orders/lookup', 'POST', { code }, expected)
  await query(receipt.id, 400)
  await query('0'.repeat(32), 404)
  const view = await query(receipt.code.toLowerCase())
  assert.equal(view.id, receipt.id)
  assert.equal(view.status, 'Đã giao hàng')
  assert.equal(view.total, 155000)
  assert.equal(view.items[1].price, 65000)
  for (const key of ['name', 'phone', 'address', 'note', 'trackingHash', 'code'])
    assert.equal(view[key], undefined)
  assert.ok(!JSON.stringify(await db.all('orders')).includes(receipt.code))
  assert.ok(!(await snapshot()).orders.some((o) => o.trackingHash))
})

test('DH02 · thông báo và quyền cấu hình tài khoản nhận tiền', async () => {
  assert.equal((await request('payment-options')).bank, false)
  await request('orders', 'POST', { ...order, paymentMethod: 'BANK' }, 409)
  await request('orders', 'POST', { ...order, paymentMethod: 'OTHER' }, 400)
  await request('admin/payment', 'PUT', { enabled: true }, 400)
  await request('admin/payment', 'PUT', {}, 403, '')
  const settings = {
    enabled: true,
    bank: 'Ngân hàng thử',
    account: '00000000',
    holder: 'KHO THỬ',
    phone: '0900000000',
    zalo: 'https://zalo.me/0900000000',
  }
  await request('admin/payment', 'PUT', { ...settings, zalo: 'https://example.org' }, 400)
  await request('admin/payment', 'PUT', settings)
  assert.deepEqual(await request('payment-options'), { bank: true })
  const before = await request('admin/order-alerts')
  const r = await request('orders', 'POST', { ...order, paymentMethod: 'BANK' }, 201)
  assert.deepEqual(await request('admin/order-alerts'), { count: before.count + 1, latest: r.id })
  const latest = (await request('admin/order-alerts?list=1')).orders[0]
  assert.equal(latest.id, r.id)
  assert.equal(latest.trackingHash, undefined)
  assert.equal(latest.phone, order.phone)
  await request('admin/payment', 'PUT', { ...settings, account: '00111111' })
  assert.equal(
    (await request('orders/lookup', 'POST', { code: r.code })).transfer.account,
    settings.account,
  )
  await request(orders + r.id, 'PATCH', { status: 'Đã hủy' })
  assert.equal((await request('orders/lookup', 'POST', { code: r.code })).transfer, null)
  await request(orders + r.id + '/payment', 'PATCH', { received: true }, 409)
})

test('DH03 · đối soát chuyển khoản trước khi giao, không tự đánh dấu đã trả', async () => {
  const r = await request('orders', 'POST', { ...order, paymentMethod: 'BANK', paidAt: 'x' }, 201)
  const route = orders + r.id
  const view = () => request('orders/lookup', 'POST', { code: r.code })
  assert.equal((await view()).paidAt, null)
  await request(route, 'PATCH', { status: 'Đã xác nhận' })
  await request(route, 'PATCH', { status: 'Đang giao hàng' }, 409)
  await request(route + '/payment', 'PATCH', { received: true }, 403, '')
  await request(route + '/payment', 'PATCH', { received: true })
  await request(route + '/payment', 'PATCH', { received: true }, 409)
  await request(route, 'PATCH', { status: 'Đang giao hàng' })
  assert.ok((await view()).paidAt)
  assert.equal((await view()).transfer, null)
  assert.equal((await view()).status, 'Đang giao hàng')
  await request('admin/payment', 'PUT', { enabled: false })
  assert.equal((await request('payment-options')).bank, false)
})

test('SP01 · kiểm tra số đo, lưu quy cách trên đơn, cho phép bỏ trống', async () => {
  const p = await request('products/1')
  const spec = { ...p, heightCm: 18.5, potDiameterCm: 9, potMaterial: 'Gốm' }
  for (const bad of [0, -2, '10', 10.05, 1001]) {
    await request(products + 1, 'PUT', { ...spec, heightCm: bad }, 400)
    await request(products + 1, 'PUT', { ...spec, potDiameterCm: bad }, 400)
  }
  await request(products + 1, 'PUT', { ...spec, potMaterial: 'x'.repeat(61) }, 400)
  await request(products + 1, 'PUT', spec)
  assert.equal((await request('products/1')).heightCm, 18.5)
  const r = await request('orders', 'POST', order, 201)
  await request(products + 1, 'PUT', p)
  assert.equal((await request('products/1')).heightCm, null)
  const { items } = await request('orders/lookup', 'POST', { code: r.code })
  assert.deepEqual(
    [items[0].heightCm, items[0].potDiameterCm, items[0].potMaterial],
    [18.5, 9, 'Gốm'],
  )
  await request(orders + r.id, 'PATCH', { status: 'Đã hủy' })
})

const fee = (shippingFee, expected = 200) =>
  request('admin/shipping', 'PUT', { shippingFee }, expected)
const setBank = () =>
  request('admin/payment', 'PUT', {
    enabled: true,
    bank: 'Test',
    holder: 'Test',
    account: '00000000',
    phone: '0900000000',
  })
const move = (r, status, expected = 200) => request(orders + r.id, 'PATCH', { status }, expected)
const stockPair = async () =>
  (await snapshot()).products.filter((p) => p.id <= 2).map((p) => p.stock)

test('VC01 · phân quyền, chống sửa phí, yêu cầu duyệt lại khi đổi phí', async () => {
  await request('admin/shipping', 'PUT', { shippingFee: 100 }, 403, '')
  for (const value of ['15000', -1, 0.1, 1000000001, null]) await fee(value, 400)
  await fee(15000)
  await setBank()
  assert.deepEqual(await request('shipping'), { shippingFee: 15000 })
  const count = (await snapshot()).orders.length
  for (const shippingFee of [undefined, null, 0, 10000, -1, '15000'])
    await request('orders', 'POST', { ...order, shippingFee }, 409)
  assert.equal((await snapshot()).orders.length, count)
  const r = await request(
    'orders',
    'POST',
    { ...order, shippingFee: 15000, total: 1, subtotal: 2 },
    201,
  )
  assert.equal(r.total, r.subtotal + 15000)
  await fee(20000)
  await request('orders', 'POST', { ...order, shippingFee: 15000 }, 409)
  const old = await request('orders/lookup', 'POST', { code: r.code })
  assert.equal(old.shippingFee, 15000)
  assert.equal(old.total, r.total)
  await move(r, 'Đã hủy')
  assert.equal((await request('payment-options')).bank, true)
})

test('DH05 · hủy chuyển khoản chưa thu, hai yêu cầu chỉ hoàn kho một lần', async () => {
  const r = await request(
    'orders',
    'POST',
    { ...order, shippingFee: 20000, paymentMethod: 'BANK' },
    201,
  )
  const start = await stockPair()
  await request(orders + r.id + '/payment', 'PATCH', { received: true }, 409)
  await move(r, 'Đã xác nhận')
  assert.deepEqual(await stockPair(), [start[0] - 2, start[1] - 1])
  const cancel = () =>
    fetch(url + orders + r.id, {
      ...requestOptions('PATCH', { status: 'Đã hủy' }, csrf),
      headers: { ...requestOptions('PATCH', {}, csrf).headers, cookie },
    })
  const both = await Promise.all([cancel(), cancel()])
  assert.deepEqual(both.map((v) => v.status).sort(), [200, 409])
  await request(orders + r.id + '/payment', 'PATCH', { received: true }, 409)
  await move(r, 'Đã xác nhận', 409)
  assert.deepEqual(await stockPair(), start)
  const view = await request('orders/lookup', 'POST', { code: r.code })
  assert.equal(view.status, 'Đã hủy')
  assert.equal(view.transfer, null)
  const opened = await openStore(dir, uri, dbName)
  try {
    assert.equal((await opened.all('orders')).find((o) => o.id === r.id).status, 'Đã hủy')
    assert.deepEqual(
      (await opened.all('products')).filter((p) => p.id <= 2).map((p) => p.stock),
      start,
    )
  } finally {
    await opened.client?.close()
  }
})

test('DH06 · COD hoàn đúng số chậu kể cả khi vừa nhập thêm hàng', async () => {
  const r = await request('orders', 'POST', { ...order, shippingFee: 20000 }, 201)
  const start = await stockPair()
  await move(r, 'Đã xác nhận')
  const p = await request('products/1')
  await request(products + 1, 'PUT', { ...p, stock: p.stock + 4 })
  await move(r, 'Đã hủy')
  assert.deepEqual(await stockPair(), [start[0] + 4, start[1]])
  await move(r, 'Đã hủy', 409)
})

test('VC02 · đơn đã thu hoặc đang giao không thể hủy, doanh thu loại phí', async () => {
  const r = await request(
    'orders',
    'POST',
    { ...order, shippingFee: 20000, paymentMethod: 'BANK' },
    201,
  )
  await move(r, 'Đã xác nhận')
  await request(orders + r.id + '/payment', 'PATCH', { received: true })
  await move(r, 'Đã hủy', 409)
  await move(r, 'Đang giao hàng')
  await move(r, 'Đã hủy', 409)
  await move(r, 'Đã giao hàng')
  const view = await request('orders/lookup', 'POST', { code: r.code })
  assert.equal(view.total, view.subtotal + 20000)
  const month = monthOf(view.delivered)
  assert.equal(summarize([], [view], month).revenue, view.subtotal)
  const legacy = { ...view, subtotal: undefined, shippingFee: undefined }
  assert.equal(summarize([], [legacy], month).revenue, legacy.total)
  await fee(0)
  await request('admin/payment', 'PUT', { enabled: false })
})

test('DH04 · hai đơn cùng tranh tồn, thiếu một dòng không trừ dòng khác', async () => {
  const product = (id) => request('products/' + id)
  const a = await product(1),
    b = await product(2)
  await request(products + 1, 'PUT', { ...a, stock: 4 })
  await request(products + 2, 'PUT', { ...b, stock: 1 })
  const first = await request('orders', 'POST', order, 201)
  const second = await request('orders', 'POST', order, 201)
  const stocks = async () => [(await product(1)).stock, (await product(2)).stock]
  assert.deepEqual(await stocks(), [4, 1])
  const confirm = (r) =>
    fetch(url + orders + r.id, {
      ...requestOptions('PATCH', { status: 'Đã xác nhận' }, csrf),
      headers: { ...requestOptions('PATCH', {}, csrf).headers, cookie },
    })
  const results = await Promise.all([confirm(first), confirm(second)])
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409])
  const winner = results[0].ok ? first : second
  assert.deepEqual(await stocks(), [2, 0])
  await request(orders + winner.id, 'PATCH', { status: 'Đã xác nhận' }, 409)
  await request(products + 1, 'PUT', { ...a, stock: 4, previousStock: 4 }, 409)
  await request(orders + winner.id, 'PATCH', { status: 'Đang giao hàng' })
  await request(orders + winner.id, 'PATCH', { status: 'Đã giao hàng' })
  assert.deepEqual(await stocks(), [2, 0])
  const reopened = await openStore(dir, uri, dbName)
  try {
    const saved = await reopened.all('products')
    assert.equal(saved.find((p) => p.id === 1).stock, 2)
    assert.equal(saved.find((p) => p.id === 2).stock, 0)
    assert.equal(
      (await reopened.all('orders')).find((o) => o.id === winner.id).status,
      'Đã giao hàng',
    )
  } finally {
    await reopened.client?.close()
  }
})

test('A02, S02 · đăng xuất, phiên cũ hết quyền và đăng nhập lại', async () => {
  const old = cookie
  await request('logout', 'POST', {})
  cookie = old
  await request('admin/data', 'GET', null, 401)
  const answer = await request('contacts/lookup', 'POST', { code: contactCode })
  assert.equal(answer.reply, 'Bạn có thể chọn Trầu bà.')
  assert.ok(answer.resolved)
  await request('session')
  await request('login', 'POST', { ...account, password: 'wrong' }, 401)
  await request('login', 'POST', account)
  assert.equal((await snapshot()).products.length, 10)
})
test('S02 · hết thời gian quản trị, truy cập cửa hàng không gia hạn quyền', async () => {
  const short = createApp(db, { idleMs: 1000, dbName }).listen(0, '127.0.0.1')
  await once(short, 'listening')
  const previous = url
  try {
    url = 'http://127.0.0.1:' + short.address().port + '/api/'
    cookie = ''
    await request('session')
    await request('login', 'POST', account)
    await snapshot()
    await new Promise((resolve) => setTimeout(resolve, 650))
    await request('products')
    await request('admin/order-alerts')
    await new Promise((resolve) => setTimeout(resolve, 500))
    await request('admin/data', 'GET', null, 401)
    assert.equal((await request('session')).admin, false)
  } finally {
    short.close()
    url = previous
  }
})
test('A07, A09 · mở lại kho trống sau khi xóa hết cây và danh mục', async () => {
  for (const key of ['products', 'categories']) {
    for (const row of await db.all(key)) await db.remove(key, row.id)
  }
  const reopened = await openStore(dir, uri, dbName)
  try {
    assert.equal((await reopened.all('products')).length, 0)
    assert.equal((await reopened.all('categories')).length, 0)
    assert.ok((await reopened.all('orders')).length)
  } finally {
    await reopened.client?.close()
  }
})

const storage = mongo ? 'MongoDB' : 'JSON'
test(`LH04 · mở kho ${storage} cũ, thêm liên hệ mà vẫn giữ dữ liệu đã có`, async () => {
  const old = {
    admins: [{ id: 1 }],
    orders: [{ id: 'GS-1' }],
    categories: [{ id: 7, name: 'Cây nhỏ' }],
    products: [{ id: 9, categoryId: 7, name: 'Sen đá' }],
  }
  if (mongo) {
    const name = dbName + '_legacy'
    const legacy = db.client.db(name)
    let opened
    try {
      for (const [key, rows] of Object.entries(old))
        await legacy.collection(key).insertMany(structuredClone(rows))
      opened = await openStore(dir, uri, name)
      assert.deepEqual(await opened.all('contacts'), [])
      await opened.put('contacts', { id: 'LH-1' }, true)
      assert.deepEqual(await opened.all('contacts'), [{ id: 'LH-1' }])
      for (const [key, rows] of Object.entries(old)) assert.deepEqual(await opened.all(key), rows)
    } finally {
      await opened?.client.close()
      await legacy.dropDatabase()
    }
    return
  }
  const legacy = await fs.mkdtemp(path.join(path.resolve('.local'), 'legacy-'))
  const file = path.join(legacy, 'store.json')
  try {
    await fs.writeFile(file, JSON.stringify(old))
    const opened = await openStore(legacy)
    assert.deepEqual(await opened.all('contacts'), [])
    assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), old)
    await opened.put('contacts', { id: 'LH-1' }, true)
    assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), {
      ...old,
      contacts: [{ id: 'LH-1' }],
    })
  } finally {
    await fs.unlink(file)
    await fs.rmdir(legacy)
  }
})
test('LH05 · lỗi lưu và giới hạn gửi không tạo liên hệ mới', async () => {
  const store = {
    ...db,
    async put() {
      throw Error('internal path')
    },
  }
  const trial = createApp(store, { dbName }).listen(0, '127.0.0.1')
  await once(trial, 'listening')
  const target = 'http://127.0.0.1:' + trial.address().port + '/api/contacts'
  const count = (await db.all('contacts')).length
  try {
    for (let i = 0; i < 11; i++) {
      const res = await fetch(target, requestOptions('POST', i === 0 ? inquiry : {}))
      assert.equal(res.status, i === 0 ? 500 : i === 10 ? 429 : 400)
      assert.ok(!(await res.text()).includes('internal path'))
    }
    assert.equal((await db.all('contacts')).length, count)
  } finally {
    trial.close()
  }
})
