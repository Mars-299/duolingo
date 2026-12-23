import { initializeApp } from 'firebase/app'
import { GoogleAuthProvider, initializeAuth, inMemoryPersistence, browserPopupRedirectResolver, signInWithPopup, signOut } from 'firebase/auth'

const app = initializeApp({
  apiKey: 'AIzaSyD8cvtk82fqhNkD5PCg6MPFUV8P9nN3yc0',
  authDomain: 'duolingo-cc484.firebaseapp.com',
  projectId: 'duolingo-cc484',
  appId: '1:672179795331:web:a6c25441132bd5fe25f2b6',
})
const auth = initializeAuth(app, {
  persistence: inMemoryPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
})
const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export async function googleCredential() {
  const { user } = await signInWithPopup(auth, provider)
  try {
    return await user.getIdToken()
  } finally {
    // The server cookie owns the session after the token exchange.
    await signOut(auth)
  }
}
