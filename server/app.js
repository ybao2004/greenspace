const express = require('express')
const crypto = require('node:crypto')
const argon2 = require('argon2')
const security = require('./auth')
const path = require('node:path')
const {
  defaultWebhookSecret,
  signWebhookPayload,
  verifyWebhookSignature,
  evaluateCoupon,
  quoteMock3PL,
  buildMockShipment,
  computeKpis,
} = require('./tmdt')

function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { codeHTTP: status })
}
function field(value, label, max = 120, optional = false) {
  const s = typeof value === 'string' ? value.trim() : ''
  check((s || optional) && s.length <= max, 'Kiểm tra lại ' + label + '.')
  return s
}
function lookup(rows, id) {
  const row = rows.find((r) => String(r.id) === String(id))
  check(row, 'Không tìm thấy dữ liệu.', 404)
  return row
}
const integer = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max
function nextId(rows) {
  let id
  do {
    id = crypto.randomInt(10000000, 99999999)
  } while (rows.some((row) => row.id === id))
  return id
}

function measurement(value) {
  if (value == null || value === '') return null
  check(
    Number.isFinite(value) && value > 0 && value <= 1000 && Number.isInteger(value * 10),
    'Số đo phải từ 0,1 đến 1.000 cm, tối đa một chữ số thập phân.',
  )
  return value
}

function editProduct(b, categories) {
  check(integer(b.price, 1, 1000000000), 'Giá không hợp lệ.')
  check(integer(b.stock, 0, 100000), 'Số lượng tồn không hợp lệ.')
  check(typeof b.visible === 'boolean', 'Kiểm tra trạng thái.')
  check(['Bàn học', 'Cạnh cửa sổ', 'Ban công'].includes(b.position), 'Vị trí không hợp lệ.')
  check(
    categories.some((c) => c.id === b.categoryId),
    'Danh mục không tồn tại.',
  )
  check(
    typeof b.image === 'string' &&
      ((/^\/images\/[\w-]+\.(jpg|png|webp)$/i.test(b.image) &&
        require('node:fs').existsSync(path.join(__dirname, '../public', b.image))) ||
        (/^https:\/\/[^\s]+$/i.test(b.image) && URL.canParse(b.image))) &&
      b.image.length < 500,
    'Dùng ảnh có sẵn hoặc URL HTTPS.',
  )
  check(b.potMaterial == null || typeof b.potMaterial === 'string', 'Chất liệu chậu không hợp lệ.')
  const { price, stock, visible, position, categoryId, image } = b
  return {
    price,
    stock,
    visible,
    position,
    categoryId,
    image,
    unit: 'chậu',
    heightCm: measurement(b.heightCm),
    potDiameterCm: measurement(b.potDiameterCm),
    potMaterial: field(b.potMaterial, 'chất liệu chậu', 60, true),
    name: field(b.name, 'tên cây', 80),
    description: field(b.description, 'mô tả', 500),
    origin: field(b.origin, 'xuất xứ'),
    light: field(b.light, 'ánh sáng'),
    water: field(b.water, 'tưới nước'),
    temperature: field(b.temperature, 'nhiệt độ'),
  }
}

async function receivingAccount(db) {
  const [row] = await db.all('settings')
  return row?.enabled
    ? { bank: row.bank, account: row.account, holder: row.holder, phone: row.phone, zalo: row.zalo }
    : null
}

async function deliveryFee(db) {
  return (await db.all('settings'))[0]?.shippingFee ?? 0
}

