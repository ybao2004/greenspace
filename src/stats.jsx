import React, { useState } from 'react'
import { money, statuses } from './common'
import { summarize, monthOf } from './summary.mjs'

export function Stats({ data, tab }) {
  const [month, set] = useState(monthOf(new Date()))
  const { products, orders } = data
  const { revenue, low, sales, months } = summarize(products, orders, month)
  const max = Math.max(1, ...Object.values(months))
  const waiting = orders.filter((o) => o.status === statuses[0])
  return (
    <>
      <label>
        Tháng thống kê
        <input
          className="form-control fit"
          type="month"
          value={month}
          onChange={(e) => set(e.target.value || monthOf(new Date()))}
        />
      </label>
      <div className="metrics">
        {[
          ['Doanh thu tháng', money(revenue)],
          ['Tất cả đơn', orders.length],
          ['Chờ xác nhận', waiting.length],
          ['Loại cây', products.length],
        ].map(([name, n]) => (
          <div key={name}>
            <small>{name}</small>
            <h3>{n}</h3>
          </div>
        ))}
      </div>
      {tab === 'tong-quan' && (
        <section className="panel">
          <h3>Đơn mới chờ xác nhận</h3>
          {!waiting.length && <p>Chưa có đơn mới.</p>}
          {waiting.slice(0, 5).map((o) => (
            <div className="record" key={o.id}>
              <b>{o.id}</b>
              {money(o.total)}
            </div>
          ))}
          <a className="textlink" href="#/quan-tri/don-hang">
            Quản lý đơn hàng →
          </a>
        </section>
      )}
      <div className="formgrid">
        <section className="panel">
          <h3>Doanh thu theo tháng</h3>
          <small>Tính theo ngày giao thành công</small>
          {Object.keys(months)
            .sort()
            .reverse()
            .map((k) => (
              <div key={k}>
                <div className="spread">
                  <span>{k}</span>
                  <strong>{money(months[k])}</strong>
                </div>
                <div className="bar">
                  <div style={{ width: (100 * months[k]) / max + '%' }} />
                </div>
              </div>
            ))}
        </section>
        <section className="panel">
          <h3>Cây bán chạy · {month}</h3>
          {!sales.length && <p>Chưa giao đơn nào trong tháng.</p>}
          {sales.map((i) => (
            <div className="record" key={i.id}>
              <strong>{i.name}</strong>
              {i.qty} chậu
            </div>
          ))}
        </section>
        <section className="panel">
          <h3>Sắp hết hàng</h3>
          <small>Còn từ 1 đến 3 chậu</small>
          {!low.length && <p>Không có cây sắp hết.</p>}
          {low.map((p) => (
            <div className="record" key={p.id}>
              <strong>{p.name}</strong>
              {p.stock} chậu
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
