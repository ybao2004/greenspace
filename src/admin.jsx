import React, { useState, useEffect } from 'react'
import { Inbox } from './contact'
import { Brand, Icon, Photo, money, normal, places, api, statuses, ErrorBox } from './common'
import { Method, Receiving, Totals, PlantSpec } from './orders'
import { Stats } from './stats'

const tabs = {
  'tong-quan': 'Tổng quan',
  cay: 'Sản phẩm',
  'danh-muc': 'Danh mục',
  'don-hang': 'Đơn hàng',
  'lien-he': 'Liên hệ',
  'thong-ke': 'Thống kê',
  'ma-giam-gia': 'Mã giảm giá',
  'nhan-vien': 'Nhân viên',
  'nhan-tien': 'Nhận tiền và phí giao',
}

const icons = {
  'tong-quan': 'grid',
  cay: 'leaf',
  'danh-muc': 'list',
  'don-hang': 'bag',
  'lien-he': 'mail',
  'thong-ke': 'chart',
  'ma-giam-gia': 'list',
  'nhan-vien': 'lock',
  'nhan-tien': 'bag',
}

function Login({ session, enter, busy }) {
  const [error, fail] = useState('')
  async function login(e) {
    e.preventDefault()
    const { username, password, confirm } = Object.fromEntries(new FormData(e.target))
    if (session.setup && password !== confirm) return fail('Hai mật khẩu chưa khớp.')
    fail('')
    await enter({ username, password, setup: session.setup })
  }
  return (
    <form className="panel login" onSubmit={login}>
      <span className="seal">
        <Icon name="lock" size={24} />
      </span>
      <h1>{session.setup ? 'Tạo quản trị viên' : 'Đăng nhập quản trị'}</h1>
      {session.setup && <p>Đặt mật khẩu cho tài khoản admin. Mật khẩu cần ít nhất 12 ký tự.</p>}
      <label>
        Tên đăng nhập
        <input
          className="form-control"
          name="username"
          autoComplete="username"
          defaultValue="admin"
          readOnly={session.setup}
          required
        />
      </label>
      <label>
        Mật khẩu
        <input
          name="password"
          type="password"
          className="form-control"
          autoComplete={session.setup ? 'new-password' : 'current-password'}
          minLength={session.setup ? 12 : 1}
          maxLength="128"
          required
        />
      </label>
      {session.setup && (
        <label>
          Nhập lại mật khẩu
          <input
            name="confirm"
            type="password"
            className="form-control"
            autoComplete="new-password"
            required
          />
        </label>
      )}
      {error && <ErrorBox error={error} />}
      <button className="primary w-100" disabled={busy}>
        {session.setup ? 'Tạo và đăng nhập' : 'Đăng nhập'}
      </button>
    </form>
  )
}

function Categories({ data, write, busy }) {
  const [edit, set] = useState(null)
  async function submit(e) {
    e.preventDefault()
    const name = new FormData(e.target).get('name')
    if (await write('categories' + (edit ? '/' + edit.id : ''), edit ? 'PUT' : 'POST', { name })) {
      set(null)
      e.target.reset()
    }
  }
  return (
    <>
      <form className="actions" key={edit?.id || 0} onSubmit={submit}>
        <input
          className="form-control fit"
          required
          name="name"
          aria-label="Tên danh mục"
          placeholder="Tên danh mục"
          defaultValue={edit?.name}
          maxLength="50"
        />
        <button disabled={busy} className="primary">
          {edit ? 'Lưu' : 'Thêm danh mục'}
        </button>
        {edit && (
          <button type="button" onClick={() => set(null)}>
            Hủy
          </button>
        )}
      </form>
      {!data.categories.length && <p className="empty">Chưa có danh mục nào.</p>}
      {data.categories.map((c) => (
        <div className="record" key={c.id}>
          <strong>{c.name}</strong>
          <span>{data.products.filter((p) => p.categoryId === c.id).length} loại cây</span>
          <div className="actions">
            <button
              onClick={() => {
                set(c)
                scrollTo(0, 0)
              }}
            >
              Sửa
            </button>
            <button
              disabled={busy}
              className="danger"
              onClick={async () => {
                if (
                  confirm('Xóa danh mục ' + c.name + '?') &&
                  (await write('categories/' + c.id, 'DELETE'))
                )
                  set(null)
              }}
            >
              Xóa
            </button>
          </div>
        </div>
      ))}
    </>
  )
}

