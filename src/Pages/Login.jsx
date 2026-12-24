import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import {
  ArrowLeft,
  CircleUserRound,
  Eye,
  EyeOff,
  SquareTerminal
} from 'lucide-react'

import {
  emailAccount,
  loginWithGooglePopup
} from '../firebase'

const input = 'mt-1.5 block w-full rounded-xl border border-[#bccbbb] bg-[#eff5ea] px-4 py-3 font-normal outline-green-800 placeholder:text-[#495747]'

export default function Login() {
  const [ready, setReady] = useState(false)
  const location = useLocation()
  const [register, setRegister] = useState(!location.state?.showLogin)
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const navigate = useNavigate()

  async function loginWithGoogle() {
    setBusy(true)
    setError('')

    try {
      await loginWithGooglePopup()
      navigate('/learn', { replace: true })
    } catch (err) {
      if (err.code === 'auth/popup-blocked') {
        setError('Brauzerda qalqib chiquvchi oynalarga ruxsat bering.')
      } else if (err.code !== 'auth/popup-closed-by-user') {
        const messages = {
          'auth/unauthorized-domain': 'Firebase sozlamalarida bu domenga ruxsat berilmagan.',
          'auth/network-request-failed': 'Firebase bilan aloqa uzildi. Internetni tekshiring.',
          'auth/operation-not-allowed': 'Firebase sozlamalarida Google orqali kirish yoqilmagan.',
          'session/rejected': 'Server Google hisobingizni tasdiqlay olmadi.',
          'session/unavailable': 'Server sessiyani ocholmadi. Birozdan keyin qayta urinib ko‘ring.',
        }
        const code = /^auth\/[a-z-]+$/.test(err.code) ? ' (' + err.code + ')' : ''
        setError(messages[err.code] || (err instanceof TypeError
          ? 'Ulanishda xato yuz berdi. Internet va serverni tekshiring.'
          : 'Google orqali kirib bo‘lmadi.' + code))
      }
    } finally {
      setBusy(false)
    }
  }

  async function submit(action, data) {
    setBusy(true)
    setError('')

    try {
      await emailAccount(action, data)
      navigate('/learn', { replace: true })
    } catch (error) {
      const messages = {
        'auth/operation-not-allowed': 'Email orqali kirish o‘chirilgan.',
        'auth/invalid-email': 'Elektron pochta manzilini tekshiring.',
        'auth/weak-password': 'Kuchliroq parol tanlang.',
        'auth/too-many-requests': 'Urinishlar ko‘p. Keyinroq urinib ko‘ring.',
        'auth/network-request-failed': 'Internet aloqasini tekshiring.',
        'auth/invalid-credential': 'Email yoki parol noto‘g‘ri.',
        'auth/user-not-found': 'Foydalanuvchi topilmadi.',
        'auth/wrong-password': 'Parol noto‘g‘ri.',
      }

      setError(
        messages[error.code] ||
        'Email orqali kirib bo‘lmadi.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#f4fbef] text-[#171e17]">

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">

        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <SquareTerminal className="size-10 rounded-xl bg-green-800 p-2 text-white" />
          duolingo
        </Link>

        <Link
          to="/"
          className="header-action flex items-center gap-1 rounded-full border border-[#bccbbb] bg-white px-4 py-2 text-sm font-bold"
        >
          <ArrowLeft size={16} />
          Bosh sahifa
        </Link>

      </header>

      <main className="page-login grid flex-1 place-items-center px-4 pb-16 pt-6">

        <section className="w-full max-w-md rounded-[22px] border border-[#bccbbb] bg-white p-5 sm:p-8">

          <h1 className="text-center text-2xl font-bold">
            {register ? 'Bepul hisob yarating' : 'Hisobingizga kiring'}
          </h1>

          <p className="mt-1 text-center text-sm text-[#40503f]">
            {register
              ? 'Dasturlashni bugundan o‘rganing.'
              : 'O‘rganishni davom ettiring.'}
          </p>

          <div className="my-6 flex rounded-full border border-[#bccbbb] bg-[#eaf1e5] p-1">

            {['Ro‘yxatdan o‘tish', 'Kirish'].map((label, i) => (
              <button
                key={label}
                aria-pressed={register === (i === 0)}
                disabled={busy}
                onClick={() => {
                  if (register === (i === 0)) return

                  setReady(false)
                  setRegister(i === 0)
                  setError('')
                  setVisible(false)
                }}
                className="flex-1 cursor-pointer rounded-full py-2.5 text-sm font-bold text-[#40503f] aria-pressed:bg-[#006c2c] aria-pressed:text-white"
              >
                {label}
              </button>
            ))}

          </div>

          <form
            key={String(register)}
            className="space-y-4 text-sm font-bold"
            onChange={event => {
              setReady(event.currentTarget.checkValidity())
            }}
            onSubmit={event => {
              event.preventDefault()

              const data = Object.fromEntries(
                new FormData(event.currentTarget)
              )

              submit(register ? 'register' : 'login', data)
            }}
          >

            {register && (
              <label className="block">
                Ismingiz

                <input
                  name="name"
                  autoComplete="name"
                  maxLength={50}
                  pattern=".*\S.*"
                  title="Ismingizni kiriting"
                  required
                  placeholder="Masalan: Azizbek"
                  className={input}
                />
              </label>
            )}

            <label className="block">
              Elektron pochta

              <input
                name="email"
                type="email"
                pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
                title="Masalan, azizbek@mail.uz"
                autoComplete="email"
                required
                placeholder="azizbek@mail.uz"
                className={input}
              />
            </label>

            <div className="relative">

              <label htmlFor="password">Parol</label>

              <input
                id="password"
                name="password"
                type={visible ? 'text' : 'password'}
                required
                minLength={register ? 8 : undefined}
                pattern={register ? '.*\\S.*' : undefined}
                autoComplete={
                  register ? 'new-password' : 'current-password'
                }
                placeholder={
                  register ? 'Kamida 8 ta belgi' : 'Parolingiz'
                }
                className={input + ' pr-12'}
              />

              <button
                type="button"
                className="absolute bottom-0 right-0 cursor-pointer p-3.5 text-[#40503f]"
                aria-label={
                  visible ? 'Parolni yashirish' : 'Parolni ko‘rsatish'
                }
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>

            </div>

            <p className="text-sm font-normal text-[#40503f]">
              {register && 'Email avval ishlatilgan bo‘lsa, parolingiz bilan hisobga kirasiz. '}
              Email yoki parol mos kelmasa, darslar mehmon sifatida ochiladi.
              Natijalar asosiy hisobingizga yozilmaydi.
            </p>

            {error && (
              <p role="alert" className="text-red-700">
                {error}
              </p>
            )}

            <button
              disabled={busy || (register && !ready)}
              className="disabled:cursor-not-allowed mt-1 w-full cursor-pointer rounded-full bg-[#006c2c] py-3.5 text-white hover:bg-green-900 disabled:opacity-60"
            >
              {busy
                ? 'Kuting…'
                : register
                  ? 'Davom etish'
                  : 'Kirish'}
            </button>

          </form>

          <div className="my-5 flex items-center gap-4 text-xs font-bold text-[#40503f]">

            <hr className="flex-1 border-[#bccbbb]" />
            yoki
            <hr className="flex-1 border-[#bccbbb]" />

          </div>

          <button
            type="button"
            disabled={busy}
            onClick={loginWithGoogle}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#bccbbb] py-3 text-sm font-bold hover:bg-green-50 disabled:opacity-60"
          >
            <CircleUserRound size={17} className="text-green-800" />
            Google
          </button>

        </section>

      </main>

    </div>
  )
}