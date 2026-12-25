const key = 'duolingo:currentUser'

// Only reuse the server response for the first load after login.
let loginProgress

export function takeLoginProgress() {
  const result = loginProgress
  loginProgress = undefined
  return result
}

export function storeAccount(profile) {
  loginProgress = profile?.progress
  try {
    if (!profile?.userId) {
      localStorage.removeItem(key)
      return
    }
    const { userId, name, username, guest = false } = profile
    localStorage.setItem(key, JSON.stringify({ userId, name, username, guest }))
  } catch {
    // Browser storage may be disabled.
  }
}

export async function readSession(signal) {
  const response = await fetch('/api/auth/session', { signal })
  if (!response.ok) throw new Error('Session check failed')
  const session = await response.json()
  if (!signal?.aborted) storeAccount(session)
  return session
}
