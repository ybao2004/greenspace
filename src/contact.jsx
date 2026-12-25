import React, { useState } from 'react'
import { api, Icon, ErrorBox, normal } from './common'

const time = (date) =>
  new Date(date).toLocaleString('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  })

function Status({ item }) {
  return (
    <span className={'state ' + (item.resolved ? 'done' : '')}>
      {item.resolved ? 'Đã xử lý' : 'Chờ xử lý'}
    </span>
  )
}

function Conversation({ item }) {
  return (
    <div className="conversation">
      <div>
        <strong>Nội dung liên hệ</strong>
        <small>{time(item.created)}</small>
        <p>{item.message}</p>
      </div>
      {item.reply && (
        <div className="answer">
          <strong>Phản hồi từ GreenSpace</strong>
          <small>{time(item.replied)}</small>
          <p>{item.reply}</p>
        </div>
      )}
    </div>
  )
}

export function Contact({ lookup, plant, order }) {
  const [error, fail] = useState('')
  const [pending, wait] = useState(false)
  const [code, setCode] = useState(() => {
    try {
      return sessionStorage.getItem('gs-contact') || ''
    } catch {
      return ''
    }
  })
  const [visible, reveal] = useState(false)
  const [receipt, show] = useState(false)
  const [result, setResult] = useState(null)
  const [copyNote, note] = useState('')
  async function submit(e) {
    e.preventDefault()
    if (pending) return
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const invalid = Object.keys(values).find(
      (k) => !values[k].trim() || !form.elements.namedItem(k).validity.valid,
    )
    if (invalid) {
      form.elements.namedItem(invalid).focus()
      return fail(
        {
          name: 'Nhập họ và tên.',
          email: 'Kiểm tra địa chỉ email.',
          message: 'Nhập nội dung cần hỗ trợ.',
          code: 'Nhập mã tra cứu.',
        }[invalid],
      )
    }
    wait(true)
    fail('')
    setResult(null)
    try {
      if (lookup) setResult(await api('contacts/lookup', 'POST', values))
      else {
        const data = await api('contacts', 'POST', values)
        const key = data.code.match(/.{8}/g).join('-')
        setCode(key)
        try {
          sessionStorage.setItem('gs-contact', key)
        } catch {}
        show(true)
        note('')
        window.scrollTo(0, 0)
      }
    } catch (err) {
      fail(err.message)
    } finally {
      wait(false)
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      note('Đã sao chép mã.')
    } catch {
      note('Hãy chọn và sao chép mã bên trên.')
    }
  }
  return (
    <section className="support">
      <aside>
        <span className="eyebrow">
          <Icon name="mail" /> Hỗ trợ khách hàng
        </span>
        <h1>{lookup ? 'Tra cứu phản hồi' : 'Liên hệ GreenSpace'}</h1>
        <p>
          {lookup
            ? 'Dùng mã riêng được cấp sau khi gửi liên hệ. Bạn có thể xem câu trả lời tại đây mà không cần đăng nhập.'
            : 'Bạn cần chọn cây, hỏi cách chăm sóc hay kiểm tra một đơn hàng? Hãy gửi câu hỏi cho cửa hàng.'}
        </p>
        <div className="support-links">
          <a href={lookup ? '#/lien-he' : '#/tra-cuu'}>
            <Icon name={lookup ? 'mail' : 'search'} />
            {lookup ? 'Gửi liên hệ mới' : 'Tra cứu phản hồi'} <Icon name="arrow" size={17} />
          </a>
          <a href="#/huong-dan">
            <Icon name="bag" /> Hướng dẫn đặt hàng <Icon name="arrow" size={17} />
          </a>
          <a href="#/vi-tri">
            <Icon name="leaf" /> Chọn cây theo vị trí <Icon name="arrow" size={17} />
          </a>
        </div>
      </aside>
      {receipt ? (
        <section className="panel" role="status">
          <span className="seal">
            <Icon name="tick" size={28} />
          </span>
          <h2>Đã nhận liên hệ</h2>
          <p>Lưu mã riêng để xem phản hồi. Người có mã có thể đọc nội dung này.</p>
          <strong className="receipt-code">{code}</strong>
          <div className="actions">
            <button className="secondary" onClick={copy}>
              Sao chép mã
            </button>
            <a className="primary" href="#/tra-cuu">
              Tra cứu phản hồi
            </a>
          </div>
          <p className="small">{copyNote}</p>
          <button className="textlink" onClick={() => show(false)}>
            Gửi liên hệ khác
          </button>
        </section>
      ) : (
        <form className="panel" onSubmit={submit} noValidate>
          <fieldset disabled={pending}>
            <h2>{lookup ? 'Nhập mã tra cứu' : 'Gửi liên hệ'}</h2>
            {lookup ? (
              <div className="key-field">
                <div className="spread">
                  <label htmlFor="code">Mã tra cứu</label>
                  <button type="button" onClick={() => reveal(!visible)}>
                    {visible ? 'Ẩn mã' : 'Hiện mã'}
                  </button>
                </div>
                <input
                  name="code"
                  id="code"
                  type={visible ? 'text' : 'password'}
                  className="form-control"
                  required
                  autoComplete="off"
                  maxLength="64"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value)
                    setResult(null)
                    fail('')
                  }}
                />
              </div>
            ) : (
              <>
                <div className="formgrid">
                  <label>
                    Họ và tên
                    <input
                      className="form-control"
                      name="name"
                      required
                      autoComplete="name"
                      maxLength="80"
                    />
                  </label>
                  <label>
                    Email
                    <input
                      className="form-control"
                      name="email"
                      required
                      type="email"
                      autoComplete="email"
                      maxLength="254"
                    />
                  </label>
                </div>
                <label>
                  Nội dung liên hệ
                  <textarea
                    className="form-control"
                    name="message"
                    rows="6"
                    maxLength="2000"
                    required
                    defaultValue={
                      plant
                        ? 'Tôi muốn hỏi về cây ' + plant.name + '. '
                        : order
                          ? 'Tôi muốn hỏi về đơn ' + order.id + '. '
                          : ''
                    }
                    placeholder="Nếu cần hỗ trợ về đơn hàng, hãy ghi kèm mã đơn."
                  />
                </label>
                <p className="small">
                  Sau khi gửi, bạn sẽ nhận mã để xem phản hồi trên website. Không gửi mật khẩu hoặc
                  thông tin thẻ.
                </p>
              </>
            )}
            {error && <ErrorBox error={error} />}
            <button className="primary" disabled={pending}>
              {pending ? 'Đang xử lý…' : lookup ? 'Xem phản hồi' : 'Gửi liên hệ'}
              <Icon name={lookup ? 'search' : 'arrow'} size={18} />
            </button>
          </fieldset>
          {lookup && code && !pending && (
            <button
              className="textlink clear-code"
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem('gs-contact')
                } catch {}
                reveal(false)
                setCode('')
                setResult(null)
                fail('')
              }}
            >
              Xóa mã khỏi tab này
            </button>
          )}
          {result && (
            <div className="lookup-result" role="status">
              <Status item={result} />
              <Conversation item={result} />
              {!result.resolved && (
                <p className="small">
                  Cửa hàng đang tiếp nhận yêu cầu. Bạn có thể tra cứu lại sau.
                </p>
              )}
            </div>
          )}
        </form>
      )}
    </section>
  )
}

