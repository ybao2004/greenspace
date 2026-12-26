const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { once } = require('node:events')
const { randomBytes } = require('node:crypto')
const { createApp } = require('../server/app')
const { openStore } = require('../server/store')
const { requestOptions } = require('../src/api.mjs')

let server, db, dir, url
const allowedOrigin = 'https://greenspace-demo.vercel.app'

before(async () => {
  const base = path.resolve('.local')
  await fs.mkdir(base, { recursive: true })
  dir = await fs.mkdtemp(path.join(base, 'test-webnc-'))
  db = await openStore(dir)
  server = createApp(db, { corsOrigin: allowedOrigin }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port + '/api/'
})

after(async () => {
  server?.close()
  if (dir && path.basename(dir).startsWith('test-webnc-')) {
    await fs.unlink(path.join(dir, 'store.json'))
    await fs.rmdir(dir)
  }
})

function client() {
  let cookie = ''
  return async (route, method = 'GET', body, expected = 200, extraHeaders = {}) => {
    const opts = requestOptions(method, body)
    opts.headers = { ...opts.headers, cookie, ...extraHeaders }
    const res = await fetch(url + route, opts)
    const data = await res.json().catch(() => ({}))
    assert.equal(res.status, expected, `${method} ${route}: ${data.error || res.status}`)
    const sc = res.headers.get('set-cookie')
    if (sc) cookie = sc.split(';')[0]
    return { data, res }
  }
}

test('W01 · Validation họ tên >= 3 và địa chỉ >= 10 ký tự', async () => {
  const req = client()
  await req('orders', 'POST', { name: 'An', phone: '0912345678', address: 'Số 10 đường Lê Duẩn', items: [{ id: 1, qty: 1 }] }, 400)
  await req('orders', 'POST', { name: 'Nguyễn An', phone: '0912345678', address: 'Ngắn', items: [{ id: 1, qty: 1 }] }, 400)
})

test('W02 · Tài khoản khách: register, 409 trùng email, login, đơn riêng & chống BOLA', async () => {
  const cA = client()
  const cB = client()
  const pw = randomBytes(10).toString('hex')

  const { data: regA } = await cA('accounts/register', 'POST', { name: 'Khách A', email: 'a@example.org', phone: '0912345678', password: pw }, 201)
  assert.equal(regA.customer.email, 'a@example.org')
  assert.equal(regA.customer.hash, undefined)

  // Trùng email trả 409
  await cA('accounts/register', 'POST', { name: 'Khách A2', email: 'A@example.org', password: pw }, 409)

  // Sai mật khẩu trả 401
  await cB('accounts/login', 'POST', { email: 'a@example.org', password: 'wrongpassword' }, 401)

  // Đăng nhập bằng tài khoản A rồi đặt đơn
  await cA('accounts/login', 'POST', { email: 'a@example.org', password: pw }, 200)
  const { data: ord } = await cA('orders', 'POST', {
    name: 'Khách A',
    phone: '0912345678',
    address: '12 Lê Duẩn, Buôn Ma Thuột',
    items: [{ id: 1, qty: 1 }],
  }, 201)

  // A thấy đơn của A
  const { data: listA } = await cA('accounts/orders')
  assert.equal(listA.orders.length, 1)
  assert.equal(listA.orders[0].id, ord.id)

  // B chưa đăng nhập -> 401; B đăng ký tài khoản riêng -> không thấy đơn của A (chống BOLA)
  await cB('accounts/orders', 'GET', undefined, 401)
  await cB('accounts/register', 'POST', { name: 'Khách B', email: 'b@example.org', password: pw }, 201)
  const { data: listB } = await cB('accounts/orders')
  assert.equal(listB.orders.length, 0)

  // Đăng xuất
  await cA('accounts/logout', 'POST', {})
  await cA('accounts/orders', 'GET', undefined, 401)
})

test('W03 · CORS whitelist hoạt động khi cấu hình CORS_ORIGIN', async () => {
  const pre = await fetch(url + 'products', {
    method: 'OPTIONS',
    headers: { Origin: allowedOrigin, 'Access-Control-Request-Method': 'POST' },
  })
  assert.equal(pre.status, 204)
  assert.equal(pre.headers.get('access-control-allow-origin'), allowedOrigin)

  const evil = client()
  await evil('orders', 'POST', { name: 'Khách X', phone: '0912345678', address: '12 Lê Duẩn, BMT', items: [{ id: 1, qty: 1 }] }, 403, { Origin: 'https://evil.example' })
})
