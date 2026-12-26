import React, { useState, useEffect } from 'react'
import { Icon, Photo, money, normal, places, api, ErrorBox } from './common'

export function Grid({ rows, add, Heading = 'h3' }) {
  if (!rows.length) return <p className="empty">Không có cây phù hợp.</p>
  return (
    <div className="plants">
      {rows.map((p) => (
        <article key={p.id} className="plant">
          <a
            href={'#/cay/' + p.id}
            aria-label={
              p.name + ' · ' + money(p.price) + ' / chậu' + (p.stock ? '' : ' · Hết hàng')
            }
          >
            <div className="photo">
              <Photo p={p} />
              {!p.stock && <span>Hết hàng</span>}
            </div>
            <Heading className="plant-title">{p.name}</Heading>
            <small className="place-hint">{p.position}</small>
            <span>
              <strong>{money(p.price)}</strong>
              <small> / chậu</small>
            </span>
          </a>
          <button
            disabled={!p.stock}
            aria-label={'Thêm ' + p.name + ' vào giỏ'}
            title="Thêm vào giỏ"
            onClick={() => add(p)}
          >
            <Icon name="plus" />
          </button>
        </article>
      ))}
    </div>
  )
}
export function Home({ products, categories, add }) {
  const [cat, setCat] = useState(0)
  const rows = products.filter((p) => !cat || cat === p.categoryId)
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">
            <Icon name="leaf" size={18} /> Cây cho góc nhỏ
          </span>
          <h1>
            Cây cảnh mini
            <br />
            <em>để bàn</em>
          </h1>
          <p>Tìm cây cho bàn học, cạnh cửa sổ hoặc ban công.</p>
          <a className="primary" href="#/san-pham">
            Xem tất cả cây <Icon name="arrow" size={19} />
          </a>
        </div>
      </section>
      <section className="featured">
        <div className="sectionTitle">
          <h2>Cây nổi bật</h2>
          <div className="chips">
            {[{ id: 0, name: 'Tất cả' }, ...categories].map((c) => (
              <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <Grid rows={rows.slice(0, 4)} add={add} />
        <div className="center">
          <a className="textlink" href={'#/san-pham/' + (cat || '')}>
            Xem tất cả ({rows.length}) <Icon name="arrow" size={18} />
          </a>
        </div>
      </section>
      <Suggest products={products} add={add} />
    </>
  )
}
export function Suggest({ products, add, standalone }) {
  const [place, setPlace] = useState('')
  const rows = products.filter((p) => p.position === place && p.stock)
  return (
    <section className={standalone ? 'locations' : ''}>
      <div className="suggest">
        <div>
          {standalone ? <h1>Chọn cây theo vị trí</h1> : <h2>Chọn cây theo vị trí</h2>}
          <label htmlFor="place">Bạn muốn đặt cây ở đâu?</label>
        </div>
        <select
          id="place"
          className="form-select"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        >
          <option value="">Chọn vị trí</option>
          {places.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {standalone && !place && (
        <div className="locations-list">
          {places.map((v) => {
            const options = products.filter((p) => p.position === v && p.stock)
            return (
              <button key={v} disabled={!options.length} onClick={() => setPlace(v)}>
                {options.length > 0 && <Photo p={options[0]} />}
                <span className="spread">
                  <strong>{v}</strong>
                  <Icon name="arrow" />
                </span>
                <small>
                  {options.length ? options.length + ' loại cây còn hàng' : 'Tạm hết hàng'}
                </small>
              </button>
            )
          })}
        </div>
      )}
      {place && (
        <div aria-live="polite">
          {rows.length > 0 && (
            <p className="leadline">
              {rows.length} lựa chọn cho {place.toLowerCase()}. Gợi ý đầu tiên là {rows[0].name}.
            </p>
          )}
          <Grid rows={rows} add={add} />
        </div>
      )}
    </section>
  )
}
export function Catalog({ products, categories, add, id, focus }) {
  const [q, query] = useState('')
  const [cat, category] = useState(id || '')
  const [low, min] = useState('')
  const [high, max] = useState('')
  const [order, sort] = useState('')
  const priceError = [low, high].some((v) => v && (!Number.isSafeInteger(+v) || +v < 0))
    ? 'Giá phải là số nguyên từ 0 đồng.'
    : low && high && +low > +high
      ? 'Giá từ phải nhỏ hơn hoặc bằng giá đến.'
      : ''
  const rows = priceError
    ? []
    : products.filter(
        (p) =>
          normal(p.name).includes(normal(q)) &&
          (!cat || p.categoryId === +cat) &&
          p.price >= Number(low) &&
          (!high || p.price <= Number(high)),
      )
  if (order)
    rows.sort((a, b) =>
      order === 'name'
        ? a.name.localeCompare(b.name, 'vi')
        : order === 'low'
          ? a.price - b.price
          : b.price - a.price,
    )
  function reset() {
    query('')
    category('')
    min('')
    max('')
    sort('')
  }
  return (
    <>
      <div className="catalog-title">
        <h1>Tất cả cây cảnh</h1>
        {!priceError && <span role="status">{rows.length} loại cây</span>}
      </div>
      <div className="filters" role="search" aria-label="Lọc cây cảnh">
        <label className="search-field">
          Tìm cây
          <span>
            <Icon name="search" size={18} />
            <input
              className="form-control"
              type="search"
              autoFocus={focus}
              placeholder="Nhập tên cây"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
          </span>
        </label>
        <label className="category-field">
          Danh mục
          <select
            className="form-select"
            aria-label="Danh mục"
            value={cat}
            onChange={(e) => category(e.target.value)}
          >
            <option value="">Tất cả</option>
            {categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Giá từ (đ)
          <input
            className="form-control"
            type="number"
            min="0"
            aria-label="Giá từ"
            aria-invalid={!!priceError}
            aria-describedby={priceError ? 'price-error' : undefined}
            placeholder="0"
            value={low}
            onChange={(e) => min(e.target.value)}
          />
        </label>
        <label>
          Giá đến (đ)
          <input
            className="form-control"
            type="number"
            min="0"
            aria-label="Giá đến"
            aria-invalid={!!priceError}
            aria-describedby={priceError ? 'price-error' : undefined}
            placeholder="Tối đa"
            value={high}
            onChange={(e) => max(e.target.value)}
          />
        </label>
        <label>
          Sắp xếp
          <select
            className="form-select"
            aria-label="Sắp xếp"
            value={order}
            onChange={(e) => sort(e.target.value)}
          >
            <option value="">Mặc định</option>
            <option value="low">Giá tăng dần</option>
            <option value="high">Giá giảm dần</option>
            <option value="name">Tên A–Z</option>
          </select>
        </label>
        <button
          className="reset-filters"
          disabled={!(q || cat || low || high || order)}
          onClick={reset}
        >
          Xóa bộ lọc
        </button>
      </div>
      {priceError && (
        <p role="alert" id="price-error" className="danger">
          {priceError}
        </p>
      )}
      {!priceError &&
        (rows.length ? (
          <Grid rows={rows} add={add} Heading="h2" />
        ) : (
          <section className="empty">
            <Icon name="search" size={32} />
            <h2>Không có cây phù hợp</h2>
            <p>Thử tên khác hoặc điều chỉnh khoảng giá.</p>
            <button className="primary" onClick={reset}>
              Xem tất cả cây
            </button>
          </section>
        ))}
    </>
  )
}
export function Quantity({ qty, change, max, name, disabled }) {
  return (
    <div className="quantity">
      <button
        aria-label={'Giảm ' + name}
        disabled={disabled || qty <= 1}
        onClick={() => change(qty - 1)}
      >
        −
      </button>
      <span>{qty}</span>
      <button
        aria-label={'Tăng ' + name}
        disabled={disabled || qty >= max}
        onClick={() => change(qty + 1)}
      >
        +
      </button>
    </div>
  )
}
export function Detail({ id, products, add, categories }) {
  const [p, set] = useState(null)
  const [error, fail] = useState('')
  const [qty, change] = useState(1)
  useEffect(() => {
    api('products/' + encodeURIComponent(id))
      .then(set)
      .catch((e) => fail(e.message))
  }, [id])
  if (error)
    return (
      <>
        <ErrorBox error={error} retry={() => location.reload()} />
        <a className="textlink" href="#/san-pham">
          ← Danh sách cây
        </a>
      </>
    )
  if (!p) return <p>Đang tải cây…</p>
  const related = products.filter((i) => i.id !== p.id && i.categoryId === p.categoryId)
  return (
    <>
      <a className="textlink" href="#/san-pham">
        ← Danh sách cây
      </a>
      <section className="detail">
        <Photo p={p} />
        <div>
          <small>
            {categories.find((c) => c.id === p.categoryId)?.name} · {p.origin}
          </small>
          <h1>{p.name}</h1>
          <p className="detail-price">{money(p.price)} / chậu</p>
          <p>{p.description}</p>
          <dl className="plant-specs">
            <div>
              <dt>Chiều cao cả chậu</dt>
              <dd>{p.heightCm ? p.heightCm.toLocaleString('vi-VN') + ' cm' : 'Hỏi cửa hàng'}</dd>
            </div>
            <div>
              <dt>Đường kính miệng chậu</dt>
              <dd>
                {p.potDiameterCm ? p.potDiameterCm.toLocaleString('vi-VN') + ' cm' : 'Hỏi cửa hàng'}
              </dd>
            </div>
            <div>
              <dt>Chất liệu chậu</dt>
              <dd>{p.potMaterial || 'Hỏi cửa hàng'}</dd>
            </div>
          </dl>
          <div className="actions availability">
            <span>
              <Icon name="pin" size={18} /> {p.position}
            </span>
            <span className={p.stock ? 'state done' : 'state'}>
              {p.stock ? 'Còn ' + p.stock + ' chậu' : 'Hết hàng'}
            </span>
          </div>
          {p.stock > 0 && (
            <div className="actions">
              <Quantity qty={qty} change={change} max={p.stock} name={p.name} />
              <button className="primary" onClick={() => add(p, qty)}>
                Thêm vào giỏ <Icon name="bag" />
              </button>
            </div>
          )}
          <a className="textlink ask" href={'#/lien-he/' + p.id}>
            <Icon name="mail" size={18} /> Hỏi về cây này
          </a>
          <hr />
          <h2>Cách chăm sóc</h2>
          {[
            ['sun', p.light],
            ['water', p.water],
            ['temp', p.temperature],
          ].map(([k, v]) => (
            <p className="care" key={k}>
              <Icon name={k} />
              {v}
            </p>
          ))}
        </div>
      </section>
      {related.length > 0 && (
        <>
          <h2>Cây cùng danh mục</h2>
          <Grid rows={related.slice(0, 4)} add={add} />
        </>
      )}
    </>
  )
}
