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

export { api } from './api.mjs'
const paths = {
  mail: 'M3 5h18v14H3ZM3 6l9 7 9-7',
  list: 'M5 3h14v18H5ZM9 8h6M9 12h6M9 16h4',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  chart: 'M4 20h17M5 16V9M12 16V3M19 16v-5',
  reload: 'M20 9a8.5 8.5 0 1 0 .2 6M20 4v5h-5',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 15v2',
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
        if (e.currentTarget.getAttribute('src') !== '/leaf.svg') e.currentTarget.src = '/leaf.svg'
      }}
    />
  )
}
export function ErrorBox({ error, retry }) {
  return (
    <div role="alert" className="alert alert-danger">
      {error} {retry && <button type="button" onClick={retry}>Thử lại</button>}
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
