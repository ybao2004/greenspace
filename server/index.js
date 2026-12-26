const { openStore } = require('./store')
const { createApp } = require('./app')
const path = require('node:path')
const fs = require('node:fs')
if (fs.existsSync('.env')) process.loadEnvFile()
async function start() {
  const { NODE_ENV, MONGODB_URI, MONGODB_DB_NAME, SESSION_SECRET, PORT, CORS_ORIGIN, CLIENT_URL } =
    process.env
  const production = NODE_ENV === 'production'
  if (production && (!MONGODB_URI || !(SESSION_SECRET?.length >= 32)))
    throw Error('Thiếu cấu hình máy chủ')
  const db = await openStore(path.resolve(__dirname, '../.local'), MONGODB_URI, MONGODB_DB_NAME)
  if (production && !(await db.all('admins')).length)
    throw Error('Hãy tạo quản trị viên ở chế độ cục bộ trước')
  const app = createApp(db, {
    production,
    secret: SESSION_SECRET,
    dbName: MONGODB_DB_NAME,
    corsOrigin: CORS_ORIGIN || CLIENT_URL || '',
  })
  const host = production ? '0.0.0.0' : '127.0.0.1'
  const port = Number(PORT || 3180)
  const server = app.listen(port, host)
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? 'Cổng đang được sử dụng.' : 'Không mở được máy chủ.')
    process.exit(1)
  })
  server.on('listening', () => {
    const url = 'http://' + host + ':' + port + '/'
    console.log('GreenSpace ' + url + ' · ' + (db.client ? 'MongoDB' : 'JSON cục bộ'))
    if (!production && process.platform === 'win32' && process.env.GREENSPACE_OPEN === '1') {
      const browser = require('node:child_process').spawn('explorer.exe', [url], { stdio: 'ignore' })
      browser.on('error', () => console.log('Mở trình duyệt tại ' + url))
    }
  })
}
start().catch((err) => {
  const safeMsg = String(err?.message || '').replace(/mongodb(\+srv)?:\/\/\S+/gi, '<URI>')
  console.error('Không thể khởi động:', err?.name || 'Error', safeMsg)
  process.exit(1)
})
