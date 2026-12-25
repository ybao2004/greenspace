import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './fonts.css'
import './style.css'
import { Brand, Icon, api, ErrorBox } from './common'
import { Home, Detail, Catalog, Suggest } from './catalog'
import { Cart, Success } from './cart'
import Admin from './admin'

const pages = {
  '': 'Trang chủ',
  'san-pham': 'Cây cảnh',
  'vi-tri': 'Chọn theo vị trí',
  'gioi-thieu': 'Giới thiệu',
  'lien-he': 'Liên hệ',
}
const titles = {
  ...pages,
  tim: 'Tìm cây',
  'huong-dan': 'Hướng dẫn đặt hàng',
  'gio-hang': 'Giỏ hàng',
  cay: 'Chi tiết cây',
  'quan-tri': 'Quản trị',
  'thanh-cong': 'Xác nhận đơn',
}
const descriptions = {
  '': 'Tìm cây cảnh mini cho bàn học, cửa sổ và ban công tại GreenSpace.',
  'san-pham': 'Xem giá cây theo chậu, tìm theo tên và lọc theo danh mục hoặc khoảng giá.',
  'vi-tri': 'Gợi ý cây còn hàng cho bàn học, cạnh cửa sổ hoặc ban công.',
  'gioi-thieu': 'Tìm hiểu cách GreenSpace giới thiệu cây mini và hướng dẫn chăm sóc từng loại.',
  'lien-he': 'Xem địa chỉ và giờ mở cửa của GreenSpace tại Buôn Ma Thuột, Đắk Lắk.',
  'huong-dan': 'Các bước chọn cây, kiểm tra giỏ hàng và đặt hàng thanh toán khi nhận.',
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}
const shop = {
  city: 'Buôn Ma Thuột, Đắk Lắk',
  hours: '8:00 – 18:00 hằng ngày',
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-intro">
            <Brand />
            <p>Cây cảnh mini cho bàn học, góc làm việc và ban công.</p>
          </div>
          <nav aria-label="Khám phá GreenSpace">
            <h2>Khám phá</h2>
            <a href="#/san-pham">Tất cả cây cảnh</a>
            <a href="#/vi-tri">Chọn theo vị trí</a>
            <a href="#/gioi-thieu">Về GreenSpace</a>
          </nav>
          <nav aria-label="Hỗ trợ mua hàng">
            <h2>Mua hàng</h2>
            <a href="#/huong-dan">Hướng dẫn đặt hàng</a>
            <a href="#/gio-hang">Giỏ hàng</a>
            <a href="#/lien-he">Liên hệ</a>
          </nav>
          <div className="footer-store">
            <h2>Cửa hàng</h2>
            <address>
              <span><Icon name="pin" size={17} />{shop.city}</span>
              <span><Icon name="clock" size={17} />{shop.hours}</span>
            </address>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} GreenSpace</span>
          <a href="#/quan-tri"><Icon name="lock" size={15} />Quản trị</a>
        </div>
      </div>
    </footer>
  )
}

function Info({ contact }) {
  return (
    <section className="info">
      <h1>{contact ? 'Liên hệ' : 'Về GreenSpace'}</h1>
      {contact ? (
        <>
          <address>
            <p>12 Đường Cây Xanh, {shop.city}</p>
            <p>Giờ mở cửa · {shop.hours}</p>
            <p>Email · hello@greenspace.example</p>
          </address>
          <p className="small">Địa chỉ và email chỉ dùng để minh họa.</p>
        </>
      ) : (
        <>
          <p>
            GreenSpace giới thiệu cây cảnh mini cho bàn học, cửa sổ và ban công.
            Bạn có thể chọn theo vị trí đặt chậu, loại cây hoặc khoảng giá.
          </p>
          <p>
            Mỗi cây có hướng dẫn về ánh sáng, cách tưới và nhiệt độ.
            Hãy xem các thông tin này trước khi chọn cây cho góc của bạn.
          </p>
        </>
      )}
      <a className="primary" href="#/san-pham">
        Xem cây cảnh <Icon name="arrow" />
      </a>
    </section>
  )
}

function Guide() {
  return (
    <section className="info">
      <h1>Hướng dẫn đặt hàng</h1>
      <ol>
        <li>Chọn cây, xem hướng dẫn chăm sóc và thêm số chậu muốn mua vào giỏ.</li>
        <li>Mở giỏ hàng để kiểm tra số lượng, đơn giá và tổng tiền.</li>
        <li>Nhập họ tên, số điện thoại và địa chỉ nhận hàng, sau đó chọn Đặt hàng.</li>
        <li>Lưu mã đơn để đối chiếu. Hình thức thanh toán là trả tiền khi nhận hàng (COD).</li>
      </ol>
      <p className="small">Đơn trên bản thử không phát sinh giao hàng hay thu tiền. Vui lòng dùng thông tin giả.</p>
      <a className="primary" href="#/gio-hang">Xem giỏ hàng <Icon name="bag" /></a>
    </section>
  )
}

