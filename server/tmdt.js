const crypto = require('node:crypto')

function defaultWebhookSecret() {
  return process.env.SANDBOX_WEBHOOK_SECRET || crypto.randomBytes(32).toString('hex')
}

function signWebhookPayload(rawBody, secret) {
  return crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
}

function verifyWebhookSignature(rawBody, signature, secret) {
  if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false
  const expected = signWebhookPayload(rawBody, secret)
  return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'))
}

function evaluateCoupon(coupon, subtotal, now = new Date()) {
  if (!coupon) return { ok: false, status: 404, error: 'Mã giảm giá không tồn tại.' }
  if (!coupon.active) return { ok: false, status: 409, error: 'Mã giảm giá đang tạm ngừng.' }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now.getTime())
    return { ok: false, status: 409, error: 'Mã giảm giá đã hết hạn.' }
  if (coupon.usageLimit != null && (coupon.usedCount || 0) >= coupon.usageLimit)
    return { ok: false, status: 409, error: 'Mã giảm giá đã hết lượt sử dụng.' }
  if (coupon.minOrder && subtotal < coupon.minOrder)
    return {
      ok: false,
      status: 409,
      error: 'Đơn chưa đạt mức tối thiểu ' + coupon.minOrder.toLocaleString('vi-VN') + ' đ.',
    }
  let discount = 0
  if (coupon.type === 'percent') {
    discount = Math.floor((subtotal * coupon.value) / 100)
    if (coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount)
  } else {
    discount = Math.min(subtotal, coupon.value)
  }
  return { ok: true, discount: Math.max(0, discount) }
}

function quoteMock3PL(address, items, carrierMode = 'normal') {
  if (carrierMode === 'timeout') {
    return {
      ok: false,
      status: 503,
      code: 'CARRIER_TIMEOUT',
      error: 'Đối tác vận chuyển 3PL phản hồi quá thời gian (mô phỏng timeout).',
    }
  }
  if (carrierMode === 'unavailable') {
    return {
      ok: false,
      status: 502,
      code: 'CARRIER_UNAVAILABLE',
      error: 'Dịch vụ 3PL tạm thời không khả dụng (mô phỏng 502).',
    }
  }
  const addr = typeof address === 'string' ? address.trim() : ''
  if (addr.length < 10) {
    return {
      ok: false,
      status: 422,
      code: 'INVALID_ADDRESS',
      error: 'Địa chỉ giao hàng không đủ chi tiết để tạo vận đơn 3PL.',
    }
  }
  const lower = addr.toLowerCase()
  if (/(nước ngoài|nuoc ngoai|quốc tế|hải đảo|hai dao|ngoài vùng|ngoai vung)/.test(lower)) {
    return {
      ok: false,
      status: 422,
      code: 'OUT_OF_ZONE',
      error: 'Địa chỉ nằm ngoài vùng giao cây sống nội thành của đối tác 3PL.',
    }
  }
  const pots = Array.isArray(items) ? items.reduce((n, i) => n + (i.qty || 0), 0) : 1
  const fee = pots <= 1 ? 15000 : pots <= 2 ? 20000 : 25000
  return {
    ok: true,
    carrier: 'MockExpress-BMT',
    fee,
    etaDays: 1,
    zone: 'Nội thành Buôn Ma Thuột',
  }
}

function buildMockShipment(order, carrierMode = 'normal') {
  const quote = quoteMock3PL(order.address, order.items, carrierMode)
  if (!quote.ok) return quote
  const now = new Date().toISOString()
  return {
    ok: true,
    shipment: {
      trackingId: 'GS3PL-' + crypto.randomBytes(5).toString('hex').toUpperCase(),
      orderId: order.id,
      carrier: quote.carrier,
      fee: quote.fee,
      etaDays: quote.etaDays,
      status: 'CREATED',
      createdAt: now,
      events: [{ time: now, status: 'CREATED', note: 'Đã tạo vận đơn mô phỏng 3PL' }],
    },
  }
}

function computeKpis({ products, orders, payments = [], shipments = [], events = [] }) {
  const delivered = orders.filter((o) => o.status === 'Đã giao hàng')
  const cancelled = orders.filter((o) => o.status === 'Đã hủy')
  const revenue = delivered.reduce((s, o) => s + (o.subtotal ?? o.total), 0)
  const totalOrders = orders.length
  const totalPlantValue = orders.reduce((s, o) => s + (o.subtotal ?? o.total), 0)
  const aov = totalOrders ? Math.round(totalPlantValue / totalOrders) : 0

  const visits = events.filter((e) => e.type === 'visit').length
  const checkoutStarts = events.filter((e) => e.type === 'start_checkout').length
  const crBase = checkoutStarts || visits
  const checkoutCR = crBase ? Number(((totalOrders / crBase) * 100).toFixed(1)) : null

  const onlineOrders = orders.filter((o) => o.paymentMethod === 'BANK' || o.paymentMethod === 'SANDBOX')
  const paidOnline = onlineOrders.filter((o) => o.paidAt || o.paymentStatus === 'PAID').length
  const paymentSR = onlineOrders.length ? Number(((paidOnline / onlineOrders.length) * 100).toFixed(1)) : null

  const cancelRate = totalOrders ? Number(((cancelled.length / totalOrders) * 100).toFixed(1)) : 0
  const shipments3PL = shipments.length
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 3).length

  return {
    visits,
    checkoutStarts,
    totalOrders,
    deliveredOrders: delivered.length,
    cancelledOrders: cancelled.length,
    revenue,
    aov,
    checkoutCR,
    checkoutCRBase: checkoutStarts ? 'start_checkout' : visits ? 'visit' : 'none',
    paymentSR,
    onlineOrderCount: onlineOrders.length,
    cancelRate,
    shipments3PL,
    lowStock,
    paymentEventsCount: payments.length,
  }
}

module.exports = {
  defaultWebhookSecret,
  signWebhookPayload,
  verifyWebhookSignature,
  evaluateCoupon,
  quoteMock3PL,
  buildMockShipment,
  computeKpis,
}
