import { initialProgress, newDay, update } from './src/data/progress.js'

export function setupProfiles(db) {
  const columns = db.prepare('PRAGMA table_info(users)').all()
  for (const column of ['username', 'registered', 'progress']) {
    if (!columns.some(item => item.name === column)) db.exec('ALTER TABLE users ADD COLUMN ' + column + ' TEXT')
  }
  db.exec(`
    UPDATE users SET username='kodquest_' || rowid WHERE username IS NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS profile_username ON users(username COLLATE NOCASE);
    CREATE TRIGGER IF NOT EXISTS new_profile AFTER INSERT ON users
    BEGIN
      UPDATE users SET username='kodquest_' || NEW.rowid, registered=CURRENT_TIMESTAMP WHERE rowid=NEW.rowid;
    END;
  `)

  function profile(session) {
    const userId = session.userId
    if (typeof userId === 'string') {
      const guest = db.prepare('SELECT name, username FROM guests WHERE id=?').get(userId)
      return guest ? { userId, ...guest, guest: true } : null
    }
    const user = db.prepare('SELECT name, username, registered FROM users WHERE rowid=?').get(userId)
    return user ? { userId, ...user } : null
  }

  function handle(path, session, data, reply) {
    const user = session?.expires > Date.now() && profile(session)
    if (!user) return reply(401, { error: 'Qayta kiring.' })
    const { userId, guest } = user
    if (userId !== data.userId) return reply(409, { error: 'Hisob almashdi. Sahifani yangilang.' })

    if (path === '/profile') {
      const name = typeof data.name === 'string' && data.name.trim()
      const username = typeof data.username === 'string' && data.username.trim().toLowerCase()
      if (!name || name.length > 50) return reply(400, { error: 'Ism 1–50 belgidan iborat bo‘lsin.' })
      if (!username || !/^[a-z0-9_]{3,24}$/.test(username))
        return reply(400, { error: 'Username uchun 3–24 ta lotin harfi, raqam yoki pastki chiziq ishlating.' })
      if (username !== user.username && (/^kodquest_\d+$/.test(username) ||
        db.prepare('SELECT 1 FROM users WHERE username=? COLLATE NOCASE').get(username)))
        return reply(409, { error: 'Bu username band. Boshqasini tanlang.' })
      if (guest) db.prepare('UPDATE guests SET name=?, username=? WHERE id=?').run(name, username, userId)
      else db.prepare('UPDATE users SET name=?, username=? WHERE rowid=?').run(name, username, userId)
      return reply(200, profile(session))
    }

    const table = guest ? 'guests' : 'users'
    const column = guest ? 'id' : 'rowid'
    let state
    db.exec('BEGIN IMMEDIATE')
    try {
      const saved = db.prepare(`SELECT progress FROM ${table} WHERE ${column}=?`).get(userId).progress
      state = saved ? newDay(JSON.parse(saved)) : initialProgress()
      // A read before migration must not freeze an empty profile in the database.
      const empty = !state.duelWins && !state.duelPoints && !state.completed && !state.lastDay && state.hearts === 5 && !Object.keys(state.runs).length
      const legacy = !guest && !user.registered && empty && data.legacy
      if (legacy) state = initialProgress(legacy)
      if (data.action) state = update(state, data.id, data.action, data.option)
      const value = JSON.stringify(state)
      if (value !== saved && (saved || data.action || legacy)) {
        db.prepare(`UPDATE ${table} SET progress=? WHERE ${column}=?`).run(value, userId)
      }
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
    if (data.action) return reply(200, { state })

    let rank = null
    if (!guest && state.weeklyXP > 0) {
      rank = db.prepare(`
        SELECT COUNT(*) + 1 AS rank FROM users
        WHERE json_extract(progress,'$.week')=? AND json_extract(progress,'$.weeklyXP')>?
      `).get(state.week, state.weeklyXP).rank
    }
    return reply(200, { state, user, rank })
  }
  return { profile, handle }
}
