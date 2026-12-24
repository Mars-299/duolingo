import { setupProfiles } from './profiles.mjs'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const sessionKey = id => createHash('sha256').update(id).digest('hex')
const derive = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')
const lifetime = 30 * 86400

export function setupAuth(server, filename = '.env.accounts.sqlite') {
  const db = new DatabaseSync(filename)

  db.exec('PRAGMA busy_timeout=5000')

  server.httpServer?.once('close', () => db.close())

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      email TEXT PRIMARY KEY,
      name TEXT,
      salt TEXT,
      hash BLOB,
      google TEXT UNIQUE
    );

    CREATE TABLE IF NOT EXISTS sessions (
      key TEXT PRIMARY KEY,
      userId NOT NULL,
      expires INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT NOT NULL,
      progress TEXT
    );
  `)

  const profiles = setupProfiles(db)

  const findSession = db.prepare(
    'SELECT userId, expires FROM sessions WHERE key=? AND expires>?'
  )

  const removeSession = db.prepare(
    'DELETE FROM sessions WHERE key=?'
  )

  const addSession = db.prepare(
    'INSERT INTO sessions(key,userId,expires) VALUES(?,?,?)'
  )

  const firebase = getAuth(
    initializeApp({ projectId: 'duolingo-cc484' })
  )

  server.middlewares.use('/api/auth', async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')

    function reply(status, body) {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }

    const sid = req.headers.cookie?.match(
      /(?:^|; *)kq=([a-f0-9]+)/
    )?.[1]

    const key = sid && sessionKey(sid)
    const session = key && findSession.get(key, Date.now())

    if (req.method === 'GET' && req.url === '/session') {
      return reply(
        200,
        (session && profiles.profile(session)) || { name: null }
      )
    }

    if (
      req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json' ||
      (
        req.headers.origin &&
        req.headers.origin !== 'http://' + req.headers.host &&
        req.headers.origin !== 'https://' + req.headers.host
      )
    ) {
      return reply(403, {})
    }

    if (req.url === '/logout') {
      if (key) removeSession.run(key)

      res.setHeader(
        'Set-Cookie',
        'kq=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
      )

      return reply(200, {})
    }

    try {
      let body = ''

      req.setEncoding('utf8')

      for await (const chunk of req) {
        body += chunk

        if (body.length > 8192) {
          return reply(413, {})
        }
      }

      const data = JSON.parse(body)

      if (req.url === '/profile' || req.url === '/progress') {
        return profiles.handle(
          req.url,
          key && findSession.get(key, Date.now()),
          data,
          reply
        )
      }

      const email = data.email?.trim().toLowerCase()
      const password = data.password

      let name
      let userId

      if (req.url === '/guest') {
        name =
          (typeof data.name === 'string' &&
            data.name.trim().slice(0, 50)) ||
          'Mehmon'

        userId = 'guest-' + token()

        db.prepare(
          'INSERT INTO guests(id,name,username) VALUES(?,?,?)'
        ).run(
          userId,
          name,
          'mehmon_' + userId.slice(-6)
        )

      } else if (req.url === '/google' || req.url === '/firebase') {
        const profile = await firebase
          .verifyIdToken(data.credential)
          .catch(() => null)

        const provider = profile?.firebase?.sign_in_provider
        const google = provider === 'google.com' && profile.email_verified
        const passwordLogin = req.url === '/firebase' && provider === 'password'
        if (
          !profile?.email || !profile.sub || !(google || passwordLogin)
        ) {
          return reply(401, {
            error: 'Hisobni tasdiqlab bo‘lmadi.'
          })
        }

        const account = db.prepare(
          // The existing google column stores the Firebase UID for both providers.
          'SELECT rowid, name FROM users WHERE google=?'
        ).get(profile.sub)

        name = account?.name
        userId = account?.rowid

        if (!account) {
          name = profile.name || profile.email

          const address = profile.email_verified
            ? profile.email.toLowerCase()
            : 'firebase:' + profile.sub

          const taken = db.prepare(
            'SELECT 1 FROM users WHERE email=?'
          ).get(address)

          const accountEmail = taken
            ? 'google:' + profile.sub
            : address

          const result = db.prepare(
            'INSERT INTO users(email,name,google) VALUES(?,?,?)'
          ).run(accountEmail, name, profile.sub)

          userId = result.lastInsertRowid
        }

      } else {
        if (
          !email ||
          !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
          typeof password !== 'string' ||
          password.length < 8
        ) {
          return reply(400, {
            error: 'Elektron pochta va parolni tekshiring.'
          })
        }

        const registering = req.url === '/register'

        if (!registering && req.url !== '/login') {
          return reply(404, {})
        }

        if (registering) {
          if (!password.trim()) {
            return reply(400, {
              error: 'Parol faqat bo‘sh joylardan iborat bo‘lmasin.'
            })
          }

          name = data.name?.trim()

          if (!name || name.length > 50) {
            return reply(400, {
              error: 'Ismingizni kiriting.'
            })
          }

          const salt = token()
          const hash = await derive(password, salt, 64)

          const result = db.prepare(
            'INSERT OR IGNORE INTO users(email,name,salt,hash) VALUES(?,?,?,?)'
          ).run(email, name, salt, hash)

          if (!result.changes) {
            return reply(409, {
              error: 'Bu elektron pochta allaqachon ro‘yxatdan o‘tgan.'
            })
          }

          userId = result.lastInsertRowid

        } else {
          const user = db.prepare(
            'SELECT rowid, * FROM users WHERE email=?'
          ).get(email)

          const hash = await derive(
            password,
            user?.salt || token(),
            64
          )

          if (!user?.hash || !timingSafeEqual(hash, user.hash)) {
            return reply(401, {
              error: 'Elektron pochta yoki parol noto‘g‘ri.'
            })
          }

          name = user.name
          userId = user.rowid
        }
      }

      const id = token()

      addSession.run(
        sessionKey(id),
        userId,
        Date.now() + lifetime * 1000
      )

      if (key) removeSession.run(key)

      db.prepare(
        'DELETE FROM sessions WHERE expires<=?'
      ).run(Date.now())

      res.setHeader(
        'Set-Cookie',
        'kq=' + id +
        '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' +
        lifetime
      )

      return reply(200, profiles.profile({ userId }))

    } catch (error) {
      if (error.code?.startsWith('ERR_SQLITE')) {
        console.error(
          'Hisoblar bazasi xatosi:',
          error.errcode,
          error.errstr
        )

        return reply(503, {
          error: 'Hisoblar bazasiga ulanib bo‘lmadi.'
        })
      }

      return reply(400, {
        error: 'Kirish amalga oshmadi. Qayta urinib ko‘ring.'
      })
    }
  })
}