function App() {
  const [hash, route] = useState(location.hash)
  const [page = '', id] = hash.slice(2).split('/')
  const [menu, toggle] = useState(false)
  const menuButton = useRef(null)
  const nav = useRef(null)
  const main = useRef(null)
  useEffect(() => {
    if (menu) nav.current?.querySelector('a')?.focus()
  }, [menu])
  const [data, setData] = useState(null)
  const [error, fail] = useState('')
  const [toast, say] = useState(null)
  const [cart, setCart] = useState(() => {
    const rows = read('gs-cart', [])
    if (!Array.isArray(rows)) return []
    return rows.filter(
      (row, index) =>
        Number.isSafeInteger(row?.id) &&
        Number.isSafeInteger(row.qty) &&
        row.qty > 0 &&
        rows.findIndex((item) => item?.id === row.id) === index,
    )
  })
  const [order, setOrder] = useState(() => read('gs-receipt', null))
  const count = cart.reduce((n, item) => n + item.qty, 0)
  useEffect(() => {
    function navigate() {
      route(location.hash)
      toggle(false)
      say(null)
      window.scrollTo(0, 0)
      requestAnimationFrame(() => {
        if (location.hash !== '#/tim') main.current?.focus({ preventScroll: true })
      })
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    const plant = page === 'cay' && data?.products.find((p) => p.id === Number(id))
    const title = plant?.name || titles[page] || 'GreenSpace'
    document.title = title + ' | GreenSpace'
    document.querySelector('meta[name=description]').content = plant
      ? plant.name + ' · ' + plant.description + ' Xem giá và cách chăm sóc tại GreenSpace.'
      : descriptions[page] || title + ' · GreenSpace'
  }, [page, id, data])
  useEffect(() => {
    if (page === 'quan-tri') return
    let current = true
    fail('')
    Promise.all([api('products'), api('categories')])
      .then(([products, categories]) => {
        if (current) setData({ products, categories })
      })
      .catch((e) => {
        if (current) fail(e.message)
      })
    return () => {
      current = false
    }
  }, [hash])
  useEffect(() => {
    save('gs-cart', cart)
  }, [cart])
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => say(null), 3600)
      return () => clearTimeout(t)
    }
  }, [toast])
  function change(id, qty) {
    setCart((old) =>
      [...old.filter((i) => i.id !== id), ...(qty ? [{ id, qty }] : [])].sort(
        (a, b) => a.id - b.id,
      ),
    )
  }
  function add(p, n = 1) {
    const qty = n + (cart.find((i) => i.id === p.id)?.qty || 0)
    if (qty > p.stock) return say({ text: 'Chỉ còn ' + p.stock + ' chậu ' + p.name + '.' })
    change(p.id, qty)
    say({ text: 'Đã thêm ' + p.name })
  }
  function complete(receipt) {
    save('gs-receipt', receipt)
    setOrder(receipt)
    setCart([])
    location.hash = '/thanh-cong'
  }
  if (page === 'quan-tri') return <Admin tab={id || 'tong-quan'} />
  function content() {
    if (page === 'thanh-cong' && order) return <Success order={order} />
    if (['gioi-thieu', 'lien-he'].includes(page)) return <Info contact={page === 'lien-he'} />
    if (page === 'huong-dan') return <Guide />
    if (error) return <ErrorBox error={error} retry={() => location.reload()} />
    if (!data) return <p role="status">Đang tải cây…</p>
    const props = { ...data, add, id }
    switch (page) {
      case '':
        return <Home {...props} />
      case 'vi-tri':
        return (
          <>
            <h1>Gợi ý cho bạn</h1>
            <Suggest {...props} />
          </>
        )
      case 'san-pham':
      case 'tim':
        return <Catalog {...props} key={hash} focus={page === 'tim'} />
      case 'cay':
        return <Detail {...props} key={id} />
      case 'gio-hang':
        return (
          <Cart
            {...props}
            refresh={async () => {
              const products = await api('products')
              setData((old) => ({ ...old, products }))
            }}
            cart={cart}
            change={change}
            complete={complete}
          />
        )
      default:
        return <a href="#/">Không tìm thấy trang. Quay lại trang chủ</a>
    }
  }
  return (
    <>
      <header
        className="wrap top"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && menu) {
            toggle(false)
            menuButton.current?.focus()
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
        }}
      >
        <Brand />
        <nav id="site-nav" ref={nav} className={menu ? 'opened' : ''} aria-label="Điều hướng chính">
          {Object.entries(pages).map(([path, title]) => (
            <a
              key={path}
              href={'#/' + path}
              aria-current={(['tim', 'cay'].includes(page) ? 'san-pham' : page) === path ? 'page' : undefined}
              onClick={() => toggle(false)}
            >
              {title}
            </a>
          ))}
        </nav>
        <div className="tools">
          <a href="#/tim" aria-label="Tìm kiếm">
            <Icon name="search" size={23} />
          </a>
          <a href="#/gio-hang" className="basket" aria-label={'Giỏ hàng, ' + count + ' chậu'}>
            <Icon name="bag" />
            <span>Giỏ hàng</span>
            <b>{count}</b>
          </a>
          <button
            className="mobile"
            ref={menuButton}
            aria-controls="site-nav"
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            <Icon name={menu ? 'close' : 'menu'} />
          </button>
        </div>
      </header>
      <main tabIndex={-1} ref={main} className={'wrap ' + (page ? 'inner' : '')}>
        {content()}
      </main>
      <Footer />
      {toast && (
        <div className="notice" role="status">
          {toast.text} <a href="#/gio-hang">Xem giỏ</a>
          <button aria-label="Đóng" onClick={() => say(null)}>
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
