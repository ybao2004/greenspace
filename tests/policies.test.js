const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

test('POL01 · Đủ 7 trang chính sách riêng và được gắn vào điều hướng chính', () => {
  const polPath = path.resolve(__dirname, '../src/policies.jsx')
  const mainPath = path.resolve(__dirname, '../src/main.jsx')
  const polSrc = fs.readFileSync(polPath, 'utf8')
  const mainSrc = fs.readFileSync(mainPath, 'utf8')

  const expectedSlugs = [
    'thong-tin-cua-hang',
    'mua-hang-dat-don',
    'thanh-toan',
    'van-chuyen',
    'doi-tra-hoan-tien',
    'bao-mat-du-lieu',
    'khieu-nai',
  ]
  for (const slug of expectedSlugs) {
    assert.ok(polSrc.includes(`slug: '${slug}'`), `Thiếu trang chính sách: ${slug}`)
  }
  assert.ok(mainSrc.includes("if (page === 'chinh-sach') return <Policies slug={id} />"))
  assert.ok(mainSrc.includes('href="#/chinh-sach"'))
})
