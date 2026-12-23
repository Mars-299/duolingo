import { existsSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const sessionKey = id => createHash('sha256').update(id).digest('hex')
const derive = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')

const databasePath = '.env.accounts.sqlite'

function openAccounts() {
  const db = new DatabaseSync(databasePath)
  db.exec('PRAGMA busy_timeout=3000')
  db.exec('CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, name TEXT, salt TEXT, hash BLOB, google TEXT UNIQUE)')
  db.exec('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, email TEXT REFERENCES users(email), expires INTEGER)')
  return db
}

export function setupAuth(server) {
  let database = openAccounts()
  server.httpServer?.once('close', () => database.close())
  const firebase = getAuth(initializeApp({ projectId: 'duolingo-cc484' }))
  server.middlewares.use('/api/auth', async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function reply(status, body) {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }
    if (!existsSync(databasePath)) {
      database.close()
      database = openAccounts()
    }
    const db = database
    const removeSession = db.prepare('DELETE FROM sessions WHERE id=?')
    const sid = req.headers.cookie?.match(/(?:^|; *)kq=([a-f0-9]+)/)?.[1]
    const key = sid && sessionKey(sid)
    if (req.method === 'GET' && req.url === '/session') {
      const user = key && db.prepare('SELECT name FROM sessions JOIN users USING(email) WHERE id=? AND expires>?').get(key, Date.now())
      return reply(200, {name: user?.name ?? null})
    }
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json' ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host && req.headers.origin !== 'https://' + req.headers.host))
      return reply(403, {})
    if (req.url === '/logout') {
      if (key) removeSession.run(key)
      res.setHeader('Set-Cookie', 'kq=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0')
      return reply(200, {})
    }
    try {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 8192) return reply(413, {})
      }
      const data = JSON.parse(body)
      let email = data.email?.trim().toLowerCase()
      const password = data.password
      let name
      if (req.url === '/google') {
        const profile = await firebase.verifyIdToken(data.credential).catch(() => null)
        if (!profile?.email_verified || !profile.email || profile.firebase.sign_in_provider !== 'google.com')
          return reply(401, {error:'Google hisobini tasdiqlab bo‘lmadi. Qayta urinib ko‘ring.'})
        let user = db.prepare('SELECT email,name FROM users WHERE google=?').get(profile.sub)
        if (!user) {
          email = profile.email.toLowerCase()
          user = db.prepare('SELECT * FROM users WHERE email=?').get(email)
          if (!user) {
            user = {email, name: profile.name || email}
            db.prepare('INSERT INTO users(email,name,google) VALUES(?,?,?)').run(email, user.name, profile.sub)
          } else {
            if (user.google || !user.hash) return reply(409, {error:'Bu profil boshqa Google hisobiga bog‘langan.'})
            if (!password) return reply(409, {linkRequired:true, email})
            const hash = await derive(password, user.salt, 64)
            if (!timingSafeEqual(hash, user.hash)) return reply(401, {error:'Saytdagi hisob paroli noto‘g‘ri.'})
            const link = db.prepare('UPDATE users SET google=? WHERE email=? AND google IS NULL AND hash=?')
            if (!link.run(profile.sub, email, user.hash).changes) return reply(409, {error:'Qayta urinib ko‘ring.'})
          }
        }
        email = user.email
        name = user.name
      } else {
        if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || typeof password !== 'string' || password.length < 8)
          return reply(400, {error:'Elektron pochta va parolni tekshiring.'})
        const registering = req.url === '/register'
        if (!registering && req.url !== '/login') return reply(404, {})
        if (registering) {
          if (!password.trim()) return reply(400, {error:'Parol faqat bo‘sh joylardan iborat bo‘lmasin.'})
          name = data.name?.trim()
          if (!name || name.length > 50) return reply(400, {error:'Ismingizni kiriting.'})
        }
        const user = db.prepare('SELECT * FROM users WHERE email=?').get(email)
        if (registering && !user) {
          const salt = token()
          const hash = await derive(password, salt, 64)
          db.prepare('INSERT INTO users(email,name,salt,hash) VALUES(?,?,?,?)').run(email,name,salt,hash)
        } else {
          const hash = await derive(password, user?.salt || token(), 64)
          if (!user?.hash || !timingSafeEqual(hash, user.hash))
            return reply(401, {error:'Elektron pochta yoki parol noto‘g‘ri.'})
          name = user.name
        }
      }
      const id = token()
      if (key) removeSession.run(key)
      const lifetime = 30 * 86400
      db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now())
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sessionKey(id), email, Date.now()+lifetime*1000)
      res.setHeader('Set-Cookie', 'kq='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+lifetime)
      reply(200, {name})
    } catch (error) {
      console.error('Account request failed', req.url, error.code, error.errcode)
      if (error.code?.startsWith('ERR_SQLITE')) {
        return reply(503, {error:'Hisoblar bazasiga yozib bo‘lmadi. Qayta urinib ko‘ring.'})
      }
      reply(400, {error:'Server so‘rovni bajara olmadi. Google orqali kirib ko‘ring.'})
    }
  })
}