const fields = {
  name: 'Tên cây',
  price: 'Giá (đ)',
  stock: 'Tồn kho (chậu)',
  origin: 'Xuất xứ',
  image: 'Đường dẫn ảnh',
  description: 'Mô tả',
  light: 'Ánh sáng',
  water: 'Tưới nước',
  temperature: 'Nhiệt độ',
}
function ProductForm({ item, categories, write, close, busy }) {
  const [image, pick] = useState(item.image || '/images/1.jpg')
  async function submit(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    for (const k of ['stock', 'price', 'categoryId']) values[k] = Number(values[k])
    for (const k of ['heightCm', 'potDiameterCm']) values[k] = values[k] ? Number(values[k]) : null
    values.visible = !!values.visible
    if (item.id) values.previousStock = item.stock
    if (await write('products' + (item.id ? '/' + item.id : ''), item.id ? 'PUT' : 'POST', values))
      close()
  }
  return (
    <form className="panel" onSubmit={submit}>
      <h2>{item.id ? 'Sửa thông tin cây' : 'Thêm cây'}</h2>
      <div className="formgrid">
        {Object.entries(fields).map(([key, label]) => (
          <label key={key}>
            {label}
            {key === 'image' ? (
              <input
                className="form-control"
                name={key}
                value={image}
                onChange={(e) => pick(e.target.value)}
                required
              />
            ) : (
              <input
                className="form-control"
                name={key}
                defaultValue={item[key]}
                maxLength={key === 'description' ? 500 : key === 'name' ? 80 : 120}
                max={key === 'price' ? 1000000000 : key === 'stock' ? 100000 : undefined}
                required
                type={['price', 'stock'].includes(key) ? 'number' : 'text'}
                min={key === 'price' ? 1 : 0}
              />
            )}
          </label>
        ))}
        <label>
          Chiều cao cả chậu (cm)
          <input
            className="form-control"
            type="number"
            step="0.1"
            min="0.1"
            max="1000"
            name="heightCm"
            defaultValue={item.heightCm ?? ''}
          />
        </label>
        <label>
          Đường kính miệng chậu (cm)
          <input
            className="form-control"
            type="number"
            step="0.1"
            min="0.1"
            max="1000"
            name="potDiameterCm"
            defaultValue={item.potDiameterCm ?? ''}
          />
        </label>
        <label>
          Chất liệu chậu
          <input
            className="form-control"
            maxLength="60"
            name="potMaterial"
            defaultValue={item.potMaterial ?? ''}
          />
        </label>
        <label>
          Danh mục
          <select className="form-select" required name="categoryId" defaultValue={item.categoryId}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Vị trí
          <select className="form-select" name="position" defaultValue={item.position}>
            {places.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" name="visible" defaultChecked={item.visible ?? true} /> Hiển thị
          trong cửa hàng
        </label>
      </div>
      <p>Đo từ đáy chậu đến ngọn cây. Để trống thông tin chậu nếu chưa kiểm tra.</p>
      <p>Chọn ảnh có sẵn hoặc nhập đường dẫn ảnh HTTPS.</p>
      <div className="picker">
        {Array.from({ length: 10 }, (_, i) => '/images/' + (i + 1) + '.jpg').map((src, i) => (
          <button type="button" key={src} onClick={() => pick(src)} aria-pressed={image === src}>
            <img src={src} alt={'Ảnh ' + (i + 1)} />
          </button>
        ))}
      </div>
      <div className="actions">
        <button disabled={busy} className="primary">
          Lưu cây
        </button>
        <button type="button" onClick={close}>
          Hủy
        </button>
      </div>
    </form>
  )
}

function Products({ data, write, busy }) {
  const [edit, set] = useState(null)
  const [q, search] = useState('')
  const [cat, filter] = useState('')
  const [visible, show] = useState('')
  const resetFilters = () => {
    search('')
    filter('')
    show('')
  }
  const rows = data.products.filter(
    (p) =>
      normal(p.name).includes(normal(q)) &&
      (!cat || p.categoryId === +cat) &&
      (!visible || String(p.visible) === visible),
  )
  if (edit)
    return (
      <ProductForm
        item={edit}
        categories={data.categories}
        write={write}
        busy={busy}
        close={() => set(null)}
      />
    )
  return (
    <>
      <div className="actions">
        <input
          type="search"
          placeholder="Tìm tên cây"
          aria-label="Tìm tên cây"
          className="form-control fit"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Danh mục"
          className="form-select fit"
          value={cat}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Mọi danh mục</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Hiển thị"
          className="form-select fit"
          value={visible}
          onChange={(e) => show(e.target.value)}
        >
          <option value="">Mọi trạng thái</option>
          <option value="true">Đang hiện</option>
          <option value="false">Đã ẩn</option>
        </select>
        {(q || cat || visible) && (
          <button className="textlink" onClick={resetFilters}>
            Xóa bộ lọc
          </button>
        )}
        <button
          className="primary"
          disabled={!data.categories.length}
          onClick={() => {
            resetFilters()
            set({})
          }}
        >
          Thêm cây
        </button>
      </div>
      {!data.categories.length && (
        <p>
          <a className="textlink" href="#/quan-tri/danh-muc">
            Tạo danh mục trước khi thêm cây
          </a>
        </p>
      )}
      {!rows.length && <p>Không có cây phù hợp.</p>}
      {rows.map((p) => (
        <div className="record" key={p.id}>
          <Photo p={p} />
          <strong>
            {p.name}
            {!p.visible ? ' (ẩn)' : ''}
          </strong>
          <span>{money(p.price)}</span>
          <span className={p.stock <= 3 ? 'danger' : ''}>
            {p.stock ? p.stock + ' chậu' : 'Hết hàng'}
          </span>
          <div className="actions">
            <button
              onClick={() => {
                set(p)
                scrollTo(0, 0)
              }}
            >
              Sửa
            </button>
            <button
              disabled={busy}
              onClick={() =>
                write('products/' + p.id, 'PUT', {
                  ...p,
                  previousStock: p.stock,
                  visible: !p.visible,
                })
              }
            >
              {p.visible ? 'Ẩn' : 'Hiện'}
            </button>
            <button
              className="danger"
              disabled={busy}
              onClick={() => confirm('Xóa ' + p.name + '?') && write('products/' + p.id, 'DELETE')}
            >
              Xóa
            </button>
          </div>
        </div>
      ))}
    </>
  )
}

function Coupons({ data, write, busy }) {
  async function create(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    const ok = await write('coupons', 'POST', {
      code: f.code,
      type: f.type,
      value: Number(f.value),
      minOrder: f.minOrder ? Number(f.minOrder) : 0,
      maxDiscount: f.maxDiscount ? Number(f.maxDiscount) : null,
      usageLimit: f.usageLimit ? Number(f.usageLimit) : null,
      expiresAt: f.expiresAt || null,
    })
    if (ok) e.currentTarget.reset()
  }
  return (
    <>
      <form className="panel" onSubmit={create}>
        <h2>Tạo mã giảm giá</h2>
        <div className="formgrid">
          <label>Mã<input className="form-control" name="code" required maxLength="32" placeholder="CHAO10" /></label>
          <label>Loại<select className="form-select" name="type"><option value="percent">Phần trăm (%)</option><option value="fixed">Số tiền cố định (đ)</option></select></label>
          <label>Giá trị<input className="form-control" name="value" type="number" min="1" required /></label>
          <label>Đơn tối thiểu (đ)<input className="form-control" name="minOrder" type="number" min="0" /></label>
          <label>Giảm tối đa (đ)<input className="form-control" name="maxDiscount" type="number" min="0" /></label>
          <label>Giới hạn lượt<input className="form-control" name="usageLimit" type="number" min="1" /></label>
          <label>Hạn dùng<input className="form-control" name="expiresAt" type="date" /></label>
        </div>
        <button className="primary" disabled={busy}>Tạo mã</button>
      </form>
      {(data.coupons || []).map((c) => (
        <div className="record" key={c.id}>
          <strong>{c.code}</strong>
          <span>{c.type === 'percent' ? c.value + '%' : money(c.value)} · Đã dùng {c.usedCount || 0}{c.usageLimit ? '/' + c.usageLimit : ''}</span>
          <button className="danger" disabled={busy} onClick={() => write('coupons/' + c.id, 'DELETE')}>Xóa</button>
        </div>
      ))}
    </>
  )
}

function Staff({ data, write, busy }) {
  async function create(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    if (await write('staff', 'POST', f)) e.currentTarget.reset()
  }
  return (
    <>
      <form className="panel" onSubmit={create}>
        <h2>Thêm nhân viên xử lý đơn</h2>
        <p className="small">Nhân viên có thể xem thống kê, xử lý đơn/vận đơn 3PL và trả lời liên hệ; không được sửa giá, mã giảm giá hoặc tài khoản nhận tiền.</p>
        <div className="formgrid">
          <label>Tên đăng nhập<input className="form-control" name="username" required minLength="3" maxLength="40" placeholder="nhanvien1" /></label>
          <label>Họ tên<input className="form-control" name="name" required maxLength="80" /></label>
          <label>Mật khẩu (≥ 8 ký tự)<input className="form-control" name="password" type="password" required minLength="8" maxLength="128" /></label>
        </div>
        <button className="primary" disabled={busy}>Tạo nhân viên</button>
      </form>
      {(data.staff || []).map((s) => (
        <div className="record" key={s.id}>
          <strong>{s.name} ({s.username})</strong>
          <span>{s.role}</span>
          <button className="danger" disabled={busy} onClick={() => write('staff/' + s.id, 'DELETE')}>Xóa</button>
        </div>
      ))}
    </>
  )
}

function Orders({ data, write, busy }) {
  const [filter, set] = useState('')
  const [id, select] = useState('')
  const rows = data.orders.filter((o) => !filter || o.status === filter)
  const o = data.orders.find((r) => r.id === id)
  if (o) {
    const next = statuses[statuses.indexOf(o.status) + 1]
    return (
      <>
        <button className="textlink" onClick={() => select('')}>
          ← Danh sách đơn
        </button>
        <section className="panel">
          <div className="spread">
            <h2>{o.id}</h2>
            <strong className="state done">{o.status}</strong>
          </div>
          <p>
            {o.name} · {o.phone}
          </p>
          <p>{o.address}</p>
          <p>Ghi chú — {o.note || 'Không có'}</p>
          <small>
            Đặt lúc {new Date(o.created).toLocaleString('vi-VN')}
            {o.delivered && ' · Giao lúc ' + new Date(o.delivered).toLocaleString('vi-VN')}
          </small>
          {o.items.map((i) => (
            <div className="record" key={i.id}>
              <div>
                <strong>{i.name}</strong>
                <PlantSpec plant={i} />
              </div>
              <span>
                {i.qty} × {money(i.price)}
              </span>
              <b>{money(i.price * i.qty)}</b>
            </div>
          ))}
          <Totals row={o} />
          <h3 className="my-3">
            <Method order={o} />
          </h3>
          <p className="small">
            Thanh toán: <strong>{o.paymentStatus || (o.paidAt ? 'PAID' : 'UNPAID')}</strong> · Vận chuyển:{' '}
            <strong>{o.shippingStatus || 'PENDING'}</strong>
            {o.shipment?.trackingId && <> · Mã vận đơn 3PL: <strong>{o.shipment.trackingId}</strong> ({o.shipment.carrier})</>}
          </p>
          {!o.shipment && o.status !== 'Đã hủy' && (
            <div className="actions mb-3">
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={() => write('orders/' + o.id + '/shipment', 'POST', { carrierMode: 'normal' })}
              >
                Tạo vận đơn 3PL (mock)
              </button>
            </div>
          )}
          {o.paidAt && (
            <p>Đã kiểm tra giao dịch lúc {new Date(o.paidAt).toLocaleString('vi-VN')}</p>
          )}
          {o.transfer && (
            <p className="small">
              {o.transfer.bank} · {o.transfer.account} · {o.transfer.holder}
            </p>
          )}
          <div className="actions mb-3">
            <a className="secondary" href={'tel:' + o.phone}>
              Gọi khách
            </a>
            {o.paymentMethod === 'BANK' && !o.paidAt && o.status === statuses[1] && (
              <button
                className="secondary"
                disabled={busy}
                onClick={() =>
                  confirm(
                    'Bạn đã kiểm tra tài khoản và nhận đủ ' +
                      money(o.total) +
                      ' cho đơn ' +
                      o.id +
                      '?',
                  ) && write('orders/' + o.id + '/payment', 'PATCH', { received: true })
                }
              >
                Xác nhận đã nhận tiền
              </button>
            )}
          </div>
          <div className="actions">
            {next &&
              next !== statuses[4] &&
              !(next === statuses[2] && o.paymentMethod === 'BANK' && !o.paidAt) && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => write('orders/' + o.id, 'PATCH', { status: next })}
                >
                  Chuyển sang {next}
                </button>
              )}
            {[statuses[0], statuses[1]].includes(o.status) && !o.paidAt && (
              <button
                className="danger"
                disabled={busy}
                onClick={() =>
                  confirm(
                    'Hủy đơn ' +
                      id +
                      '?' +
                      (o.status === statuses[1] ? ' Toàn bộ số chậu sẽ được hoàn vào kho.' : '') +
                      (o.paymentMethod === 'BANK'
                        ? ' Kiểm tra tài khoản để chắc chắn khách chưa trả tiền.'
                        : ''),
                  ) && write('orders/' + id, 'PATCH', { status: statuses[4] })
                }
              >
                {o.status === statuses[1] ? 'Hủy đơn và hoàn kho' : 'Hủy đơn'}
              </button>
            )}
          </div>
          {o.status === statuses[0] && <small>Xác nhận đơn sẽ tự trừ số chậu trong kho.</small>}
          {o.paymentMethod === 'BANK' && !o.paidAt && o.status !== 'Đã hủy' && (
            <small className="d-block">
              Kiểm tra tiền vào tài khoản trước khi giao hàng. Ảnh giao dịch chỉ dùng để đối chiếu.
            </small>
          )}
        </section>
      </>
    )
  }
  return (
    <>
      <select
        className="form-select fit"
        aria-label="Trạng thái đơn"
        value={filter}
        onChange={(e) => set(e.target.value)}
      >
        <option value="">Mọi trạng thái</option>
        {statuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {!rows.length && (
        <p className="empty">{filter ? 'Không có đơn ở trạng thái này.' : 'Chưa có đơn hàng.'}</p>
      )}
      {rows.map((r) => (
        <div className="record order-row" key={r.id}>
          <strong>{r.id}</strong>
          <span>{new Date(r.created).toLocaleDateString('vi-VN')}</span>
          <span>{money(r.total)}</span>
          <span className={r.status === statuses[0] ? 'state' : 'state done'}>{r.status}</span>
          <button
            className="textlink"
            onClick={() => {
              select(r.id)
              scrollTo(0, 0)
            }}
          >
            Xem đơn
          </button>
        </div>
      ))}
    </>
  )
}

