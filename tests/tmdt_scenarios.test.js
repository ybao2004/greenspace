const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { once } = require('node:events')
const { randomBytes } = require('node:crypto')
const { createApp } = require('../server/app')
const { openStore } = require('../server/store')
const { signWebhookPayload } = require('../server/tmdt')
const { requestOptions } = require('../src/api.mjs')

const webhookSecret = randomBytes(32).toString('hex')
let server, db, dir, url

function client() {
  let cookie = ''
  let csrf = ''
  return async (route, method = 'GET', body, expected = 200, extraHeaders = {}) => {
    const opts = requestOptions(method, body, csrf)
    opts.headers = { ...opts.headers, cookie, ...extraHeaders }
    const res = await fetch(url + route, opts)
    const data = await res.json().catch(() => ({}))
    assert.equal(res.status, expected, `${method} ${route}: ${data.error || res.status}`)
    const sc = res.headers.get('set-cookie')
    if (sc) cookie = sc.split(';')[0]
    if (data.csrf) csrf = data.csrf
    return data
  }
}

before(async () => {
  const base = path.resolve('.local')
  await fs.mkdir(base, { recursive: true })
  dir = await fs.mkdtemp(path.join(base, 'test-tmdt-'))
  db = await openStore(dir)
  server = createApp(db, { webhookSecret, cookieName: 'gs.tmdt.sid' }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port + '/api/'
})

after(async () => {
  server?.close()
  if (dir && path.basename(dir).startsWith('test-tmdt-')) {
    await fs.unlink(path.join(dir, 'store.json'))
    await fs.rmdir(dir)
  }
})

test('TMDT 10 kịch bản nghiệm thu (id=18700): Coupon, Sandbox HMAC/Idempotency/Timeout, 3PL errors, 3 roles, 8 KPIs', async () => {
  const admin = client()
  const staff = client()
  const guest = client()
  const adminPw = randomBytes(10).toString('hex')
  const staffPw = randomBytes(10).toString('hex')

  // Setup admin & create staff account (3 vai trò: customer/guest, staff, admin)
  await admin('session')
  await admin('login', 'POST', { username: 'admin', password: adminPw, setup: true }, 200)
  await admin('admin/staff', 'POST', { username: 'nhanvien1', name: 'Nhân viên 1', password: staffPw }, 201)

  // Staff login + RBAC check (Scenario 9)
  await staff('session')
  const staffInfo = await staff('login', 'POST', { username: 'nhanvien1', password: staffPw }, 200)
  assert.equal(staffInfo.role, 'staff')
  assert.equal(staffInfo.admin, false)
  // Staff cannot edit product prices, coupons, payment settings, or staff list
  await staff('admin/coupons', 'POST', { code: 'HACK', type: 'fixed', value: 10000 }, 403)
  await staff('admin/staff', 'GET', undefined, 403)
  await staff('admin/shipping', 'PUT', { shippingFee: 0 }, 403)
  // Customer/guest cannot access admin API
  await guest('admin/kpis', 'GET', undefined, 401)

  // Ghi nhận sự kiện phễu tối giản
  await guest('events', 'POST', { type: 'visit' }, 201)
  await guest('events', 'POST', { type: 'visit' }, 201)
  await guest('events', 'POST', { type: 'start_checkout' }, 201)

  // Tạo coupon & test Scenario 2 (coupon sai / chưa đạt tối thiểu / hết lượt)
  await admin('admin/coupons', 'POST', {
    code: 'CHAO10',
    type: 'percent',
    value: 10,
    minOrder: 90000,
    maxDiscount: 20000,
    usageLimit: 1,
  }, 201)
  await guest('coupons/validate', 'POST', { code: 'SAI', subtotal: 100000 }, 404)
  await guest('coupons/validate', 'POST', { code: 'CHAO10', subtotal: 45000 }, 409)
  const okCoupon = await guest('coupons/validate', 'POST', { code: 'CHAO10', subtotal: 155000 }, 200)
  assert.equal(okCoupon.discount, 15500)

  // Scenario 1 + 3 + 5: Đặt hàng SANDBOX kèm coupon CHAO10, ký webhook HMAC & gửi lặp (idempotency)
  const ordPaid = await guest('orders', 'POST', {
    name: 'Nguyễn Minh An',
    phone: '0912345678',
    address: '15 Lê Duẩn, Buôn Ma Thuột',
    items: [{ id: 1, qty: 2 }, { id: 2, qty: 1 }], // 155.000
    couponCode: 'CHAO10',
    paymentMethod: 'SANDBOX',
  }, 201)
  assert.equal(ordPaid.discount, 15500)
  assert.equal(ordPaid.total, 139500)
  assert.equal(ordPaid.paymentStatus, 'PENDING')

  // Coupon CHAO10 đã hết lượt (usageLimit=1)
  await guest('coupons/validate', 'POST', { code: 'CHAO10', subtotal: 155000 }, 409)

  // Webhook sai chữ ký -> 403
  const badRes = await fetch(url + 'webhooks/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-GS-Signature': '0'.repeat(64) },
    body: JSON.stringify({ eventId: 'evt-bad-1', orderId: ordPaid.id, outcome: 'paid' }),
  })
  assert.equal(badRes.status, 403)

  // Webhook đúng HMAC -> PAID
  const paidPayload = JSON.stringify({ eventId: 'evt-paid-001', orderId: ordPaid.id, outcome: 'paid' })
  const paidSig = signWebhookPayload(paidPayload, webhookSecret)
  const wh1 = await fetch(url + 'webhooks/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-GS-Signature': paidSig },
    body: paidPayload,
  })
  assert.equal(wh1.status, 200)
  const wh1Data = await wh1.json()
  assert.equal(wh1Data.duplicate, false)
  assert.equal(wh1Data.paymentStatus, 'PAID')

  // Gửi lặp cùng eventId -> duplicate: true (idempotent!)
  const wh2 = await fetch(url + 'webhooks/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-GS-Signature': paidSig },
    body: paidPayload,
  })
  const wh2Data = await wh2.json()
  assert.equal(wh2Data.duplicate, true)
  assert.equal(wh2Data.paymentStatus, 'PAID')

  // Scenario 7: Đơn đã thu tiền PAID bị chặn hủy trực tiếp
  await staff('admin/orders/' + ordPaid.id, 'PATCH', { status: 'Đã hủy' }, 409)

  // Scenario 4: Đơn SANDBOX timeout
  const ordTimeout = await guest('orders', 'POST', {
    name: 'Trần Văn Bình',
    phone: '0987654321',
    address: '20 Nguyễn Tất Thành, BMT',
    items: [{ id: 1, qty: 1 }],
    paymentMethod: 'SANDBOX',
  }, 201)
  const simTimeout = await guest('payments/sandbox/' + ordTimeout.id + '/simulate', 'POST', { outcome: 'timeout' }, 200)
  assert.equal(simTimeout.paymentStatus, 'EXPIRED')

  // Scenario 6: Mock 3PL quote + 3 lỗi + tạo vận đơn thành công bởi staff
  await guest('shipping/quote', 'POST', { address: 'ngắn', items: [{ qty: 1 }] }, 422) // INVALID_ADDRESS
  await guest('shipping/quote', 'POST', { address: '123 Khu hải đảo xa xôi', items: [{ qty: 1 }] }, 422) // OUT_OF_ZONE
  await guest('shipping/quote', 'POST', { address: '15 Lê Duẩn, Buôn Ma Thuột', items: [{ qty: 1 }], carrierMode: 'timeout' }, 503) // CARRIER_TIMEOUT
  await guest('shipping/quote', 'POST', { address: '15 Lê Duẩn, Buôn Ma Thuột', items: [{ qty: 1 }], carrierMode: 'unavailable' }, 502) // CARRIER_UNAVAILABLE

  const shipRes = await staff('admin/orders/' + ordPaid.id + '/shipment', 'POST', { carrierMode: 'normal' }, 201)
  assert.match(shipRes.shipment.trackingId, /^GS3PL-/)
  assert.equal(shipRes.shippingStatus, 'CREATED')
  // Không tạo trùng vận đơn
  await staff('admin/orders/' + ordPaid.id + '/shipment', 'POST', { carrierMode: 'normal' }, 409)

  // Chuyển đơn PAID -> Xác nhận -> Đang giao -> Đã giao
  await staff('admin/orders/' + ordPaid.id, 'PATCH', { status: 'Đã xác nhận' }, 200)
  await staff('admin/orders/' + ordPaid.id, 'PATCH', { status: 'Đang giao hàng' }, 200)
  const deliv = await staff('admin/orders/' + ordPaid.id, 'PATCH', { status: 'Đã giao hàng' }, 200)
  assert.equal(deliv.shippingStatus, 'DELIVERED')

  // Scenario 10: Dashboard >= 7 KPI thật từ DB
  const kpis = await staff('admin/kpis')
  assert.equal(kpis.visits, 2)
  assert.equal(kpis.totalOrders, 2)
  assert.equal(kpis.revenue, 155000)
  assert.equal(kpis.paymentSR, 50)
  assert.equal(kpis.shipments3PL, 1)
  assert.ok(kpis.aov > 0)
  assert.ok(kpis.checkoutCR !== null)
})
