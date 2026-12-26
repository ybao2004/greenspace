import React, { useEffect, useState } from 'react'
import { api, ErrorBox, money } from './common'

export function PlantSpec({ plant }) {
  const values = [
    plant.heightCm && 'Cao cả chậu ' + plant.heightCm.toLocaleString('vi-VN') + ' cm',
    plant.potDiameterCm && 'Miệng chậu ' + plant.potDiameterCm.toLocaleString('vi-VN') + ' cm',
    plant.potMaterial,
  ].filter(Boolean)
  return values.length ? <small className="d-block">{values.join(' · ')}</small> : null
}

export function Totals({ row }) {
  const fee = row.shippingFee ?? 0
  const discount = row.discount ?? 0
  return (
    <div className="bill" aria-live="polite">
      <div className="spread">
        <span>Tiền cây</span>
        <span>{money(row.subtotal ?? row.total)}</span>
      </div>
      <div className="spread">
        <span>Phí giao hàng</span>
        <span>{fee ? money(fee) : 'Miễn phí'}</span>
      </div>
      {discount > 0 && (
        <div className="spread">
          <span>Giảm giá{row.couponCode ? ' (' + row.couponCode + ')' : ''}</span>
          <span>−{money(discount)}</span>
        </div>
      )}
      <div className="spread order-line">
        <strong>Tổng thanh toán</strong>
        <strong>{money(row.total)}</strong>
      </div>
    </div>
  )
}

export function Receiving({ data, write, busy }) {
  const p = data.payment || {}
  const [enabled, toggle] = useState(!!p.enabled)
  async function submit(e) {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    await write('payment', 'PUT', { ...fields, enabled })
  }
  return (
    <>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault()
          write('shipping', 'PUT', {
            shippingFee: Number(e.currentTarget.elements.shippingFee.value),
          })
        }}
      >
        <h2>Phí giao hàng</h2>
        <p>Áp dụng một mức phí cho mỗi đơn mới. Nhập 0 nếu cửa hàng chịu toàn bộ cước.</p>
        <label>
          Phí khách trả (đồng/đơn)
          <input
            className="form-control"
            type="number"
            name="shippingFee"
            key={p.shippingFee ?? 0}
            defaultValue={p.shippingFee ?? 0}
            min="0"
            max="1000000000"
            step="1"
            required
          />
        </label>
        <button disabled={busy} className="primary">
          Lưu phí giao hàng
        </button>
      </form>
      <form className="panel receive-settings" onSubmit={submit}>
        <h2>Chuyển khoản ngân hàng</h2>
        <p>
          Khách sẽ thấy thông tin này sau khi đặt đơn chuyển khoản. Đơn đã đặt giữ thông tin tại
          thời điểm tạo đơn.
        </p>
        <label>
          <input type="checkbox" checked={enabled} onChange={(e) => toggle(e.target.checked)} /> Cho
          phép khách chuyển khoản
        </label>
        <div className="formgrid">
          {[
            ['bank', 'Tên ngân hàng'],
            ['account', 'Số tài khoản'],
            ['holder', 'Tên chủ tài khoản'],
            ['phone', 'Điện thoại cửa hàng'],
            ['zalo', 'Liên kết Zalo (tùy chọn)'],
          ].map(([name, label]) => (
            <label key={name}>
              {label}
              <input
                className="form-control"
                name={name}
                defaultValue={p[name] || ''}
                type={name === 'zalo' ? 'url' : 'text'}
                inputMode={['phone', 'account'].includes(name) ? 'numeric' : undefined}
                placeholder={name === 'zalo' ? 'https://zalo.me/…' : undefined}
                required={enabled && name !== 'zalo'}
              />
            </label>
          ))}
        </div>
        <p className="small">
          Chỉ nhập thông tin nhận tiền công khai. Kiểm tra số tài khoản và thử mở liên kết Zalo
          trước khi bật.
        </p>
        <button className="primary" disabled={busy}>
          Lưu thông tin nhận tiền
        </button>
      </form>
    </>
  )
}