async function newOrder(db, b, customerId = null) {
  const name = field(b.name, 'họ tên', 80)
  const phone = field(b.phone, 'số điện thoại', 10)
  const address = field(b.address, 'địa chỉ', 250)
  const note = field(b.note, 'ghi chú', 500, true)
  check(name.length >= 3, 'Họ tên cần tối thiểu 3 ký tự.')
  check(/^0[35789]\d{8}$/.test(phone), 'Số điện thoại di động không hợp lệ.')
  check(address.length >= 10, 'Địa chỉ cần tối thiểu 10 ký tự.')
  check(Array.isArray(b.items) && b.items.length && b.items.length <= 100, 'Giỏ hàng không hợp lệ.')
  const products = await db.all('products')
  const seen = new Set()
  const items = b.items.map((line) => {
    check(
      line && Number.isSafeInteger(line.id) && !seen.has(line.id),
      'Mã cây không hợp lệ hoặc bị lặp.',
    )
    seen.add(line.id)
    const p = lookup(products, line.id)
    check(
      p.visible && integer(line.qty, 1, p.stock),
      'Kiểm tra lại số lượng hoặc tình trạng bán của ' + p.name + '.',
      409,
    )
    check(
      line.price === undefined || line.price === p.price,
      'Giá đã thay đổi. Hãy tải lại giỏ hàng.',
      409,
    )
    return {
      id: p.id,
      name: p.name,
      price: p.price,
      qty: line.qty,
      heightCm: p.heightCm ?? null,
      potDiameterCm: p.potDiameterCm ?? null,
      potMaterial: p.potMaterial || '',
    }
  })
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const shippingFee = await deliveryFee(db)
  check(
    (b.shippingFee === undefined ? 0 : b.shippingFee) === shippingFee,
    'Phí giao hàng đã thay đổi. Kiểm tra lại tổng thanh toán.',
    409,
  )
  const totalBeforeDiscount = subtotal + shippingFee
  check(Number.isSafeInteger(totalBeforeDiscount), 'Tổng tiền quá lớn.')
  let couponCode = null
  let discount = 0
  let matchedCoupon = null
  if (b.couponCode !== undefined && b.couponCode !== null && String(b.couponCode).trim() !== '') {
    const codeNorm = field(String(b.couponCode), 'mã giảm giá', 32).toUpperCase()
    matchedCoupon = (await db.all('coupons')).find((c) => c.code === codeNorm)
    const evalRes = evaluateCoupon(matchedCoupon, subtotal)
    check(evalRes.ok, evalRes.error, evalRes.status)
    couponCode = codeNorm
    discount = evalRes.discount
  }
  const total = Math.max(0, totalBeforeDiscount - discount)
  const paymentMethod = b.paymentMethod === undefined ? 'COD' : b.paymentMethod
  check(['COD', 'BANK', 'SANDBOX'].includes(paymentMethod), 'Phương thức thanh toán không hợp lệ.')
  const transfer = paymentMethod === 'BANK' ? await receivingAccount(db) : null
  check(
    paymentMethod !== 'BANK' || transfer,
    'Cửa hàng đang tắt chuyển khoản. Vui lòng chọn COD.',
    409,
  )
  const code = crypto.randomBytes(16).toString('hex').toUpperCase()
  const nowIso = new Date().toISOString()
  const order = {
    paymentMethod,
    paymentStatus: paymentMethod === 'SANDBOX' ? 'PENDING' : 'UNPAID',
    shippingStatus: 'PENDING',
    shipment: null,
    transfer,
    paidAt: null,
    couponCode,
    discount,
    trackingHash: digest(code),
    id: 'GS-' + crypto.randomBytes(6).toString('hex').toUpperCase(),
    name,
    phone,
    address,
    note,
    items,
    subtotal,
    shippingFee,
    total,
    status: 'Chờ xác nhận',
    customerId: customerId || null,
    created: nowIso,
    delivered: null,
  }
  await db.put('orders', order, true)
  if (matchedCoupon) {
    matchedCoupon.usedCount = (matchedCoupon.usedCount || 0) + 1
    await db.put('coupons', matchedCoupon)
  }
  let sandboxIntent = null
  if (paymentMethod === 'SANDBOX') {
    sandboxIntent = {
      id: 'PAY-' + crypto.randomBytes(5).toString('hex').toUpperCase(),
      orderId: order.id,
      amount: total,
      status: 'PENDING',
      createdAt: nowIso,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      processedEvents: [],
    }
    await db.put('payments', sandboxIntent, true)
  }
  return {
    id: order.id,
    subtotal,
    shippingFee,
    discount,
    couponCode,
    total,
    paymentMethod,
    paymentStatus: order.paymentStatus,
    shippingStatus: order.shippingStatus,
    transfer,
    sandboxIntent,
    code,
  }
}

// Chỉ trả mã tra cứu cho người gửi một lần. Kho dữ liệu giữ bản băm.
const digest = (code) => crypto.createHash('sha256').update(code).digest('hex')

