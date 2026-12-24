import { readSession, storeAccount } from './data/accountStorage'
import { initializeApp } from 'firebase/app'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, GoogleAuthProvider, getAuth, signInWithPopup, signOut } from 'firebase/auth'

const app = initializeApp({
  apiKey: 'AIzaSyD8cvtk82fqhNkD5PCg6MPFUV8P9nN3yc0',
  authDomain: 'duolingo-cc484.firebaseapp.com',
  projectId: 'duolingo-cc484',
  appId: '1:672179795331:web:a6c25441132bd5fe25f2b6',
})
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

async function startSession(user, refresh = false) {
  const credential = await user.getIdToken(refresh)
  const response = await fetch('/api/auth/firebase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  })
  const profile = await response.json().catch(() => null)
  if (!response.ok || !profile?.name) {
    const error = new Error('Session failed')
    error.code = response.status === 401 ? 'session/rejected' : 'session/unavailable'
    throw error
  }
  storeAccount(profile)
}

export async function loginWithGooglePopup() {
  const { user } = await signInWithPopup(auth, provider)
  await startSession(user)
}

export async function emailAccount(action, {name, email, password}) {
  if (action === 'register') {
    try {
      const {user} = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await updateProfile(user, {displayName: name.trim()})
      return startSession(user, true)
    } catch (error) {
      if (error.code !== 'auth/email-already-in-use') throw error
    }
  }
  let result
  try {
    result = await signInWithEmailAndPassword(auth, email.trim(), password)
  } catch (error) {
    if (!['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].includes(error.code)) {
      throw error
    }
    const response = await fetch('/api/auth/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name?.trim() }),
    })
    if (!response.ok) throw new Error('Guest session failed', { cause: error })
    const profile = await response.json()
    if (!profile?.name) throw new Error('Guest session failed', { cause: error })
    storeAccount(profile)
    return
  }
  await startSession(result.user)
}

export function logoutAccount() {
  storeAccount(null)
  return signOut(auth)
}

export function watchAccount(onChange) {
  const controller = new AbortController()
  readSession(controller.signal)
    .then(session => onChange(session.name || ''))
    .catch(() => {
      if (!controller.signal.aborted) onChange('')
    })
  return () => controller.abort()
}
