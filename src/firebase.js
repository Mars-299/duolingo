import { initializeApp } from 'firebase/app'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, GoogleAuthProvider, getAuth, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'

const app = initializeApp({
  apiKey: 'AIzaSyD8cvtk82fqhNkD5PCg6MPFUV8P9nN3yc0',
  authDomain: 'duolingo-cc484.firebaseapp.com',
  projectId: 'duolingo-cc484',
  appId: '1:672179795331:web:a6c25441132bd5fe25f2b6',
})
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export function loginWithGooglePopup() {
  return signInWithPopup(auth, provider)
}

export async function emailAccount(action, {name, email, password}) {
  if (action === 'register') {
    try {
      const {user} = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await updateProfile(user, {displayName: name.trim()})
      return
    } catch (error) {
      if (error.code !== 'auth/email-already-in-use') throw error
    }
  }
  await signInWithEmailAndPassword(auth, email.trim(), password)
}

export function logoutAccount() {
  return signOut(auth)
}

export function watchAccount(onChange) {
  let version = 0
  const stop = onAuthStateChanged(auth, async user => {
    const current = ++version
    if (user) {
      onChange(user.displayName || user.email || 'Google')
      return
    }
    try {
      const response = await fetch('/api/auth/session')
      const session = await response.json()
      if (current === version) onChange(session.name || '')
    } catch {
      if (current === version) onChange('')
    }
  })
  return () => {
    version++
    stop()
  }
}
