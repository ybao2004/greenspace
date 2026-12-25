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
  'gio-hang': 'Giỏ hàng',
  cay: 'Chi tiết cây',
  'quan-tri': 'Quản trị',
  'thanh-cong': 'Xác nhận đơn',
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
function Info({ contact }) {
  return (
    <section className="info">
      <h1>{contact ? 'Liên hệ' : 'Về GreenSpace'}</h1>
      {contact ? (
        <>
          <p>Địa chỉ minh họa · 12 Đường Cây Xanh, Buôn Ma Thuột, Đắk Lắk</p>
          <p>Giờ mở cửa · 8:00 – 18:00 hằng ngày</p>
          <p>Email mẫu · hello@greenspace.example</p>
        </>
      ) : (
        <>
          <p>
            GreenSpace giới thiệu cây cảnh mini cho bàn học, cửa sổ và ban công. Mỗi loại cây có
            hướng dẫn về ánh sáng, nước và nhiệt độ.
          </p>
          <p>Bạn có thể thử chọn cây, thay đổi số lượng và đặt đơn thanh toán khi nhận hàng.</p>
        </>
      )}
      <p>
        Đây là website thực hành. Giá, ảnh và thông tin cửa hàng là dữ liệu mẫu. Không giao hàng
        thực tế.
      </p>
      <a className="primary" href="#/san-pham">
        Xem cây cảnh <Icon name="arrow" />
      </a>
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
    const title = titles[page] || 'GreenSpace'
    document.title = title + ' | GreenSpace'
    document.querySelector('meta[name=description]').content =
      title + ' · GreenSpace, cây cảnh mini để bàn tại Buôn Ma Thuột.'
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
      <footer>
        <div className="wrap spread">
          <Brand />
          <small>Website thực hành · Dữ liệu mẫu</small>
          <a href="#/quan-tri">Quản trị</a>
        </div>
      </footer>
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
