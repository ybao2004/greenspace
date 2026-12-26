const crypto = require('node:crypto')
const argon2 = require('argon2')
const session = require('express-session')
const MongoStore = require('connect-mongo')

const token = () => crypto.randomBytes(32).toString('hex')

function security(app, db, options) {
  const { production, secret, dbName, idleMs = 30 * 60 * 1000 } = options
  const corsOrigin = (options.corsOrigin || '').replace(/\/$/, '')
  const sessions = db.client && MongoStore.create({ client: db.client, dbName })
  if (production) app.set('trust proxy', 1)
  app.use(
    '/api',
    (req, res, next) => {
      res.set('Cache-Control', 'no-store')
      const origin = req.get('Origin')
      if (corsOrigin && origin === corsOrigin) {
        res.set({
          'Access-Control-Allow-Origin': corsOrigin,
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Headers': 'Content-Type, X-GreenSpace, X-CSRF-Token',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          Vary: 'Origin',
        })
        if (req.method === 'OPTIONS') return res.sendStatus(204)
      }
      // Chỉ chấp nhận thao tác ghi từ giao diện cùng nguồn (hoặc CORS_ORIGIN đã cấu hình).
      if (!production && !['localhost', '127.0.0.1'].includes(req.hostname))
        return res.sendStatus(403)
      const allowedOrigin = !origin || origin === req.protocol + '://' + req.get('host') || (corsOrigin && origin === corsOrigin)
      const isWebhook = req.path === '/webhooks/payment'
      if (
        !isWebhook &&
        req.method !== 'GET' &&
        req.method !== 'OPTIONS' &&
        (!req.is('application/json') ||
          req.get('X-GreenSpace') !== '1' ||
          !allowedOrigin)
      )
        return res.status(403).json({ error: 'Nguồn yêu cầu không hợp lệ.' })
      next()
    },
    session({
      name: options.cookieName || 'gs.sid',
      secret: secret || token(),
      store: sessions,
      saveUninitialized: false,
      resave: false,
      rolling: true,
      cookie: {
        httpOnly: true,
        sameSite: corsOrigin && production ? 'none' : 'lax',
        secure: production,
        maxAge: 30 * 60 * 1000,
      },
    }),
  )
  // Chỉ các thao tác quản trị/nhân viên mới gia hạn quyền.
  app.use('/api', (req, res, next) => {
    if (req.session.admin && !(req.session.adminUntil > Date.now())) {
      delete req.session.admin
      delete req.session.adminUntil
      delete req.session.role
      req.session.csrf = token()
    }
    if (req.session.role === 'staff' && !(req.session.staffUntil > Date.now())) {
      delete req.session.role
      delete req.session.staffId
      delete req.session.staffUntil
      req.session.csrf = token()
    }
    next()
  })
  const info = (req) => ({
    admin: !!req.session.admin,
    role: req.session.admin ? 'admin' : req.session.role || null,
    csrf: req.session.csrf,
    idleMs,
  })
  app.get('/api/session', async (req, res) => {
    req.session.csrf ||= token()
    res.json({ ...info(req), setup: !production && !(await db.all('admins')).length })
  })
  app.use(['/api/login', '/api/logout', '/api/admin'], (req, res, next) => {
    if (req.method !== 'GET' && (!req.session.csrf || req.get('X-CSRF-Token') !== req.session.csrf))
      return res.status(403).json({ error: 'Phiên đã hết hạn. Hãy tải lại trang.' })
    next()
  })
  const attempts = new Map()
  app.post('/api/login', async (req, res) => {
    const now = Date.now()
    for (const [key, v] of attempts) if (now >= v.until) attempts.delete(key)
    const limit = attempts.get(req.ip) || { count: 0, until: now + 60000 }
    attempts.set(req.ip, limit)
    if (++limit.count > 6) return res.status(429).json({ error: 'Thử lại sau một phút.' })
    const { username, password, setup } = req.body || {}
    if (typeof username !== 'string' || typeof password !== 'string' || password.length > 128)
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' })
    if (username === 'admin') {
      if (setup && !production) {
        if (password.trim().length < 12)
          return res.status(400).json({ error: 'Mật khẩu cần ít nhất 12 ký tự.' })
        const created = await db.write(async () => {
          if ((await db.all('admins')).length) return false
          await db.put(
            'admins',
            { id: 1, username, hash: await argon2.hash(password, { type: argon2.argon2id }) },
            true,
          )
          return true
        })
        if (!created) return res.status(409).json({ error: 'Đã có tài khoản. Hãy tải lại trang.' })
      }
      const [admin] = await db.all('admins')
      if (!admin || !(await argon2.verify(admin.hash, password)))
        return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' })
      attempts.delete(req.ip)
      return req.session.regenerate((err) => {
        if (err) return res.sendStatus(500)
        req.session.admin = true
        req.session.role = 'admin'
        req.session.adminUntil = Date.now() + idleMs
        req.session.csrf = token()
        res.json(info(req))
      })
    }
    // Đăng nhập tài khoản nhân viên (staff)
    const staff = (await db.all('staff')).find((s) => s.username === username.trim().toLowerCase() && s.active !== false)
    if (!staff || !(await argon2.verify(staff.hash, password)))
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' })
    attempts.delete(req.ip)
    req.session.regenerate((err) => {
      if (err) return res.sendStatus(500)
      req.session.admin = false
      req.session.role = 'staff'
      req.session.staffId = staff.id
      req.session.staffUntil = Date.now() + idleMs
      req.session.csrf = token()
      res.json(info(req))
    })
  })
  app.post('/api/logout', (req, res) =>
    req.session.destroy((err) => {
      if (err) return res.sendStatus(500)
      res.clearCookie(options.cookieName || 'gs.sid').json({ admin: false, role: null })
    }),
  )
  app.use('/api/admin', (req, res, next) => {
    const isAdmin = !!req.session.admin
    const isStaff = req.session.role === 'staff'
    if (!isAdmin && !isStaff) return res.status(401).json({ error: 'Vui lòng đăng nhập quản trị.' })
    if (isStaff && !isAdmin) {
      const staffAllowed =
        (req.method === 'GET' && ['/data', '/kpis', '/order-alerts'].includes(req.path)) ||
        (req.method === 'PATCH' && /^\/orders\/[^/]+$/.test(req.path)) ||
        (req.method === 'POST' && /^\/orders\/[^/]+\/shipment$/.test(req.path)) ||
        (req.method === 'PATCH' && /^\/contacts\/[^/]+$/.test(req.path))
      if (!staffAllowed)
        return res.status(403).json({ error: 'Vai trò nhân viên không có quyền thực hiện thao tác này.' })
      if (req.path !== '/order-alerts') req.session.staffUntil = Date.now() + idleMs
      return next()
    }
    // Kiểm tra đơn mới chạy nền, không được kéo dài quyền quản trị.
    if (req.path !== '/order-alerts') req.session.adminUntil = Date.now() + idleMs
    next()
  })
}
module.exports = security
