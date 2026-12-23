import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const derive = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')

export function setupAuth(server) {
  const db = new DatabaseSync('.env.accounts.sqlite')
  db.exec('CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, name TEXT, salt TEXT, hash BLOB, google TEXT UNIQUE)')
  const sessions = new Map()
  const firebase = getAuth(initializeApp({ projectId: 'duolingo-cc484' }))
  server.middlewares.use('/api/auth', async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function reply(status, body) {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }
    const sid = req.headers.cookie?.match(/(?:^|; *)kq=([a-f0-9]+)/)?.[1]
    const session = sessions.get(sid)
    if (req.method === 'GET' && req.url === '/session')
      return reply(200, {name: session?.expires > Date.now() ? session.name : null})
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json' ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host && req.headers.origin !== 'https://' + req.headers.host))
      return reply(403, {})
    if (req.url === '/logout') {
      sessions.delete(sid)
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
      const email = data.email?.trim().toLowerCase()
      const password = data.password
      let name
      if (req.url === '/google') {
        const profile = await firebase.verifyIdToken(data.credential).catch(() => null)
        if (!profile?.email_verified || !profile.email || profile.firebase.sign_in_provider !== 'google.com')
          return reply(401, {error:'Google hisobini tasdiqlab bo‘lmadi. Qayta urinib ko‘ring.'})
        name = db.prepare('SELECT name FROM users WHERE google=?').get(profile.sub)?.name
        if (!name) {
          name = profile.name || profile.email
          const result = db.prepare('INSERT OR IGNORE INTO users(email,name,google) VALUES(?,?,?)').run(profile.email.toLowerCase(), name, profile.sub)
          if (!result.changes) return reply(409, {error:'Bu elektron pochta bilan parol orqali kiring.'})
        }
      } else {
        if (!email || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 8)
          return reply(400, {error:'Elektron pochta va parolni tekshiring.'})
        if (req.url === '/register') {
          name = data.name?.trim()
          if (!name || name.length > 50) return reply(400, {error:'Ismingizni kiriting.'})
          const salt = token()
          const hash = await derive(password, salt, 64)
          const result = db.prepare('INSERT OR IGNORE INTO users(email,name,salt,hash) VALUES(?,?,?,?)').run(email,name,salt,hash)
          if (!result.changes) return reply(409, {error:'Bu elektron pochta allaqachon ro‘yxatdan o‘tgan.'})
        } else if (req.url === '/login') {
          const user = db.prepare('SELECT * FROM users WHERE email=?').get(email)
          const hash = await derive(password, user?.salt || token(), 64)
          if (!user?.hash || !timingSafeEqual(hash, user.hash))
            return reply(401, {error:'Elektron pochta yoki parol noto‘g‘ri.'})
          name = user.name
        } else return reply(404, {})
      }
      const id = token()
      sessions.delete(sid)
      sessions.set(id, {name, expires:Date.now()+86400000})
      res.setHeader('Set-Cookie', 'kq='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400')
      reply(200, {name})
    } catch {
      reply(400, {error:'Kirish amalga oshmadi. Qayta urinib ko‘ring.'})
    }
  })
}
