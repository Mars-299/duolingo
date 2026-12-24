import useProgress from '../data/useProgress'
import { logoutAccount } from '../firebase'
import { useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { BookOpen, CodeXml, LogOut, Menu, SquareTerminal, Trophy, UserRound, X } from 'lucide-react'

const menus = [
  { name: 'O‘rganish', path: '/learn', icon: BookOpen },
  { name: 'Kod Dueli • 1v1', path: '/mashqlar', icon: CodeXml },
  { name: 'Reyting', path: '/reyting', icon: Trophy },
  { name: 'Profil', path: '/profil', icon: UserRound },
]

export default function Sidebar() {
  const logoutDialog = useRef(null)
  const [open, setOpen] = useState(false)

  const progress = useProgress()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function logout() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
      })
      if (!response.ok) throw new Error()
      await logoutAccount()
      navigate('/login', { replace: true, state: { showLogin: true } })
    } catch {
      setError('Hisobdan chiqib bo‘lmadi. Qayta urinib ko‘ring.')
      setBusy(false)
    }
  }

  if (!progress.state) {
    if (progress.message) return <p role="alert" className="p-5">{progress.message}</p>
    return <div aria-busy="true" className="grid min-h-dvh place-items-center bg-[#f4fbef]">
      <SquareTerminal className="size-12 rounded-xl bg-[#006c2c] p-2 text-white motion-safe:animate-pulse" />
    </div>
  }
  const { name, guest } = progress.user

  return (
    <div className="min-h-dvh bg-white text-[#171e17] md:flex">
      <header className="flex items-center gap-[12px] border-b border-[#e0e6de] px-[16px] py-[12px] md:hidden">
        <button type="button" aria-label="Menyuni ochish" aria-expanded={open} aria-controls="sidebar"
          onClick={() => setOpen(true)} className="cursor-pointer rounded-full p-[10px] hover:bg-green-50">
          <Menu />
        </button>
        <span className="text-[20px] font-bold text-[#006c2c]">duolingo</span>
      </header>

      {open && <div className="fixed inset-0 z-20 bg-black/30 md:hidden" onClick={() => setOpen(false)} />}

      <aside id="sidebar" onKeyDown={event => {
        if (event.key === 'Escape') setOpen(false)
      }} className={`${open ? 'flex' : 'hidden'} fixed left-0 top-0 z-30 h-dvh min-h-dvh w-[270px] max-w-full shrink-0 flex-col overflow-y-auto border-r border-[#e0e6de] bg-white px-[18px] py-[24px] md:sticky md:flex`}>
        <div className="flex items-center gap-[10px] px-[8px] text-[23px] font-bold tracking-tight text-[#006c2c]">
          <SquareTerminal className="size-[42px] rounded-[13px] bg-[#006c2c] p-[9px] text-white" />
          duolingo
          <button type="button" aria-label="Menyuni yopish" onClick={() => setOpen(false)}
            className="ml-auto cursor-pointer rounded-full p-[6px] hover:bg-green-50 md:hidden">
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Asosiy menyu" className="flex flex-col gap-[8px] py-[36px]">
          {menus.map(({ name, path, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex cursor-pointer items-center gap-[12px] rounded-full px-[20px] py-[14px] text-[16px] transition-all duration-200 ${isActive ? 'bg-[#006c2c] font-bold text-white' : 'font-medium text-[#40503f] hover:bg-green-50'}`}>
              <Icon size={22} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-[16px] bg-[#e9f8e7] p-[16px]">
          <div className="flex items-center gap-[12px] text-[16px] font-bold text-[#006c2c]">
            <UserRound className="size-[40px] shrink-0 rounded-[12px] bg-white p-[8px]" />
            <span className="min-w-0 wrap-anywhere">{name}</span>
          </div>
          <p className="mt-[12px] text-[13px] text-[#40503f]">Faol yo‘nalish</p>
          <p className="text-[16px] font-bold text-[#006c2c]">Python asoslari</p>
        </div>
        <button type="button" onClick={() => logoutDialog.current.showModal()} disabled={busy}
          className="mt-[8px] flex cursor-pointer items-center gap-[12px] rounded-[16px] px-[16px] py-[12px] text-[16px] font-bold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-wait">
          <LogOut size={22} />
          {busy ? 'Chiqilmoqda…' : 'Chiqish'}
        </button>
        {error && <p role="alert" className="px-[16px] text-[14px] text-red-700">{error}</p>}
      </aside>

      <dialog ref={logoutDialog} aria-labelledby="logout-title"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-[22px] border border-[#bccbbb] bg-white p-6 text-center text-[#171e17] shadow-xl backdrop:bg-black/40">
        <LogOut aria-hidden="true" className="mx-auto mb-4 size-12 rounded-full bg-red-50 p-3 text-red-700" />
        <h2 id="logout-title" className="text-xl font-bold">Hisobdan chiqmoqchimisiz?</h2>
        <div className="mt-6 flex gap-3 text-sm font-bold">
          <button type="button" onClick={() => logoutDialog.current.close()}
            className="flex-1 cursor-pointer rounded-full border border-[#bccbbb] py-3 hover:bg-green-50">
            Yo‘q, qolaman
          </button>
          <button type="button" onClick={() => {
            logoutDialog.current.close()
            logout()
          }} className="flex-1 cursor-pointer rounded-full bg-red-700 py-3 text-white hover:bg-red-800">
            Ha, chiqish
          </button>
        </div>
      </dialog>

      <div className="min-w-0 flex-1">
        {guest && (
          <p role="status" className="bg-amber-50 px-5 py-3 text-sm text-amber-950">
            Mehmon sifatida kirdingiz. Natijalar asosiy hisobingizga yozilmaydi.
            {' '}<NavLink to="/login" className="font-bold underline">Google yoki parol bilan kirish</NavLink>
          </p>
        )}
        <Outlet context={progress} key={progress.user.userId} />
      </div>
    </div>
  )
}