export function PayChoice() {
  const [enabled, set] = useState(false)
  const [method, select] = useState('COD')
  useEffect(() => {
    api('payment-options')
      .then((v) => set(v.bank))
      .catch(() => set(false))
  }, [])
  return (
    <fieldset className="pay-choice">
      <legend>Phương thức thanh toán</legend>
      <label>
        <input
          type="radio"
          name="paymentMethod"
          value="COD"
          checked={method === 'COD'}
          onChange={() => select('COD')}
        />{' '}
        Thanh toán khi nhận hàng (COD)
      </label>
      <label>
        <input
          type="radio"
          name="paymentMethod"
          value="BANK"
          disabled={!enabled}
          checked={method === 'BANK'}
          onChange={() => select('BANK')}
        />{' '}
        Chuyển khoản ngân hàng
      </label>
      <label>
        <input
          type="radio"
          name="paymentMethod"
          value="SANDBOX"
          checked={method === 'SANDBOX'}
          onChange={() => select('SANDBOX')}
        />{' '}
        Cổng thanh toán Sandbox (mô phỏng cục bộ)
      </label>
      {!enabled && <small>Cửa hàng chưa bật chuyển khoản.</small>}
      {method === 'BANK' && (
        <small>
          Sau khi đặt, bạn sẽ thấy tài khoản nhận tiền và cách gửi ảnh giao dịch cho cửa hàng.
        </small>
      )}
      {method === 'SANDBOX' && (
        <small>
          Chế độ mô phỏng cục bộ (không thu tiền thật), hỗ trợ thử thành công, timeout và webhook lặp.
        </small>
      )}
    </fieldset>
  )
}

export function Method({ order }) {
  if (order.paymentMethod === 'SANDBOX') {
    const label = { PAID: 'Đã thanh toán', EXPIRED: 'Hết hạn (timeout)', FAILED: 'Thất bại', PENDING: 'Chờ thanh toán' }[order.paymentStatus] || order.paymentStatus || 'Chờ thanh toán'
    return <>Sandbox mô phỏng · {label}</>
  }
  if (order.paymentMethod !== 'BANK') return <>Thanh toán khi nhận hàng (COD)</>
  return (
    <>
      Chuyển khoản ·{' '}
      {order.paidAt ? 'Đã nhận tiền' : order.status === 'Đã hủy' ? 'Đã hủy' : 'Chờ đối soát'}
    </>
  )
}

function Transfer({ order }) {
  const t = order.transfer
  if (!t || order.paidAt || order.status === 'Đã hủy') return null
  return (
    <section className="panel transfer">
      <h2>Thông tin chuyển khoản</h2>
      <p>
        {order.status === 'Đã xác nhận'
          ? 'Cửa hàng đã xác nhận đủ cây. Vui lòng chuyển đúng tổng thanh toán bên dưới.'
          : 'Vui lòng chờ cửa hàng xác nhận còn hàng trước khi chuyển tiền.'}
      </p>
      <dl>
        <dt>Ngân hàng</dt>
        <dd>{t.bank}</dd>
        <dt>Số tài khoản</dt>
        <dd>{t.account}</dd>
        <dt>Chủ tài khoản</dt>
        <dd>{t.holder}</dd>
        <dt>Số tiền</dt>
        <dd>{money(order.total)}</dd>
        <dt>Nội dung</dt>
        <dd>{order.id}</dd>
      </dl>
      <p>
        Sau khi chuyển, hãy gọi cửa hàng{t.zalo ? ' hoặc gửi ảnh giao dịch qua Zalo' : ''} và cung
        cấp mã đơn {order.id}. Không gửi mã tra cứu riêng.
      </p>
      <div className="actions">
        <a className="primary" href={'tel:' + t.phone}>
          Gọi {t.phone}
        </a>
        {t.zalo && (
          <a className="secondary" href={t.zalo} target="_blank" rel="noopener noreferrer">
            Gửi ảnh qua Zalo ↗
          </a>
        )}
      </div>
      <small>
        Cửa hàng kiểm tra giao dịch trước khi cập nhật. Nếu bạn đã chuyển tiền, vui lòng không
        chuyển lại.
      </small>
    </section>
  )
}

export function lastCode() {
  try {
    return sessionStorage.getItem('gs-order-key') || ''
  } catch {
    return ''
  }
}

export function OrderDetails({ row }) {
  return (
    <>
      <section className="panel order-summary">
        <div className="spread">
          <strong>{row.id}</strong>
          <span className="state done">{row.status}</span>
        </div>
        <small>Đặt lúc {new Date(row.created).toLocaleString('vi-VN')}</small>
        {row.delivered && <p>Đã giao lúc {new Date(row.delivered).toLocaleString('vi-VN')}</p>}
        {row.items.map((p) => (
          <div key={p.id} className="spread order-line">
            <span>
              {p.name} × {p.qty}
              <PlantSpec plant={p} />
            </span>
            <strong>{money(p.qty * p.price)}</strong>
          </div>
        ))}
        <Totals row={row} />
        <p>
          <Method order={row} />
        </p>
        <p className="small">
          Trạng thái đơn: <strong>{row.status}</strong> · Thanh toán:{' '}
          <strong>{row.paymentStatus || (row.paidAt ? 'PAID' : 'UNPAID')}</strong> · Vận chuyển:{' '}
          <strong>{row.shippingStatus || 'PENDING'}</strong>
          {row.shipment?.trackingId && <> · Mã vận đơn 3PL: <strong>{row.shipment.trackingId}</strong></>}
        </p>
        <a className="textlink" href={'#/lien-he/don/' + row.id}>
          Hỏi về đơn hàng
        </a>
      </section>
      <Transfer order={row} />
    </>
  )
}