export function Inbox({ data, write, busy }) {
  const [q, search] = useState('')
  const [filter, select] = useState('')
  const [id, open] = useState('')
  const [reply, draft] = useState('')
  const item = data.contacts.find((row) => row.id === id)
  const rows = data.contacts.filter(
    (row) =>
      (!filter || (filter === 'done') === Boolean(row.resolved)) &&
      normal([row.name, row.email, row.message, row.id].join(' ')).includes(normal(q)),
  )
  if (item) {
    const update = (body) => write('contacts/' + id, 'PATCH', body)
    return (
      <>
        <button className="textlink" onClick={() => open('')}>
          ← Hộp thư
        </button>
        <section className="panel inbox-item">
          <div className="spread">
            <h2>{item.name}</h2>
            <Status item={item} />
          </div>
          <p>{item.email}</p>
          <small>{item.id}</small>
          <Conversation item={item} />
          {item.resolved ? (
            <div className="spread">
              <small>Đã xử lý lúc {time(item.resolved)}</small>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => update({ resolved: false })}
              >
                Mở lại
              </button>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (reply.trim() && (await update({ reply }))) draft('')
              }}
            >
              <label>
                {item.reply ? 'Cập nhật phản hồi' : 'Trả lời khách hàng'}
                <textarea
                  rows="5"
                  maxLength="2000"
                  required
                  value={reply}
                  className="form-control"
                  onChange={(e) => draft(e.target.value)}
                />
              </label>
              <p className="small">
                Khách xem phản hồi bằng mã tra cứu. Khi gửi, liên hệ sẽ được đánh dấu đã xử lý.
              </p>
              <div className="actions">
                <button className="primary" disabled={busy || !reply.trim()}>
                  Gửi phản hồi
                </button>
                <button
                  className="secondary"
                  type="button"
                  disabled={busy || !!reply.trim()}
                  onClick={() => update({ resolved: true })}
                >
                  Đánh dấu đã xử lý
                </button>
              </div>
            </form>
          )}
        </section>
      </>
    )
  }
  return (
    <>
      <div className="actions inbox-filters">
        <input
          type="search"
          className="form-control"
          placeholder="Tìm tên, email, nội dung hoặc mã liên hệ"
          aria-label="Tìm liên hệ"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          className="form-select fit"
          value={filter}
          aria-label="Trạng thái liên hệ"
          onChange={(e) => select(e.target.value)}
        >
          <option value="">Mọi trạng thái</option>
          <option value="open">Chờ xử lý</option>
          <option value="done">Đã xử lý</option>
        </select>
        <small>{rows.length} liên hệ</small>
      </div>
      {!rows.length && (
        <p className="empty">
          {q || filter ? 'Không có liên hệ phù hợp.' : 'Chưa có liên hệ nào.'}
        </p>
      )}
      {rows.map((row) => (
        <button
          key={row.id}
          className="inbox-row"
          onClick={() => {
            open(row.id)
            draft('')
            scrollTo(0, 0)
          }}
        >
          <span className="sender">
            <strong>{row.name}</strong>
            <small>{row.email}</small>
          </span>
          <span className="excerpt">{row.message}</span>
          <small>{time(row.created)}</small>
          <Status item={row} />
        </button>
      ))}
    </>
  )
}
