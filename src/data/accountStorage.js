const key = 'duolingo:currentUser'

export function storeAccount(profile) {
  try {
    if (!profile?.userId) {
      localStorage.removeItem(key)
      return
    }
    const { userId, name, username, guest = false } = profile
    localStorage.setItem(key, JSON.stringify({ userId, name, username, guest }))
  } catch {
    // Browsers can disable storage. The server session still works.
  }
}

export async function readSession(signal) {
  const response = await fetch('/api/auth/session', { signal })
  if (!response.ok) throw new Error('Session check failed')
  const session = await response.json()
  if (!signal?.aborted) storeAccount(session)
  return session
}
