import React, { useEffect, useState } from 'react'
import { Icon, Photo, money, api, ErrorBox } from './common'
import { PayChoice, Totals, PlantSpec } from './orders'
import { Quantity } from './catalog'

export function Cart({ products, cart, change, complete, refresh }) {
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  const [shippingFee, setFee] = useState(null)
  const [feeError, setFeeError] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponMsg, setCouponMsg] = useState('')
  async function loadFee() {
    setFee(null)
    setFeeError(false)
    try {
      const data = await api('shipping')
      setFee(data.shippingFee)
    } catch {
      setFeeError(true)
    }
  }
  useEffect(() => {
    loadFee()
  }, [])
  const [errors, setErrors] = useState({})
  const validation = (key) => ({
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? 'error-' + key : undefined,
    onInput: () => setErrors((prev) => ({ ...prev, [key]: '' })),
  })
  function message(key) {
    return (
      errors[key] && (
        <span className="field-error" role="alert" id={'error-' + key}>
          {errors[key]}
        </span>
      )
    )
  }
  const rows = cart.map((line) => ({ ...line, p: products.find((p) => p.id === line.id) }))
  const subtotal = rows.reduce((s, i) => s + (i.p?.price || 0) * i.qty, 0)
  const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0
  const total = Math.max(0, subtotal + (shippingFee ?? 0) - discount)
  async function applyCoupon() {
    setCouponMsg('')
    setAppliedCoupon(null)
    if (!couponInput.trim()) return setCouponMsg('Nhập mã giảm giá trước.')
    try {
      const res = await api('coupons/validate', 'POST', { code: couponInput.trim(), subtotal })
      setAppliedCoupon(res)
      setCouponMsg('Đã áp dụng mã ' + res.code + ' (−' + money(res.discount) + ').')
    } catch (e) {
      setCouponMsg(e.message)
    }
  }
  const invalid = rows.some((i) => !i.p || i.qty > i.p.stock)
  async function submit(e) {
    e.preventDefault()
    if (busy || invalid || shippingFee === null) return
    const customer = Object.fromEntries(new FormData(e.target))
    const invalidFields = {}
    if (customer.name.trim().length < 3)
      invalidFields.name = 'Nhập họ và tên người nhận (tối thiểu 3 ký tự).'
    if (!/^0[35789]\d{8}$/.test(customer.phone.trim()))
      invalidFields.phone = 'Nhập đúng 10 số di động, bắt đầu bằng 03, 05, 07, 08 hoặc 09.'
    if (customer.address.trim().length < 10)
      invalidFields.address = 'Nhập địa chỉ nhận hàng chi tiết (tối thiểu 10 ký tự).'
    setErrors(invalidFields)
    const first = Object.keys(invalidFields)[0]
    if (first) {
      fail('')
      e.currentTarget.elements.namedItem(first).focus()
      return
    }
    wait(true)
    fail('')
    try {
      const items = rows.map(({ id, qty, p }) => ({ id, qty, price: p.price }))
      complete(
        await api('orders', 'POST', {
          ...customer,
          items,
          shippingFee,
          couponCode: appliedCoupon?.code || undefined,
        }),
      )
    } catch (err) {
      if (err.status === 409 && err.message.includes('Phí giao hàng')) {
        await loadFee()
        fail(err.message)
      } else if (err.status === 409 && err.message.includes('chuyển khoản')) fail(err.message)
      else if ([404, 409].includes(err.status)) {
        try {
          await refresh()
          fail(
            'Giá hoặc tồn kho đã thay đổi. Kiểm tra lại giỏ hàng và tổng tiền trước khi gửi lại.',
          )
        } catch {
          fail('Không tải được giỏ hàng mới. Vui lòng thử lại.')
        }
      } else fail(err.message)
      wait(false)
    }
  }
  if (!rows.length)
    return (
      <section className="empty">
        <span className="seal">
          <Icon name="bag" size={28} />
        </span>
        <h1>Giỏ hàng trống</h1>
        <p>Chọn cây để xem số lượng và tổng tiền tại đây.</p>
        <a className="primary" href="#/san-pham">
          Chọn cây
        </a>
      </section>
    )
  return (
    <>
      <div className="catalog-title">
        <h1>Giỏ hàng</h1>
        <span>{rows.reduce((n, line) => n + line.qty, 0)} chậu</span>
      </div>
      <div className="checkout">
        <section>
          {rows.map(({ p, id, qty }) => (
            <div key={id} className="lineitem">
              {p && <Photo p={p} />}
              <div className="flex-grow-1">
                <h2>{p ? <a href={'#/cay/' + id}>{p.name}</a> : 'Cây đã ngừng bán'}</h2>
                {p && <small>{money(p.price)} / chậu</small>}
                {p && <PlantSpec plant={p} />}
                {p && qty > p.stock && (
                  <p className="text-danger">
                    {p.stock ? 'Chỉ còn ' + p.stock + ' chậu' : 'Hết hàng'}
                  </p>
                )}
                {p?.stock > 0 && (
                  <Quantity
                    disabled={busy}
                    name={p.name}
                    qty={qty}
                    max={p.stock}
                    change={(v) => change(id, v)}
                  />
                )}
              </div>
              <div className="text-end">
                {p && <strong>{money(qty * p.price)}</strong>}
                <br />
                <button
                  disabled={busy}
                  className="textlink"
                  onClick={() => {
                    fail('')
                    change(id, 0)
                  }}
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
          <div className="basket-totals">
            {shippingFee !== null && <Totals row={{ subtotal, shippingFee, discount, total }} />}
          </div>
          <a className="textlink" href="#/san-pham">
            ← Chọn thêm cây
          </a>
        </section>
        <form className="panel" onSubmit={submit} noValidate>
          <h2>Giao hàng</h2>
          <label>
            Họ và tên
            <input
              name="name"
              {...validation('name')}
              aria-label="Họ và tên"
              className="form-control"
              required
              pattern=".*\S.*"
              autoComplete="name"
              maxLength="80"
            />
            {message('name')}
          </label>
          <label>
            Số điện thoại
            <input
              name="phone"
              {...validation('phone')}
              aria-label="Số điện thoại"
              className="form-control"
              required
              type="tel"
              pattern="0[35789][0-9]{8}"
              title="Nhập 10 số di động Việt Nam, bắt đầu bằng 03, 05, 07, 08 hoặc 09"
              maxLength="10"
              autoComplete="tel"
            />
            {message('phone')}
          </label>
          <label>
            Địa chỉ nhận hàng
            <textarea
              name="address"
              {...validation('address')}
              aria-label="Địa chỉ nhận hàng"
              className="form-control"
              required
              maxLength="250"
              autoComplete="street-address"
            />
            {message('address')}
          </label>
          <label>
            Ghi chú (tùy chọn)
            <input name="note" className="form-control" maxLength="500" />
          </label>
          <label>
            Mã giảm giá (tùy chọn)
            <div className="actions">
              <input
                className="form-control"
                value={couponInput}
                maxLength="32"
                placeholder="Ví dụ: CHAO10"
                onChange={(e) => {
                  setCouponInput(e.target.value)
                  setAppliedCoupon(null)
                  setCouponMsg('')
                }}
              />
              <button type="button" className="secondary" onClick={applyCoupon}>
                Áp dụng
              </button>
            </div>
            {couponMsg && <small className="d-block">{couponMsg}</small>}
          </label>
          <PayChoice />
          {shippingFee !== null ? null : feeError ? (
            <ErrorBox error="Chưa tải được phí giao hàng." retry={loadFee} />
          ) : (
            <p>Đang kiểm tra phí giao hàng…</p>
          )}
          {invalid ? (
            <ErrorBox error="Giảm số lượng hoặc xóa cây không còn bán trước khi đặt hàng." />
          ) : (
            error && <ErrorBox error={error} />
          )}
          <button className="primary w-100" disabled={invalid || busy || shippingFee === null}>
            {busy
              ? 'Đang gửi…'
              : shippingFee === null
                ? 'Chờ phí giao hàng'
                : invalid
                  ? 'Cần cập nhật giỏ hàng'
                  : (error ? 'Thử lại · ' : 'Đặt hàng · ') + money(total)}
          </button>
        </form>
      </div>
    </>
  )
}
