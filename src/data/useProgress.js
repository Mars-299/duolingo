import { readSession, storeAccount, takeLoginProgress } from './accountStorage'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { prefix, today } from './progress'

export async function request(path, data) {
  const response = await fetch('/api/auth/' + path, {
    method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Saqlashda xato yuz berdi.')
  return result
}

export default function useProgress() {
  const navigate = useNavigate()
  const login = useEffectEvent(() => navigate('/login', { replace: true }))
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const pending = useRef(false)
  const version = useRef(0)

  useEffect(() => {
    let active = true
    let day = today()
    async function load() {
      if (pending.current) return
      const current = ++version.current
      try {
        const session = await readSession()
        if (!active || current !== version.current) return
        if (!session.userId) return login()
        const key = prefix + session.userId
        let legacy
        try {
          if (!session.registered && !session.guest) legacy = JSON.parse(localStorage.getItem(key))
        } catch {
          legacy = null
        }
        const result = await request('progress', { userId: session.userId, legacy })
        if (!active || current !== version.current) return
        setInfo(result)
        setError('')
        storeAccount(result.user)
      } catch {
        if (active && current === version.current) setError('Natijalar yuklanmadi. Sahifani yangilang.')
      }
    }
    queueMicrotask(() => {
      if (!active) return
      const initial = takeLoginProgress()
      if (initial) setInfo(initial)
      else load()
    })
    const timer = setInterval(() => {
      if (today() !== day && !pending.current) {
        day = today()
        load()
      }
    }, 1000)
    window.addEventListener('focus', load)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', load)
    }
  }, [])

  async function save(id, action, option) {
    if (pending.current) return false
    pending.current = true
    version.current++
    try {
      const result = await request('progress', { userId: info.user.userId, id, action, option })
      setInfo(old => ({ ...old, state: result.state }))
      if (action === 'duel') {
        if (result.state.weeklyXP !== info.state.weeklyXP) {
          const current = version.current
          request('progress', { userId: info.user.userId }).then(({ rank }) => {
            if (current === version.current) setInfo(old => ({ ...old, rank }))
          }).catch(() => {}) // Refresh again on window focus.
        }
        return result.state.match?.token === option.token && result.state.match.finished
      }
      return true
    } catch {
      setError('Natija saqlanmadi. Sahifani yangilang.')
      return false
    } finally {
      pending.current = false
    }
  }

  async function edit(name, username) {
    version.current++
    const user = await request('profile', { userId: info.user.userId, name, username })
    storeAccount(user)
    setInfo(old => ({ ...old, user }))
  }

  return { ...info, state: error ? null : info?.state, save, edit, message: error }
}
