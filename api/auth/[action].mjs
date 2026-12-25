import { createHash, randomBytes } from 'node:crypto'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { getFirestore } from 'firebase-admin/firestore'
import { initialProgress, newDay, update } from '../../src/data/progress.js'

const hash = value => createHash('sha256').update(value).digest('hex')
const lifetime = 30 * 86400
const projectId = 'duolingo-cc484'
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'))

async function verifyIdentity(token) {
  const { payload } = await jwtVerify(token, keys, {
    algorithms: ['RS256'], issuer: 'https://securetoken.google.com/' + projectId,
    audience: projectId, requiredClaims: ['sub', 'iat', 'exp', 'auth_time'],
  })
  const now = Date.now() / 1000
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128 ||
      payload.iat > now || typeof payload.auth_time !== 'number' || payload.auth_time > now) return null
  return { ...payload, uid: payload.sub }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const { action } = req.query
  const sid = req.cookies.kq
  const reply = (status, data) => res.status(status).json(data)
  if (action === 'session' && !sid) return reply(200, { name: null })
  if (action !== 'session' && (req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json' ||
      req.headers.origin !== 'https://' + req.headers.host)) return reply(403, {})
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) return reply(503, { error: 'Server bazasi sozlanmagan.' })
  try {
    const app = getApps()[0] || initializeApp({
      credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
      projectId,
    })
    const db = getFirestore(app)
    const sessions = db.collection('duelSessions')
    const users = db.collection('duelUsers')
    async function addRank(result) {
      if (result.user && !result.user.guest && result.state.weeklyXP) {
        const { week, weeklyXP } = result.state
        const ahead = await users.where('rankKey','>',week * 1000000000 + weeklyXP).count().get()
        result.rank = ahead.data().count + 1
      }
    }
    const current = sid && sessions.doc(hash(sid))
    const cookie = (value, age) => res.setHeader('Set-Cookie',
      `kq=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${age}`)
    const data = req.body || {}
    if (action === 'logout') {
      if (current) await current.delete()
      cookie('', 0)
      return reply(200, {})
    }
    if (action === 'firebase' || action === 'guest') {
      const guest = action === 'guest'
      const identity = guest ? null : await verifyIdentity(data.credential).catch(() => null)
      if (!guest && !['password', 'google.com'].includes(identity?.firebase?.sign_in_provider)) return reply(401, {})
      const token = randomBytes(32).toString('hex')
      const userId = guest ? 'guest-' + randomBytes(16).toString('hex') : hash(identity.uid)
      const ref = users.doc(userId)
      const profile = await db.runTransaction(async tx => {
        const existing = (await tx.get(ref)).data()
        const name = guest ? String(data.name || 'Mehmon') : identity.name || identity.email || 'Dasturchi'
        const user = existing?.user || { userId, guest, name: name.slice(0, 50),
          username: 'duolingo_' + userId.slice(-14), registered: new Date().toISOString() }
        const state = existing ? newDay(existing.state) : initialProgress()
        if (!existing) tx.create(ref, { user, state })
        if (current) tx.delete(current)
        tx.create(sessions.doc(hash(token)), { userId, expires: Date.now() + lifetime * 1000 })
        return { user, state }
      })
      cookie(token, lifetime)
      try {
        await addRank(profile)
      } catch (error) {
        console.warn('Login rank unavailable', error.code)
      }
      return reply(200, { ...profile.user, progress: profile })
    }
    const session = current && (await current.get()).data()
    if (!session || session.expires <= Date.now()) return action === 'session' ? reply(200, { name: null }) : reply(401, {})
    const ref = users.doc(session.userId)
    if (action === 'session') return reply(200, (await ref.get()).data().user)
    if (data.userId !== session.userId) return reply(409, {})
    if (!['profile','progress'].includes(action)) return reply(404, {})
    const result = await db.runTransaction(async tx => {
      const record = (await tx.get(ref)).data()
      const user = record.user
      if (action === 'profile') {
        const name = String(data.name || '').trim()
        const username = String(data.username || '').trim().toLowerCase()
        if (!name || name.length > 50 || !/^[a-z0-9_]{3,24}$/.test(username)) return { error: 'Profil ma’lumotlarini tekshiring.' }
        if (username !== user.username) {
          const names = db.collection('duelNames')
          if (username.startsWith('duolingo_') || (await tx.get(names.doc(username))).exists) return { error: 'Bu username band.' }
          if (!user.username.startsWith('duolingo_')) tx.delete(names.doc(user.username))
          tx.create(names.doc(username), { userId: user.userId })
        }
        const edited = { ...user, name, username }
        tx.update(ref, { user: edited })
        return edited
      }
      const state = newDay(record.state)
      if (!data.action) return { state, user }
      const next = update(state, data.id, data.action, data.option)
      tx.update(ref, { state: next, rankKey: user.guest ? null : next.week * 1000000000 + next.weeklyXP })
      return { state: next }
    })
    await addRank(result)
    return reply(result.error ? 400 : 200, result)
  } catch (error) {
    console.error('Auth API', action, error.code)
    return reply(500, { error: 'Server bilan bog‘lanib bo‘lmadi.' })
  }
}
