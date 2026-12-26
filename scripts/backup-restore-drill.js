const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex')

async function runDrill() {
  const root = path.resolve(__dirname, '..')
  const storePath = path.join(root, '.local', 'store.json')
  const backupRoot = path.join(root, '.local', 'backups')
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupDir = path.join(backupRoot, 'drill-' + stamp)
  await fs.mkdir(backupDir, { recursive: true })

  // 1. Read source store (create minimal fixture only if missing on clean machine)
  let raw
  let usedFixture = false
  try {
    raw = await fs.readFile(storePath)
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
    const products = JSON.parse(await fs.readFile(path.join(root, 'data', 'products.json'), 'utf8'))
    raw = Buffer.from(JSON.stringify({ categories: [], products, orders: [], contacts: [], admins: [], customers: [] }, null, 2))
    usedFixture = true
  }

  // 2. Write backup + SHA-256 manifest
  const backupFile = path.join(backupDir, 'store.backup.json')
  const manifestFile = path.join(backupDir, 'manifest.json')
  const originalHash = sha256(raw)
  await fs.writeFile(backupFile, raw)
  const parsed = JSON.parse(raw.toString('utf8'))
  const manifest = {
    createdAt: new Date().toISOString(),
    source: usedFixture ? 'data/products.json (fixture)' : '.local/store.json',
    sha256: originalHash,
    bytes: raw.length,
    counts: Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, Array.isArray(v) ? v.length : 1])),
  }
  await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2))

  // 3. Simulate corruption in isolated restore target and recover from backup
  const drillTarget = path.join(backupDir, 'restore-target.json')
  await fs.writeFile(drillTarget, '{CORRUPTED_JSON')
  let corruptionDetected = false
  try {
    JSON.parse(await fs.readFile(drillTarget, 'utf8'))
  } catch {
    corruptionDetected = true
  }

  // 4. Restore and verify SHA-256 + JSON integrity
  const restoredBuf = await fs.readFile(backupFile)
  await fs.writeFile(drillTarget, restoredBuf)
  const restoredHash = sha256(await fs.readFile(drillTarget))
  JSON.parse((await fs.readFile(drillTarget)).toString('utf8'))

  const ok = corruptionDetected && restoredHash === originalHash
  console.log(JSON.stringify({ ok, backupDir, corruptionDetected, sha256Match: restoredHash === originalHash, counts: manifest.counts }, null, 2))
  if (!ok) process.exit(1)
}

runDrill().catch((err) => {
  console.error('Drill failed:', err.message)
  process.exit(1)
})
