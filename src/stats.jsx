import React, { useState } from 'react'
import { Icon, money, statuses } from './common'
import { summarize, monthOf } from './summary.mjs'

function formatMonth(value) {
  const [year, month] = value.split('-')
  return month + '/' + year
}

export function Stats({ data, tab }) {
  const [month, set] = useState(monthOf(new Date()))
  const { products, orders } = data
  const { revenue, low, sales, months } = summarize(products, orders, month)
  const max = Math.max(1, ...Object.values(months))
  const waiting = orders.filter((o) => o.status === statuses[0])
  const [year, number] = month.split('-')
  const currentYear = Number(monthOf(new Date()).slice(0, 4))
  const years = new Set([
    currentYear,
    currentYear - 1,
    ...Object.keys(months).map((k) => +k.slice(0, 4)),
  ])
  return (
    <>
      <div className="actions period">
        <label htmlFor="month">Tháng thống kê</label>
        <select
          className="form-select"
          id="month"
          value={number}
          onChange={(e) => set(year + '-' + e.target.value)}
        >
          {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((value) => (
            <option key={value} value={value}>
              Tháng {value}
            </option>
          ))}
        </select>
        <select
          className="form-select"
          aria-label="Năm thống kê"
          value={year}
          onChange={(e) => set(e.target.value + '-' + number)}
        >
          {[...years]
            .sort((a, b) => b - a)
            .map((y) => (
              <option key={y}>{y}</option>
            ))}
        </select>
      </div>
      <div className="metrics">
        {[
          ['Doanh thu tháng', money(revenue), 'chart'],
          ['Lượt ghé (visit)', data.kpis?.visits ?? 0, 'grid'],
          ['Tất cả đơn', orders.length, 'bag'],
          ['Chờ xác nhận', waiting.length, 'clock'],
          ['AOV tiền cây', money(data.kpis?.aov ?? 0), 'chart'],
          ['CR đặt hàng', data.kpis?.checkoutCR != null ? data.kpis.checkoutCR + '%' : '—', 'chart'],
          ['Tỷ lệ TT online đạt', data.kpis?.paymentSR != null ? data.kpis.paymentSR + '%' : '—', 'bag'],
          ['Tỷ lệ hủy / Vận đơn 3PL', (data.kpis?.cancelRate ?? 0) + '% · ' + (data.kpis?.shipments3PL ?? 0), 'leaf'],
        ].map(([name, n, icon]) => (
          <div key={name}>
            <small>
              <Icon name={icon} size={18} /> {name}
            </small>
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      {tab === 'tong-quan' && (
        <div className="formgrid">
          <section className="panel">
            <h2>Đơn mới chờ xác nhận</h2>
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
          <section className="panel">
            <h2>Hộp thư</h2>
            <p>{data.contacts.filter((c) => !c.resolved).length} liên hệ chờ xử lý</p>
            <a className="textlink" href="#/quan-tri/lien-he">
              Xem liên hệ →
            </a>
          </section>
        </div>
      )}
      <div className="formgrid">
        <section className="panel">
          <h2>Doanh thu theo tháng</h2>
          <small>Tiền cây đã giao, không gồm phí giao hàng</small>
          {Object.keys(months)
            .sort()
            .reverse()
            .map((k) => (
              <div key={k}>
                <div className="spread">
                  <span>{formatMonth(k)}</span>
                  <strong>{money(months[k])}</strong>
                </div>
                <div className="bar">
                  <div style={{ width: (100 * months[k]) / max + '%' }} />
                </div>
              </div>
            ))}
        </section>
        <section className="panel">
          <h2>Cây bán chạy · {formatMonth(month)}</h2>
          {!sales.length && <p>Chưa giao đơn nào trong tháng.</p>}
          {sales.map((i) => (
            <div className="record" key={i.id}>
              <strong>{i.name}</strong>
              {i.qty} chậu
            </div>
          ))}
        </section>
        <section className="panel">
          <h2>Sắp hết hàng</h2>
          <small>Còn từ 1 đến 3 chậu</small>
          {!low.length && <p>Không có cây sắp hết.</p>}
          {low.map((p) => (
            <div className="record" key={p.id}>
              <strong>{p.name}</strong>
              {p.stock} chậu
            </div>
          ))}
        </section>
        <section className="panel">
          <h2>Hết hàng</h2>
          {!products.some((p) => p.stock === 0) && <p>Không có cây hết hàng.</p>}
          {products
            .filter((p) => p.stock === 0)
            .map((p) => (
              <div className="record" key={p.id}>
                <strong>{p.name}</strong>
                <span>{p.visible ? 'Đang hiện' : 'Đã ẩn'}</span>
              </div>
            ))}
          <a className="textlink" href="#/quan-tri/cay">
            Kiểm tra sản phẩm →
          </a>
        </section>
      </div>
    </>
  )
}
