import React, { useState } from 'react'
import { Icon, Photo, money, api, ErrorBox } from './common'
import { Quantity } from './catalog'

export function Cart({ products, cart, change, complete }) {
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  const rows = cart.map((line) => ({ ...line, p: products.find((p) => p.id === line.id) }))
  const total = rows.reduce((s, i) => s + (i.p?.price || 0) * i.qty, 0)
  const invalid = rows.some((i) => !i.p || i.qty > i.p.stock)
  async function submit(e) {
    e.preventDefault()
    if (busy || invalid) return
    const customer = Object.fromEntries(new FormData(e.target))
    wait(true)
    fail('')
    try {
      const items = rows.map(({ id, qty, p }) => ({ id, qty, price: p.price }))
      complete(await api('orders', 'POST', { ...customer, items }))
    } catch (err) {
      fail(err.message)
      wait(false)
    }
  }
  if (!rows.length)
    return (
      <section className="empty">
        <h1>Giỏ hàng trống</h1>
        <a className="primary" href="#/san-pham">
          Chọn cây
        </a>
      </section>
    )
  return (
    <>
      <h1>Giỏ hàng</h1>
      <div className="checkout">
        <section>
          {rows.map(({ p, id, qty }) => (
            <div key={id} className="lineitem">
              {p && <Photo p={p} />}
              <div className="flex-grow-1">
                <h3>{p ? <a href={'#/cay/' + id}>{p.name}</a> : 'Cây đã ngừng bán'}</h3>
                {p && <small>{money(p.price)} / chậu</small>}
                {p && qty > p.stock && <p className="text-danger">Chỉ còn {p.stock} chậu</p>}
                {p?.stock > 0 && (
                  <Quantity name={p.name} qty={qty} max={p.stock} change={(v) => change(id, v)} />
                )}
              </div>
              <div className="text-end">
                {p && <strong>{money(qty * p.price)}</strong>}
                <br />
                <button disabled={busy} className="textlink" onClick={() => change(id, 0)}>
                  Xóa
                </button>
              </div>
            </div>
          ))}
          <div className="spread">
            <h3>Tổng tiền</h3>
            <h3>{money(total)}</h3>
          </div>
          <a className="textlink" href="#/san-pham">
            ← Chọn thêm cây
          </a>
        </section>
        <form className="panel" onSubmit={submit}>
          <h2>Giao hàng</h2>
          <label>
            Họ và tên
            <input
              name="name"
              className="form-control"
              required
              pattern=".*\S.*"
              autoComplete="name"
              maxLength="80"
            />
          </label>
          <label>
            Số điện thoại
            <input
              name="phone"
              className="form-control"
              required
              type="tel"
              pattern="0[35789][0-9]{8}"
              title="Nhập 10 số di động Việt Nam, bắt đầu bằng 03, 05, 07, 08 hoặc 09"
              maxLength="10"
              autoComplete="tel"
            />
          </label>
          <label>
            Địa chỉ nhận hàng
            <textarea
              name="address"
              className="form-control"
              required
              maxLength="250"
              autoComplete="street-address"
            />
          </label>
          <label>
            Ghi chú (tùy chọn)
            <input name="note" className="form-control" maxLength="500" />
          </label>
          <p>Thanh toán khi nhận hàng (COD)</p>
          <p className="small">Đơn thử nghiệm. Vui lòng dùng thông tin giả.</p>
          {invalid && <ErrorBox error="Cập nhật giỏ hàng trước khi đặt." />}
          {error && <ErrorBox error={error} />}
          <button className="primary w-100" disabled={invalid || busy}>
            {busy ? 'Đang gửi…' : 'Đặt hàng · ' + money(total)}
          </button>
        </form>
      </div>
    </>
  )
}
export function Success({ order }) {
  return (
    <section className="empty">
      <Icon name="tick" size={46} />
      <h1>Đã nhận đơn hàng</h1>
      <p>
        Mã đơn <strong>{order.id}</strong>
      </p>
      <p>Thanh toán khi nhận hàng · {money(order.total)}</p>
      <a className="primary" href="#/">
        Về trang chủ
      </a>
    </section>
  )
}