async function newContact(db, body) {
  const name = field(body.name, 'họ và tên', 80)
  const email = field(body.email, 'email', 254)
  const message = field(body.message, 'nội dung liên hệ', 2000)
  check(!/[\r\n]/.test(name), 'Kiểm tra lại họ và tên.')
  check(/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email), 'Nhập đúng địa chỉ email.')
  const code = crypto.randomBytes(16).toString('hex').toUpperCase()
  const contact = {
    id: 'LH-' + crypto.randomBytes(6).toString('hex').toUpperCase(),
    name,
    email,
    message,
    created: new Date().toISOString(),
    codeHash: digest(code),
    reply: '',
    replied: null,
    resolved: null,
  }
  await db.put('contacts', contact, true)
  return { code }
}

function createApp(db, options = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    })
    next()
  })
  app.use(
    express.json({
      limit: '40kb',
      verify: (req, _res, buf) => {
        req.rawBody = buf.toString('utf8')
      },
    }),
  )
  const webhookSecret = options.webhookSecret || defaultWebhookSecret()
  security(app, db, options)
  const write =
    (fn, status = 200) =>
    async (req, res) => {
      const data = await db.write(() => fn(req.body || {}, req.params.id))
      res.status(status).json(data)
    }
  app.get('/api/categories', async (req, res) => res.json(await db.all('categories')))
  app.get('/api/products', async (req, res) =>
    res.json((await db.all('products')).filter((p) => p.visible)),
  )
  app.get('/api/products/:id', async (req, res) =>
    res.json(
      lookup(
        (await db.all('products')).filter((p) => p.visible),
        req.params.id,
      ),
    ),
  )
  app.post('/api/orders', async (req, res) => {
    const data = await db.write(() => newOrder(db, req.body || {}, req.session?.customerId || null))
    res.status(201).json(data)
  })

  // Tài khoản khách hàng (tùy chọn; khách vẫn đặt nhanh không cần tài khoản).
  app.get('/api/accounts/me', async (req, res) => {
    if (!req.session?.customerId) return res.json({ customer: null })
    const row = (await db.all('customers')).find((c) => c.id === req.session.customerId)
    if (!row) {
      delete req.session.customerId
      return res.json({ customer: null })
    }
    res.json({ customer: { id: row.id, name: row.name, email: row.email, phone: row.phone || '' } })
  })
  app.post('/api/accounts/register', async (req, res) => {
    const name = field(req.body?.name, 'họ và tên', 80)
    const email = field(req.body?.email, 'email', 254).toLowerCase()
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const phone = field(req.body?.phone, 'số điện thoại', 16, true)
    check(name.length >= 3, 'Họ và tên cần tối thiểu 3 ký tự.')
    check(/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email), 'Nhập đúng địa chỉ email.')
    check(password.length >= 8 && password.length <= 128, 'Mật khẩu cần từ 8 đến 128 ký tự.')
    check(!phone || /^0[35789]\d{8}$/.test(phone), 'Số điện thoại di động không hợp lệ.')
    const hash = await argon2.hash(password, { type: argon2.argon2id })
    const customer = await db.write(async () => {
      const rows = await db.all('customers')
      check(!rows.some((c) => c.email === email), 'Email này đã được đăng ký.', 409)
      const record = {
        id: 'KH-' + crypto.randomBytes(6).toString('hex').toUpperCase(),
        name,
        email,
        phone,
        hash,
        created: new Date().toISOString(),
      }
      await db.put('customers', record, true)
      return record
    })
    req.session.customerId = customer.id
    res.status(201).json({
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    })
  })
  app.post('/api/accounts/login', async (req, res) => {
    const email = field(req.body?.email, 'email', 254).toLowerCase()
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const customer = (await db.all('customers')).find((c) => c.email === email)
    check(customer && password.length <= 128 && (await argon2.verify(customer.hash, password)), 'Sai email hoặc mật khẩu.', 401)
    req.session.customerId = customer.id
    res.json({
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    })
  })
  app.post('/api/accounts/logout', (req, res) => {
    delete req.session.customerId
    res.json({ customer: null })
  })
  app.get('/api/accounts/orders', async (req, res) => {
    check(req.session?.customerId, 'Vui lòng đăng nhập tài khoản khách hàng.', 401)
    const rows = (await db.all('orders'))
      .filter((o) => o.customerId === req.session.customerId)
      .reverse()
      .map(({ trackingHash, stockPlan, stockTarget, ...o }) => ({
        id: o.id,
        items: o.items,
        subtotal: o.subtotal ?? o.total,
        shippingFee: o.shippingFee ?? 0,
        total: o.total,
        status: o.status,
        paymentMethod: o.paymentMethod,
        paidAt: o.paidAt,
        created: o.created,
        delivered: o.delivered,
      }))
    res.json({ orders: rows })
  })

  app.get('/api/payment-options', async (_, res) => {
    res.json({ bank: Boolean(await receivingAccount(db)) })
  })
  app.get('/api/shipping', async (_, res) => {
    res.json({ shippingFee: await deliveryFee(db) })
  })
  app.put(
    '/api/admin/shipping',
    write(async ({ shippingFee }) => {
      check(
        integer(shippingFee, 0, 1000000000),
        'Phí giao hàng phải là số đồng nguyên từ 0 đến 1 tỷ.',
      )
      const [current] = await db.all('settings')
      await db.put('settings', { id: 1, enabled: false, ...current, shippingFee }, !current)
      return { shippingFee }
    }),
  )
  app.put(
    '/api/admin/payment',
    write(async (body) => {
      check(typeof body.enabled === 'boolean', 'Kiểm tra trạng thái nhận tiền.')
      const enabled = body.enabled
      const bank = field(body.bank, 'tên ngân hàng', 100, !enabled)
      const holder = field(body.holder, 'tên chủ tài khoản', 100, !enabled)
      const account = field(body.account, 'số tài khoản', 32, !enabled).replace(/ /g, '')
      check(
        (!enabled && !account) || /^[0-9]{4,30}$/.test(account),
        'Số tài khoản cần từ 4 đến 30 chữ số.',
      )
      const phone = field(body.phone, 'điện thoại cửa hàng', 16, !enabled).replace(/ /g, '')
      const zalo = field(body.zalo, 'liên kết Zalo', 180, true)
      check((!enabled && !phone) || /^0\d{9,10}$/.test(phone), 'Nhập số điện thoại cửa hàng.')
      check(
        !zalo || /^https:\/\/zalo\.me\/[\w.-]+\/?$/i.test(zalo),
        'Dùng liên kết dạng https://zalo.me/…',
      )
      const record = {
        id: 1,
        enabled,
        bank,
        holder,
        account,
        phone,
        zalo,
        shippingFee: await deliveryFee(db),
      }
      await db.put('settings', record, !(await db.all('settings')).length)
      return { enabled }
    }),
  )
  // Chỉ trả dữ liệu của một đơn cho người giữ mã bí mật.
  app.post('/api/orders/lookup', async (req, res) => {
    const code = field(req.body?.code, 'mã tra cứu đơn', 64).replace(/[\s-]/g, '').toUpperCase()
    check(/^[A-F0-9]{32}$/.test(code), 'Mã tra cứu đơn gồm 32 ký tự, khác mã GS-.')
    const hash = digest(code)
    const row = (await db.all('orders')).find((o) => o.trackingHash === hash)
    check(row, 'Không tìm thấy đơn. Kiểm tra lại mã tra cứu.', 404)
    const { id, items, total, status, created, delivered, paymentMethod, transfer } = row
    res.json({
      id,
      items,
      subtotal: row.subtotal ?? total,
      shippingFee: row.shippingFee ?? 0,
      discount: row.discount ?? 0,
      couponCode: row.couponCode ?? null,
      total,
      status,
      paymentStatus: row.paymentStatus || (row.paidAt ? 'PAID' : 'UNPAID'),
      shippingStatus: row.shippingStatus || (status === 'Đã giao hàng' ? 'DELIVERED' : 'PENDING'),
      shipment: row.shipment || null,
      created,
      delivered,
      paymentMethod,
      paidAt: row.paidAt,
      transfer: status === 'Đã hủy' || row.paidAt ? null : transfer,
    })
  })
  app.patch(
    '/api/admin/orders/:id/payment',
    write(async (b, id) => {
      const o = lookup(await db.all('orders'), id)
      check(
        o.paymentMethod === 'BANK' && o.status === 'Đã xác nhận' && !o.paidAt,
        'Không thể xác nhận thanh toán này.',
        409,
      )
      check(b.received === true, 'Cần kiểm tra giao dịch trước khi xác nhận.')
      o.paidAt = new Date().toISOString()
      o.paymentStatus = 'PAID'
      await db.put('orders', o)
      return { id: o.id, paidAt: o.paidAt, paymentStatus: o.paymentStatus }
    }),
  )
  app.get('/api/admin/order-alerts', async (req, res) => {
    const rows = await db.all('orders')
    if (req.query.list === '1') {
      return res.json({
        orders: rows.reverse().map(({ trackingHash, stockPlan, stockTarget, ...o }) => o),
      })
    }
    res.json({ count: rows.length, latest: rows.at(-1)?.id || null })
  })

  const senders = new Map()
  app.post(
    '/api/contacts',
    (req, res, next) => {
      const now = Date.now()
      for (const [ip, v] of senders) if (v.until <= now) senders.delete(ip)
      const limit = senders.get(req.ip) || { count: 0, until: now + 60000 }
      senders.set(req.ip, limit)
      if (++limit.count > 10)
        return res
          .status(429)
          .json({ error: 'Bạn đã gửi nhiều yêu cầu. Hãy thử lại sau một phút.' })
      next()
    },
    write((body) => newContact(db, body), 201),
  )

  // Không đặt mã riêng trong URL hoặc trả lại tên và email của khách.
  app.post('/api/contacts/lookup', async (req, res) => {
    const code = field(req.body?.code, 'mã tra cứu', 64).replace(/[\s-]/g, '').toUpperCase()
    check(/^[A-F0-9]{32}$/.test(code), 'Mã tra cứu cần đủ 32 ký tự.')
    const hash = digest(code)
    const row = (await db.all('contacts')).find((c) => c.codeHash === hash)
    check(row, 'Không tìm thấy liên hệ. Hãy kiểm tra lại mã.', 404)
    const { message, created, reply, replied, resolved } = row
    res.json({ message, created, reply, replied, resolved })
  })

  app.post('/api/coupons/validate', async (req, res) => {
    const codeNorm = field(String(req.body?.code || ''), 'mã giảm giá', 32).toUpperCase()
    const subtotal = Number(req.body?.subtotal)
    check(Number.isFinite(subtotal) && subtotal >= 0, 'Tạm tính không hợp lệ.')
    const coupon = (await db.all('coupons')).find((c) => c.code === codeNorm)
    const evalRes = evaluateCoupon(coupon, subtotal)
    check(evalRes.ok, evalRes.error, evalRes.status)
    res.json({ code: codeNorm, discount: evalRes.discount, type: coupon.type, value: coupon.value })
  })

  // Sự kiện phễu tối giản phục vụ Dashboard >= 7 KPI (không lưu thông tin cá nhân)
  app.post('/api/events', async (req, res) => {
    const type = req.body?.type
    check(['visit', 'view_product', 'add_to_cart', 'start_checkout'].includes(type), 'Loại sự kiện không hợp lệ.')
    await db.write(async () => {
      await db.put('events', { id: 'EV-' + crypto.randomBytes(6).toString('hex'), type, at: new Date().toISOString() }, true)
    })
    res.status(201).json({ ok: true })
  })

  // Báo giá vận chuyển mock 3PL
  app.post('/api/shipping/quote', (req, res) => {
    const q = quoteMock3PL(req.body?.address, req.body?.items, req.body?.carrierMode || 'normal')
    if (!q.ok) return res.status(q.status).json({ error: q.error, code: q.code })
    res.json(q)
  })

  // Webhook thanh toán sandbox (xác thực chữ ký HMAC-SHA256 & idempotent theo eventId)
  app.post('/api/webhooks/payment', async (req, res) => {
    const sig = req.get('X-GS-Signature') || ''
    const raw = req.rawBody ?? JSON.stringify(req.body || {})
    if (!verifyWebhookSignature(raw, sig, webhookSecret))
      return res.status(403).json({ error: 'Chữ ký webhook không hợp lệ.' })
    const { eventId, orderId, outcome } = req.body || {}
    check(typeof eventId === 'string' && eventId.length >= 4 && eventId.length <= 80, 'eventId không hợp lệ.')
    check(['paid', 'timeout', 'failed'].includes(outcome), 'outcome không hợp lệ.')
    const result = await db.write(async () => {
      const order = lookup(await db.all('orders'), orderId)
      const payment = (await db.all('payments')).find((p) => p.orderId === order.id)
      check(payment, 'Không tìm thấy giao dịch sandbox.', 404)
      payment.processedEvents ||= []
      if (payment.processedEvents.includes(eventId))
        return { duplicate: true, orderId: order.id, paymentStatus: order.paymentStatus }
      const now = new Date().toISOString()
      payment.processedEvents.push(eventId)
      if (outcome === 'paid') {
        payment.status = 'PAID'
        payment.paidAt = now
        order.paymentStatus = 'PAID'
        order.paidAt = now
      } else if (outcome === 'timeout') {
        if (payment.status === 'PENDING') {
          payment.status = 'EXPIRED'
          order.paymentStatus = 'EXPIRED'
        }
      } else if (outcome === 'failed') {
        if (payment.status === 'PENDING') {
          payment.status = 'FAILED'
          order.paymentStatus = 'FAILED'
        }
      }
      await db.put('payments', payment)
      await db.put('orders', order)
      return { duplicate: false, orderId: order.id, paymentStatus: order.paymentStatus, paidAt: order.paidAt }
    })
    res.json(result)
  })

  // Trình giả lập thanh toán sandbox (cục bộ/phi sản xuất) ký HMAC và gọi đúng xử lý webhook
  app.post('/api/payments/sandbox/:orderId/simulate', async (req, res) => {
    const outcome = req.body?.outcome
    check(['paid', 'timeout', 'failed'].includes(outcome), 'Chọn kết quả: paid, timeout hoặc failed.')
    const orderId = req.params.orderId
    const eventId = req.body?.eventId || 'evt-' + crypto.randomBytes(6).toString('hex')
    const payload = JSON.stringify({ eventId, orderId, outcome })
    const sig = signWebhookPayload(payload, webhookSecret)
    const result = await db.write(async () => {
      const order = lookup(await db.all('orders'), orderId)
      check(order.paymentMethod === 'SANDBOX', 'Đơn này không dùng cổng sandbox.', 409)
      const payment = (await db.all('payments')).find((p) => p.orderId === order.id)
      check(payment, 'Không tìm thấy giao dịch sandbox.', 404)
      payment.processedEvents ||= []
      if (payment.processedEvents.includes(eventId))
        return { duplicate: true, eventId, signature: sig, paymentStatus: order.paymentStatus }
      const now = new Date().toISOString()
      payment.processedEvents.push(eventId)
      if (outcome === 'paid') {
        payment.status = 'PAID'
        payment.paidAt = now
        order.paymentStatus = 'PAID'
        order.paidAt = now
      } else if (outcome === 'timeout' && payment.status === 'PENDING') {
        payment.status = 'EXPIRED'
        order.paymentStatus = 'EXPIRED'
      } else if (outcome === 'failed' && payment.status === 'PENDING') {
        payment.status = 'FAILED'
        order.paymentStatus = 'FAILED'
      }
      await db.put('payments', payment)
      await db.put('orders', order)
      return { duplicate: false, eventId, signature: sig, paymentStatus: order.paymentStatus, paidAt: order.paidAt }
    })
    res.json(result)
  })

  // Quản trị tài khoản nhân viên (chỉ admin)
  app.get('/api/admin/staff', async (_req, res) => {
    const rows = (await db.all('staff')).map(({ hash, ...s }) => s)
    res.json({ staff: rows })
  })
  app.post('/api/admin/staff', async (req, res) => {
    const username = field(req.body?.username, 'tên đăng nhập', 40).toLowerCase()
    const name = field(req.body?.name, 'họ tên nhân viên', 80)
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    check(/^[a-z0-9._-]{3,40}$/.test(username) && username !== 'admin', 'Tên đăng nhập nhân viên không hợp lệ.')
    check(password.length >= 8 && password.length <= 128, 'Mật khẩu nhân viên cần tối thiểu 8 ký tự.')
    const hash = await argon2.hash(password, { type: argon2.argon2id })
    const created = await db.write(async () => {
      const rows = await db.all('staff')
      check(!rows.some((s) => s.username === username), 'Tên đăng nhập nhân viên đã tồn tại.', 409)
      const record = { id: 'NV-' + crypto.randomBytes(4).toString('hex').toUpperCase(), username, name, role: 'staff', active: true, hash, created: new Date().toISOString() }
      await db.put('staff', record, true)
      return record
    })
    res.status(201).json({ id: created.id, username: created.username, name: created.name, role: created.role })
  })
  app.delete('/api/admin/staff/:id', write(async (_b, id) => {
    const item = lookup(await db.all('staff'), id)
    await db.remove('staff', item.id)
    return { id: item.id }
  }))

  // Quản trị mã giảm giá (chỉ admin)
  app.get('/api/admin/coupons', async (_req, res) => {
    res.json({ coupons: await db.all('coupons') })
  })
  app.post('/api/admin/coupons', write(async (b) => {
    const code = field(String(b.code || ''), 'mã giảm giá', 32).toUpperCase()
    check(/^[A-Z0-9_-]{3,32}$/.test(code), 'Mã giảm giá chỉ gồm chữ in hoa, số, - hoặc _.')
    check(['percent', 'fixed'].includes(b.type), 'Loại giảm giá phải là percent hoặc fixed.')
    check(integer(b.value, 1, b.type === 'percent' ? 100 : 100000000), 'Giá trị giảm không hợp lệ.')
    const rows = await db.all('coupons')
    check(!rows.some((c) => c.code === code), 'Mã giảm giá đã tồn tại.', 409)
    const record = {
      id: 'CP-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
      code,
      type: b.type,
      value: b.value,
      minOrder: b.minOrder ? Number(b.minOrder) : 0,
      maxDiscount: b.maxDiscount ? Number(b.maxDiscount) : null,
      usageLimit: b.usageLimit ? Number(b.usageLimit) : null,
      usedCount: 0,
      expiresAt: b.expiresAt || null,
      active: b.active !== false,
    }
    await db.put('coupons', record, true)
    return record
  }, 201))
  app.delete('/api/admin/coupons/:id', write(async (_b, id) => {
    const item = lookup(await db.all('coupons'), id)
    await db.remove('coupons', item.id)
    return { id: item.id }
  }))

  // Tạo vận đơn mock 3PL (cho cả admin và staff)
  app.post('/api/admin/orders/:id/shipment', async (req, res) => {
    const carrierMode = req.body?.carrierMode || 'normal'
    const result = await db.write(async () => {
      const order = lookup(await db.all('orders'), req.params.id)
      check(!order.shipment, 'Đơn hàng đã có vận đơn 3PL.', 409)
      check(order.status !== 'Đã hủy', 'Không tạo vận đơn cho đơn đã hủy.', 409)
      const built = buildMockShipment(order, carrierMode)
      if (!built.ok) return built
      order.shipment = built.shipment
      order.shippingStatus = 'CREATED'
      await db.put('shipments', { id: built.shipment.trackingId, ...built.shipment }, true)
      await db.put('orders', order)
      return { ok: true, shipment: built.shipment, shippingStatus: order.shippingStatus }
    })
    if (!result.ok) return res.status(result.status).json({ error: result.error, code: result.code })
    res.status(201).json(result)
  })

  // API Dashboard >= 7 KPI thật từ DB
  app.get('/api/admin/kpis', async (_req, res) => {
    const [products, orders, payments, shipments, events] = await Promise.all(
      ['products', 'orders', 'payments', 'shipments', 'events'].map((k) => db.all(k)),
    )
    res.json(computeKpis({ products, orders, payments, shipments, events }))
  })

  app.get('/api/admin/data', async (req, res) => {
    const [products, categories, orders, contacts, coupons, staff, payments, shipments, events] = await Promise.all(
      ['products', 'categories', 'orders', 'contacts', 'coupons', 'staff', 'payments', 'shipments', 'events'].map((k) => db.all(k)),
    )
    res.json({
      products,
      categories,
      coupons,
      staff: req.session.admin ? staff.map(({ hash, ...s }) => s) : [],
      kpis: computeKpis({ products, orders, payments, shipments, events }),
      payment: (await db.all('settings'))[0] || null,
      orders: orders.reverse().map(({ trackingHash, stockPlan, stockTarget, ...o }) => o),
      contacts: contacts.reverse().map(({ codeHash, ...item }) => item),
    })
  })
  app.patch(
    '/api/admin/contacts/:id',
    write(async (body, id) => {
      const contact = lookup(await db.all('contacts'), id)
      const now = new Date().toISOString()
      if (body.reply !== undefined) {
        check(!contact.resolved, 'Liên hệ đã xử lý. Hãy mở lại trước khi trả lời.', 409)
        contact.reply = field(body.reply, 'phản hồi', 2000)
        contact.replied = now
        contact.resolved = now
      } else {
        check(typeof body.resolved === 'boolean', 'Chọn trạng thái liên hệ.')
        contact.resolved = body.resolved ? contact.resolved || now : null
      }
      await db.put('contacts', contact)
      return { id: contact.id, resolved: contact.resolved }
    }),
  )
  for (const key of ['categories', 'products']) {
    const base = '/api/admin/' + key
    const save = async (b, id) => {
      const rows = await db.all(key)
      const recordId = id ? lookup(rows, id).id : nextId(rows)
      let values
      if (key === 'categories') {
        const name = field(b.name, 'tên danh mục', 50)
        check(
          !rows.some((c) => c.id !== recordId && c.name.toLowerCase() === name.toLowerCase()),
          'Tên danh mục đã có.',
        )
        values = { name }
      } else {
        if (id && b.previousStock !== undefined)
          check(
            lookup(rows, id).stock === b.previousStock,
            'Tồn kho đã thay đổi. Mở lại sản phẩm trước khi sửa.',
            409,
          )
        values = editProduct(b, await db.all('categories'))
      }
      const record = { ...values, id: recordId }
      await db.put(key, record, !id)
      return record
    }
    app.post(base, write(save, 201))
    app.put(base + '/:id', write(save))
    app.delete(
      base + '/:id',
      write(async (_, id) => {
        const item = lookup(await db.all(key), id)
        if (key === 'categories')
          check(
            !(await db.all('products')).some((p) => p.categoryId === item.id),
            'Danh mục vẫn còn cây.',
            409,
          )
        else
          check(
            !(await db.all('orders')).some((o) => o.items.some((i) => i.id === item.id)),
            'Cây đã có trong đơn. Hãy ẩn cây.',
            409,
          )
        await db.remove(key, item.id)
        return { id: item.id }
      }),
    )
  }
  app.patch(
    '/api/admin/orders/:id',
    write(async ({ status }, id) => {
      const order = lookup(await db.all('orders'), id)
      const previous = order.status
      const restore = status === 'Đã hủy' && previous === 'Đã xác nhận'
      const allowed = {
        'Chờ xác nhận': ['Đã xác nhận', 'Đã hủy'],
        'Đã xác nhận': ['Đang giao hàng', 'Đã hủy'],
        'Đang giao hàng': ['Đã giao hàng'],
      }
      check(
        typeof status === 'string' && allowed[order.status]?.includes(status),
        'Không thể chuyển sang trạng thái này.',
        409,
      )
      if (status === 'Đã hủy')
        check(!order.paidAt, 'Đơn đã nhận tiền, không thể hủy trực tiếp.', 409)
      if (status === 'Đang giao hàng' && order.paymentMethod === 'BANK')
        check(order.paidAt, 'Kiểm tra tài khoản và xác nhận đã nhận tiền trước khi giao.', 409)
      if (status === 'Đã xác nhận' || restore) {
        const products = await db.all('products')
        const plan = order.items.map((i) => {
          const p = lookup(products, i.id)
          if (restore) return { productId: p.id, stock: p.stock + i.qty }
          check(p.stock >= i.qty, 'Không đủ ' + i.name + ' để xác nhận.', 409)
          return { productId: p.id, stock: p.stock - i.qty }
        })
        order.status = status
        await db.changeOrderStock(order, plan, previous)
        const { trackingHash, ...result } = order
        return result
      }
      order.status = status
      if (status === 'Đang giao hàng') order.shippingStatus = 'IN_TRANSIT'
      if (status === 'Đã giao hàng') {
        order.delivered = new Date().toISOString()
        order.shippingStatus = 'DELIVERED'
      }
      await db.put('orders', order)
      const { trackingHash, ...result } = order
      return result
    }),
  )
  app.use('/api', (req, res) => res.status(404).json({ error: 'Không tìm thấy API.' }))
  app.use(express.static(path.resolve(__dirname, '../dist')))
  app.use((err, req, res, next) => {
    const status = err.codeHTTP || (err.type === 'entity.parse.failed' ? 400 : 500)
    res.status(status).json({
      error: err.codeHTTP
        ? err.message
        : status === 400
          ? 'Dữ liệu không hợp lệ.'
          : 'Không thể xử lý yêu cầu. Vui lòng thử lại.',
    })
  })
  return app
}
module.exports = { createApp }
