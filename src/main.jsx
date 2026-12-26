import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './fonts.css'
import './style.css'
import { Brand, Icon, api, ErrorBox } from './common'
import { Home, Detail, Catalog, Suggest } from './catalog'
import { Cart } from './cart'
import { TrackOrder, Success, lastCode } from './orders'
import { Contact } from './contact'
import { Account } from './accounts'
import { Policies, POLICIES } from './policies'
import Admin from './admin'

const pages = {
  '': 'Trang chủ',
  'san-pham': 'Cây cảnh',
  'vi-tri': 'Chọn theo vị trí',
  'gioi-thieu': 'Giới thiệu',
  'lien-he': 'Liên hệ',
  'tra-don': 'Tra cứu đơn',
}
const titles = {
  ...pages,
  tim: 'Tìm cây',
  'tra-cuu': 'Tra cứu phản hồi',
  'huong-dan': 'Hướng dẫn đặt hàng',
  'chinh-sach': 'Chính sách cửa hàng',
  'gio-hang': 'Giỏ hàng',
  'tai-khoan': 'Tài khoản',
  cay: 'Chi tiết cây',
  'quan-tri': 'Quản trị',
  'thanh-cong': 'Xác nhận đơn',
}
const descriptions = {
  '': 'Tìm cây cảnh mini cho bàn học, cửa sổ và ban công tại GreenSpace.',
  'san-pham': 'Xem giá cây theo chậu, tìm theo tên và lọc theo danh mục hoặc khoảng giá.',
  'vi-tri': 'Gợi ý cây còn hàng cho bàn học, cạnh cửa sổ hoặc ban công.',
  'gioi-thieu': 'Tìm hiểu cách GreenSpace giới thiệu cây mini và hướng dẫn chăm sóc từng loại.',
  'lien-he': 'Gửi câu hỏi về chọn cây, chăm sóc hoặc đơn hàng cho GreenSpace.',
  'tra-cuu': 'Dùng mã liên hệ riêng để xem trả lời từ GreenSpace.',
  'huong-dan': 'Cách đặt hàng, thanh toán và tra cứu đơn hàng.',
  'chinh-sach': 'Bảy chính sách giao dịch, thanh toán, vận chuyển, đổi trả, bảo mật và khiếu nại.',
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
            <a href="#/chinh-sach">Chính sách cửa hàng</a>
            <a href="#/gio-hang">Giỏ hàng</a>
            <a href="#/tra-don">Tra cứu đơn hàng</a>
            <a href="#/tai-khoan">Tài khoản khách hàng</a>
          </nav>
          <nav className="footer-store" aria-label="Chăm sóc khách hàng">
            <h2>Hỗ trợ</h2>
            <a href="#/lien-he">
              <Icon name="mail" size={17} /> Gửi liên hệ
            </a>
            <a href="#/tra-cuu">
              <Icon name="search" size={17} /> Tra cứu phản hồi
            </a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} GreenSpace</span>
          <a href="#/quan-tri">
            <Icon name="lock" size={15} />
            Quản trị
          </a>
        </div>
      </div>
    </footer>
  )
}

function About() {
  return (
    <section className="story">
      <div>
        <span className="eyebrow">
          <Icon name="leaf" /> Cây cảnh mini
        </span>
        <h1>Về GreenSpace</h1>
        <p>
          GreenSpace bán cây cảnh mini theo chậu. Bạn có thể bắt đầu từ vị trí đặt cây, rồi chọn
          loại phù hợp với ánh sáng và thời gian chăm sóc.
        </p>
        <p>
          Mỗi trang sản phẩm có giá, số chậu còn bán, cách tưới và nhiệt độ phù hợp. Nếu chưa biết
          chọn cây nào, hãy mô tả góc đặt cây khi gửi câu hỏi.
        </p>
        <div className="actions">
          <a className="primary" href="#/vi-tri">
            Chọn cây theo vị trí <Icon name="arrow" />
          </a>
          <a className="textlink" href="#/lien-he">
            Hỏi cửa hàng
          </a>
        </div>
      </div>
      <img src="/images/hero.jpg" alt="Trầu bà, lưỡi hổ và sen đá đặt trên bàn" />
    </section>
  )
}

