import React from 'react'

export const money = (n) => n.toLocaleString('vi-VN') + ' đ'
export const places = ['Bàn học', 'Cạnh cửa sổ', 'Ban công']
export const statuses = ['Chờ xác nhận', 'Đã xác nhận', 'Đang giao hàng', 'Đã giao hàng', 'Đã hủy']
export const normal = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .trim()

export async function api(url, method = 'GET', body, csrf = '') {
  const res = await fetch('/api/' + url, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-GreenSpace': '1', 'X-CSRF-Token': csrf },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw Error('Không kết nối được với máy chủ. Hãy thử lại.')
  })
  const data = await res.json().catch(() => ({ error: 'Máy chủ chưa sẵn sàng.' }))
  if (!res.ok) throw Object.assign(Error(data.error), { status: res.status })
  return data
}
const paths = {
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  bag: 'M4 8h16l1 13H3L4 8ZM8 10V6a4 4 0 0 1 8 0v4',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  plus: 'M5 12h14M12 5v14',
  close: 'M6 6l12 12M18 6 6 18',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  water: 'M12 2C8 8 5 11 5 15a7 7 0 1 0 14 0c0-4-3-7-7-13Z',
  temp: 'M9 14V5a3 3 0 1 1 6 0v9a5 5 0 1 1-6 0ZM12 17V9',
  tick: 'M4 13l5 5L20 6',
  leaf: 'M4 20l11-11M6 18C-1 4 16 6 21 2c-1 6 0 21-15 16Z',
}
export function Icon({ name, size = 21 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.75"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Photo({ p }) {
  return (
    <img
      src={p.image}
      alt={p.name}
      onError={(e) => {
        e.currentTarget.src = '/leaf.svg'
      }}
    />
  )
}
export function ErrorBox({ error, retry }) {
  return (
    <div role="alert" className="alert alert-danger">
      {error} {retry && <button onClick={retry}>Thử lại</button>}
    </div>
  )
}
export function Brand() {
  return (
    <a className="brand" href="#/">
      <img src="/leaf.svg" width="35" height="35" alt="" />
      GreenSpace
    </a>
  )
}
