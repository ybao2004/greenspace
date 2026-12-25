// Chạy bằng npm.cmd test trong thư mục greenspace.
const danhSach = require('../data/products.json')
const maDaGap = new Set()

if (danhSach.length < 10) throw new Error('Cần ít nhất 10 cây mẫu.')

for (const cay of danhSach) {
  if (!Number.isInteger(cay.id) || maDaGap.has(cay.id)) {
    throw new Error('Mã cây bị trùng hoặc không hợp lệ: ' + cay.id)
  }
  maDaGap.add(cay.id)

  if (!Number.isInteger(cay.price) || cay.price <= 0) {
    throw new Error('Kiểm tra lại giá của cây số ' + cay.id)
  }

  for (const truong of ['name', 'unit', 'category', 'origin', 'description', 'position']) {
    if (typeof cay[truong] !== 'string' || cay[truong].trim() === '') {
      throw new Error('Cây số ' + cay.id + ' thiếu ' + truong)
    }
  }
}


const fs = require('node:fs')
for (const cay of danhSach) {
  if (!Number.isInteger(cay.stock) || cay.stock < 0 || typeof cay.visible !== 'boolean') {
    throw Error('Kiểm tra tồn kho và hiển thị của ' + cay.name)
  }
  if (!cay.light || !cay.water || !cay.temperature || !fs.existsSync('public' + cay.image)) {
    throw Error('Kiểm tra ảnh và cách chăm sóc của ' + cay.name)
  }
}
console.log('Dữ liệu hợp lệ: ' + danhSach.length + ' cây.')