function Guide() {
  const steps = [
    ['Chọn cây', 'Xem cách chăm sóc và số chậu còn bán, chọn số lượng rồi thêm vào giỏ.'],
    [
      'Kiểm tra giỏ hàng',
      'Đổi số lượng hoặc bỏ cây không cần mua. Kiểm tra tổng tiền trước khi đặt.',
    ],
    [
      'Nhập thông tin nhận hàng',
      'Điền họ tên, số điện thoại và địa chỉ. Kiểm tra tiền cây, phí giao và tổng thanh toán. Chọn trả khi nhận hàng hoặc chuyển khoản nếu cửa hàng đã bật. Nhấn Đặt hàng.',
    ],
    [
      'Lưu mã đơn',
      'Giữ mã đơn GS- để liên hệ. Sao chép và giữ kín mã tra cứu riêng để theo dõi trạng thái tại mục Tra cứu đơn.',
    ],
    [
      'Thanh toán',
      'Với COD, thanh toán khi nhận hàng. Nếu chuyển khoản, chờ xác nhận còn hàng, chuyển đúng số tiền với nội dung là mã đơn. Sau đó gọi cửa hàng hoặc gửi ảnh giao dịch qua Zalo nếu có liên kết.',
    ],
  ]
  return (
    <section className="support">
      <aside>
        <span className="eyebrow">
          <Icon name="bag" /> Mua hàng
        </span>
        <h1>Hướng dẫn đặt hàng</h1>
        <p>Bạn có thể đặt hàng mà không cần tạo tài khoản.</p>
        <div className="actions">
          <a className="primary" href="#/gio-hang">
            Xem giỏ hàng
          </a>
          <a className="textlink" href="#/chinh-sach">
            7 chính sách cửa hàng
          </a>
          <a className="textlink" href="#/lien-he">
            Liên hệ cửa hàng
          </a>
        </div>
      </aside>
      <ol className="panel steps">
        {steps.map(([title, note]) => (
          <li key={title}>
            <h2>{title}</h2>
            <p>{note}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function App() {
  const [hash, route] = useState(location.hash)
  const [page = '', id] = hash.slice(2).split('/')
  const activePage = ['tim', 'cay'].includes(page)
    ? 'san-pham'
    : page === 'tra-cuu'
      ? 'lien-he'
      : page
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
  const [secret, setSecret] = useState(lastCode)
  const [order, setOrder] = useState(() => {
    try {
      const tab = sessionStorage.getItem('gs-order-receipt')
      if (tab && secret) return JSON.parse(tab)
    } catch {}
    return read('gs-receipt', null)
  })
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
    if (page === 'quan-tri') return
    try {
      if (!sessionStorage.getItem('gs-visit-logged')) {
        sessionStorage.setItem('gs-visit-logged', '1')
        api('events', 'POST', { type: 'visit' }).catch(() => {})
      }
      if (page === 'gio-hang') api('events', 'POST', { type: 'start_checkout' }).catch(() => {})
    } catch {}
  }, [page])
  useEffect(() => {
    const plant = page === 'cay' && data?.products.find((p) => p.id === Number(id))
    const policy = page === 'chinh-sach' && id ? POLICIES.find((p) => p.slug === id) : null
    const title = plant?.name || policy?.title || titles[page] || 'GreenSpace'
    document.title = title + ' | GreenSpace'
    document.querySelector('meta[name=description]').content = plant
      ? plant.name + ' · ' + plant.description + ' Xem giá và cách chăm sóc tại GreenSpace.'
      : policy?.summary || descriptions[page] || title + ' · GreenSpace'
  }, [page, id, data])
  useEffect(() => {
    if (
      ['quan-tri', 'tra-don', 'thanh-cong', 'tra-cuu', 'huong-dan', 'chinh-sach', 'gioi-thieu', 'tai-khoan'].includes(page) ||
      (page === 'lien-he' && !Number(id))
    )
      return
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
  function clearCode() {
    setSecret('')
    try {
      sessionStorage.removeItem('gs-order-key')
    } catch {}
  }
  function complete({ id, total, code }) {
    const receipt = { id, total }
    setSecret(code)
    try {
      sessionStorage.setItem('gs-order-receipt', JSON.stringify(receipt))
      sessionStorage.setItem('gs-order-key', code)
    } catch {}
    save('gs-receipt', receipt)
    setOrder(receipt)
    setCart([])
    location.hash = '/thanh-cong'
  }
  if (page === 'quan-tri') return <Admin tab={id || 'tong-quan'} />
  function content() {
    if (page === 'tra-don') return <TrackOrder current={secret} clear={clearCode} />
    if (page === 'thanh-cong')
      return order ? (
        <Success order={order} secret={secret} clear={clearCode} />
      ) : (
        <TrackOrder current={secret} clear={clearCode} />
      )
    if (page === 'gioi-thieu') return <About />
    if (page === 'tai-khoan') return <Account />
    if (page === 'lien-he' && Number(id) && !data && !error)
      return <p role="status">Đang tải cây…</p>
    if (page === 'lien-he' || page === 'tra-cuu')
      return (
        <Contact
          key={hash + (data && Number(id) ? '-ready' : '')}
          lookup={page === 'tra-cuu'}
          plant={data?.products.find((p) => p.id === Number(id))}
          order={
            id === 'don'
              ? /^GS-[A-F0-9]{12}$/.test(hash.split('/')[3])
                ? { id: hash.split('/')[3] }
                : order
              : null
          }
        />
      )
    if (page === 'huong-dan') return <Guide />
    if (page === 'chinh-sach') return <Policies slug={id} />
    if (error) return <ErrorBox error={error} retry={() => location.reload()} />
    if (!data) return <p role="status">Đang tải cây…</p>
    const props = { ...data, add, id }
    switch (page) {
      case '':
        return <Home {...props} />
      case 'vi-tri':
        return (
          <>
            <Suggest {...props} standalone />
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
              aria-current={activePage === path ? 'page' : undefined}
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
