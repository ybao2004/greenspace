import React, { useEffect, useState } from 'react'
import { api, ErrorBox, money } from './common'

export function Account() {
  const [customer, setCustomer] = useState(undefined)
  const [orders, setOrders] = useState([])
  const [mode, setMode] = useState('login')
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)

  async function load() {
    fail('')
    try {
      const me = await api('accounts/me')
      setCustomer(me.customer)
      if (me.customer) {
        const list = await api('accounts/orders')
        setOrders(list.orders)
      } else {
        setOrders([])
      }
    } catch (e) {
      fail(e.message)
      setCustomer(null)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    wait(true)
    fail('')
    try {
      const data = await api('accounts/' + mode, 'POST', body)
      setCustomer(data.customer)
      const list = await api('accounts/orders')
      setOrders(list.orders)
    } catch (err) {
      fail(err.message)
    } finally {
      wait(false)
    }
  }

  async function logout() {
    wait(true)
    try {
      await api('accounts/logout', 'POST', {})
      setCustomer(null)
      setOrders([])
    } finally {
      wait(false)
    }
  }

  if (customer === undefined) return <p role="status">Đang kiểm tra tài khoản…</p>

  if (customer) {
    return (
      <section className="support">
        <aside>
          <h1>Tài khoản của tôi</h1>
          <p>
            <strong>{customer.name}</strong>
            <br />
            {customer.email}
            {customer.phone && (
              <>
                <br />
                {customer.phone}
              </>
            )}
          </p>
          <div className="actions">
            <a className="primary" href="#/san-pham">
              Chọn cây
            </a>
            <button type="button" className="secondary" disabled={busy} onClick={logout}>
              Đăng xuất
            </button>
          </div>
        </aside>
        <div className="panel">
          <h2>Đơn hàng đã đặt ({orders.length})</h2>
          {!orders.length && <p>Bạn chưa đặt đơn nào khi đăng nhập tài khoản này.</p>}
          {orders.map((o) => (
            <div className="record" key={o.id}>
              <div>
                <strong>{o.id}</strong>
                <small className="d-block">{new Date(o.created).toLocaleString('vi-VN')}</small>
              </div>
              <span>{money(o.total)}</span>
              <span className="state done">{o.status}</span>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="support">
      <aside>
        <h1>Tài khoản khách hàng</h1>
        <p>
          Đăng ký hoặc đăng nhập để xem lại các đơn đã đặt. Bạn vẫn có thể đặt hàng nhanh không cần
          tài khoản tại giỏ hàng.
        </p>
        <div className="actions">
          <button
            type="button"
            className={mode === 'login' ? 'primary' : 'secondary'}
            onClick={() => {
              setMode('login')
              fail('')
            }}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'primary' : 'secondary'}
            onClick={() => {
              setMode('register')
              fail('')
            }}
          >
            Đăng ký
          </button>
        </div>
      </aside>
      <form className="panel" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản'}</h2>
        {mode === 'register' && (
          <label>
            Họ và tên
            <input className="form-control" name="name" required minLength="3" maxLength="80" />
          </label>
        )}
        <label>
          Email
          <input className="form-control" name="email" type="email" required maxLength="254" />
        </label>
        {mode === 'register' && (
          <label>
            Số điện thoại (tùy chọn)
            <input
              className="form-control"
              name="phone"
              type="tel"
              pattern="0[35789][0-9]{8}"
              maxLength="10"
            />
          </label>
        )}
        <label>
          Mật khẩu
          <input
            className="form-control"
            name="password"
            type="password"
            required
            minLength={mode === 'register' ? 8 : 1}
            maxLength="128"
          />
        </label>
        {error && <ErrorBox error={error} />}
        <button className="primary w-100" disabled={busy}>
          {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
        </button>
      </form>
    </section>
  )
}