export function TrackOrder({ current, clear }) {
  const [code, set] = useState(current)
  const [row, show] = useState(null)
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  async function submit(e) {
    e.preventDefault()
    show(null)
    fail('')
    wait(true)
    try {
      show(await api('orders/lookup', 'POST', { code }))
    } catch (err) {
      fail(err.message)
    } finally {
      wait(false)
    }
  }
  function forget() {
    set('')
    show(null)
    fail('')
    clear()
  }
  return (
    <section className="support tracking">
      <aside>
        <h1>Tra cứu đơn hàng</h1>
        <p>Nhập mã riêng đã nhận khi đặt hàng. Mã này khác mã đơn GS- và mã tra cứu phản hồi.</p>
        <p>Nếu không còn mã riêng, hãy liên hệ cửa hàng và ghi kèm mã đơn.</p>
        <a className="textlink" href="#/lien-he">
          Liên hệ cửa hàng
        </a>
      </aside>
      <div>
        <form className="panel" onSubmit={submit}>
          <label>
            Mã tra cứu đơn hàng
            <input
              name="code"
              autoComplete="off"
              className="form-control"
              type="password"
              required
              maxLength="64"
              disabled={busy}
              value={code}
              onChange={(e) => {
                set(e.target.value)
                show(null)
                fail('')
              }}
            />
          </label>
          <div className="actions">
            <button className="primary" disabled={busy}>
              {busy ? 'Đang tra cứu…' : row ? 'Cập nhật trạng thái' : 'Xem đơn hàng'}
            </button>
            {code && (
              <button type="button" className="textlink" disabled={busy} onClick={forget}>
                Xóa mã khỏi tab
              </button>
            )}
          </div>
          {error && <ErrorBox error={error} />}
        </form>
        <div aria-live="polite">{row && <OrderDetails row={row} />}</div>
      </div>
    </section>
  )
}

export function Success({ order, secret, clear }) {
  const [visible, reveal] = useState(false)
  const [copied, say] = useState('')
  const [row, show] = useState(null)
  const [error, fail] = useState('')
  useEffect(() => {
    let active = true
    if (secret)
      api('orders/lookup', 'POST', { code: secret })
        .then((data) => {
          if (active && data.id === order.id) show(data)
        })
        .catch(() => {
          if (active) fail('Chưa tải được trạng thái. Hãy dùng mã riêng ở trang Tra cứu đơn.')
        })
    return () => {
      active = false
    }
  }, [secret, order.id])
  async function copy() {
    try {
      await navigator.clipboard.writeText(secret)
      say('Đã sao chép mã tra cứu.')
    } catch {
      reveal(true)
      say('Hãy chọn và sao chép mã bên dưới.')
    }
  }
  return (
    <section className="support tracking">
      <aside>
        <h1>Đã nhận đơn hàng</h1>
        <p>
          Mã đơn <strong>{order.id}</strong>
        </p>
        <p>
          Tổng tiền <strong>{money(order.total)}</strong>
        </p>
        {secret ? (
          <>
            <h3>Mã tra cứu riêng</h3>
            <p>Lưu mã trước khi đóng tab để xem lại đơn. Không chia sẻ mã này.</p>
            <div className="actions">
              <button className="secondary" onClick={copy}>
                Sao chép mã
              </button>
              <button className="textlink" onClick={() => reveal(!visible)}>
                {visible ? 'Ẩn mã' : 'Hiện mã'}
              </button>
            </div>
            {visible && <strong className="receipt-code">{secret}</strong>}
            <small role="status">{copied}</small>
            <button
              className="textlink forget-code"
              onClick={() => {
                clear()
                show(null)
              }}
            >
              Xóa mã khỏi tab
            </button>
          </>
        ) : (
          <p>
            Hãy dùng mã riêng đã lưu để tra cứu. Với đơn cũ chưa có mã riêng, vui lòng liên hệ cửa
            hàng.
          </p>
        )}
        <div className="actions">
          <a className="primary" href="#/tra-don">
            Tra cứu đơn hàng
          </a>
          {!row && (
            <a className="textlink" href="#/lien-he/don">
              Hỏi về đơn hàng
            </a>
          )}
        </div>
      </aside>
      <div>
        {error && <ErrorBox error={error} />}
        {row ? (
          <OrderDetails row={row} />
        ) : (
          <p className="panel">
            {secret && !error
              ? 'Đang tải thông tin đơn…'
              : 'Biên nhận gần nhất trên trình duyệt này.'}
          </p>
        )}
      </div>
    </section>
  )
}