export default function Admin({ tab }) {
  if (!Object.hasOwn(tabs, tab)) tab = 'tong-quan'
  const [session, setSession] = useState(null)
  const [data, set] = useState(null)
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  const [notice, say] = useState('')
  const [listKey, resetList] = useState(0)
  const [arrival, notify] = useState(0)
  const [offline, disconnected] = useState(false)
  const count = data?.orders.length
  useEffect(() => {
    if (!isAdminOrStaff || count === undefined || busy) return
    let active = true
    let timer
    async function poll() {
      try {
        const update = await api('admin/order-alerts')
        if (!active) return
        disconnected(false)
        if (update.count > count) {
          // Tải lại danh sách đơn, không thay phiên hay xóa biểu mẫu đang nhập.
          const fresh = await api('admin/order-alerts?list=1')
          if (!active) return
          notify((n) => n + Math.max(0, fresh.orders.length - count))
          set((old) => old && { ...old, orders: fresh.orders })
        }
      } catch (e) {
        if (!active) return
        if (e.status === 401 || e.status === 403) {
          set(null)
          setSession(null)
          notify(0)
          run(refresh)
          return
        }
        disconnected(true)
      }
      if (active) timer = setTimeout(poll, 5000)
    }
    timer = setTimeout(poll, 5000)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [session?.admin, count, busy])
  async function refresh() {
    const info = await api('session')
    setSession(info)
    const active = info.admin || info.role === 'staff'
    if (!active) {
      notify(0)
      disconnected(false)
    }
    set(active ? await api('admin/data') : null)
  }
  async function run(fn) {
    wait(true)
    fail('')
    say('')
    try {
      await fn()
      return true
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        set(null)
        await refresh().catch(() => setSession(null))
      }
      fail(e.message)
      scrollTo(0, 0)
      return false
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    document.title = tabs[tab] + ' | Quản trị GreenSpace'
    run(refresh)
  }, [tab])
  useEffect(() => {
    if (!session?.admin) return
    function hidePrivateData() {
      set(null)
      setSession(null)
      run(refresh)
    }
    function syncLogout(e) {
      if (e.key === 'gs-logout') hidePrivateData()
    }
    const timer = setTimeout(hidePrivateData, session.idleMs + 1000)
    window.addEventListener('storage', syncLogout)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('storage', syncLogout)
    }
  }, [session])
  function write(path, method, body) {
    return run(async () => {
      await api('admin/' + path, method, body, session.csrf)
      await refresh()
      say('Đã lưu thay đổi.')
    })
  }
  const isAdminOrStaff = session?.admin || session?.role === 'staff'
  const visibleTabs = session?.admin
    ? Object.entries(tabs)
    : Object.entries(tabs).filter(([k]) => ['tong-quan', 'don-hang', 'lien-he', 'thong-ke'].includes(k))
  const Section =
    {
      cay: Products,
      'danh-muc': Categories,
      'don-hang': Orders,
      'lien-he': Inbox,
      'ma-giam-gia': Coupons,
      'nhan-vien': Staff,
      'nhan-tien': Receiving,
    }[tab] || Stats
  return (
    <main className="wrap admin">
      <div className="spread admin-top">
        <Brand />
        <div className="actions">
          <a href="#/" className="store-link">
            <Icon name="bag" size={18} /> Cửa hàng
          </a>
          {isAdminOrStaff && (
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await api('logout', 'POST', {}, session.csrf)
                  try {
                    localStorage.setItem('gs-logout', String(Date.now()))
                  } catch {}
                  set(null)
                  await refresh()
                })
              }
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
      {!session && busy && <p role="status">Đang kiểm tra phiên…</p>}
      {error && <ErrorBox error={error} retry={!session ? () => run(refresh) : undefined} />}
      {session && !isAdminOrStaff && (
        <Login
          session={session}
          busy={busy}
          enter={(body) =>
            run(async () => {
              await api('login', 'POST', body, session.csrf)
              await refresh()
            })
          }
        />
      )}
      {isAdminOrStaff && data && (
        <div className="workspace">
          <nav className="admin-nav" aria-label="Quản trị cửa hàng">
            {visibleTabs.map(([key, name]) => (
              <a
                href={'#/quan-tri/' + key}
                key={key}
                aria-current={tab === key ? 'page' : undefined}
              >
                <Icon name={icons[key]} size={19} />
                {name}
                {key === 'don-hang' && data.orders.some((o) => o.status === statuses[0]) && (
                  <b>{data.orders.filter((o) => o.status === statuses[0]).length}</b>
                )}
                {key === 'lien-he' && data.contacts.some((c) => !c.resolved) && (
                  <b>{data.contacts.filter((c) => !c.resolved).length}</b>
                )}
              </a>
            ))}
          </nav>
          <div className="workspace-body">
            <div className="spread">
              <h1>{tabs[tab]}</h1>
              <button className="textlink" disabled={busy} onClick={() => run(refresh)}>
                <Icon name="reload" size={16} /> Làm mới
              </button>
            </div>
            <div role="status">{busy ? 'Đang tải…' : notice}</div>
            {offline && (
              <p role="status">Chưa kết nối được để kiểm tra đơn mới. Hệ thống sẽ thử lại.</p>
            )}
            {arrival > 0 && (
              <div className="arrival" role="status">
                <strong>Có {arrival} đơn hàng mới</strong>
                <a
                  className="textlink"
                  href="#/quan-tri/don-hang"
                  onClick={() => {
                    notify(0)
                    if (tab === 'don-hang') resetList((n) => n + 1)
                  }}
                >
                  Xem danh sách
                </a>
                <button type="button" aria-label="Đóng thông báo đơn" onClick={() => notify(0)}>
                  ×
                </button>
              </div>
            )}
            <Section
              key={tab === 'don-hang' ? tab + listKey : tab}
              data={data}
              write={write}
              busy={busy}
              tab={tab}
            />
          </div>
        </div>
      )}
    </main>
  )
}
