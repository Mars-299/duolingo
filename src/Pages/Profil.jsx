import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Award, BookOpenCheck, CalendarDays, Check, CodeXml, Crown, Flame, Gem, Lock, Medal, Pencil, Rocket, SquareTerminal, Star, Swords, Trophy, X, Zap } from 'lucide-react'
import { lessons, webLessons } from '../data/lessons'
import { badges, totalXP } from '../data/progress'
import useProgress from '../data/useProgress'

const card = 'min-w-0 rounded-[20px] border border-[#bccbbb] bg-white p-[16px] sm:p-[24px]'
const heading = 'text-[19px] font-extrabold text-[#171e17]'
const button = 'flex cursor-pointer items-center justify-center gap-[8px] rounded-full bg-[#006c2c] px-[18px] py-[12px] text-[14px] font-bold text-white transition hover:bg-green-900 disabled:opacity-60'
const field = 'mt-[6px] w-full rounded-[12px] border border-[#bccbbb] bg-[#f4fbef] px-[14px] py-[12px] font-normal outline-green-700'
const days = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
const icons = [Rocket, Medal, Crown, Zap, Flame, Trophy]

function Avatar({ name }) {
  return (
    <div className="grid size-[84px] shrink-0 place-items-center rounded-full bg-[#006c2c] text-[36px] font-black text-white ring-[6px] ring-[#e2f5df]">
      {Array.from(name.trim())[0]?.toUpperCase() || '?'}
    </div>
  )
}

function Editor({ user, edit, close }) {
  const modal = useRef(null)
  const [name, setName] = useState(user.name)
  const [username, setUsername] = useState(user.username)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    modal.current.showModal()
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    try {
      await edit(name.trim(), username.trim())
      close(true)
    } catch (err) {
      setBusy(false)
      setError(err.message)
    }
  }

  return (
    <dialog ref={modal} aria-labelledby="edit-title" onCancel={event => {
      event.preventDefault()
      if (!busy) close(false)
    }} className="fixed inset-0 m-auto max-h-[94dvh] w-[min(92%,440px)] rounded-[24px] bg-white p-[20px] text-[#171e17] backdrop:bg-[#102617]/50 sm:p-[28px]">
      <div className="flex items-center justify-between gap-[8px]">
        <h2 id="edit-title" className={heading}>Profilni tahrirlash</h2>
        <button aria-label="Yopish" disabled={busy} onClick={() => close(false)} className="cursor-pointer rounded-full p-[6px] hover:bg-green-50"><X /></button>
      </div>
      <div className="my-[26px] flex justify-center"><Avatar name={name} /></div>
      <form onSubmit={submit} className="grid min-w-0 gap-[16px] text-[14px] font-bold">
        <label className="min-w-0">Ism va familiya
          <input className={field} name="name" value={name} required maxLength={50} onChange={event => setName(event.target.value)} />
        </label>
        <label className="min-w-0">Foydalanuvchi nomi
          <input className={field} name="username" value={username} required maxLength={24} onChange={event => setUsername(event.target.value)} />
          <span className="mt-[4px] block text-[12px] font-normal text-[#40503f]">3–24 ta lotin harfi, raqam yoki pastki chiziq</span>
        </label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="flex flex-wrap justify-end gap-[8px]">
          <button type="button" disabled={busy} onClick={() => close(false)} className="grow cursor-pointer rounded-full border border-[#bccbbb] px-[12px] py-[12px] hover:bg-green-50">Bekor qilish</button>
          <button className={button + ' grow'} disabled={busy || !name.trim() || !username.trim()}>{busy ? 'Saqlanmoqda…' : 'Saqlash'}</button>
        </div>
      </form>
    </dialog>
  )
}

function Course({ title, completed, total, python, duel }) {
  const percent = total ? Math.floor(completed / total * 100) : 0
  const Icon = duel ? Swords : python ? SquareTerminal : CodeXml
  return (
    <div className="mt-[20px]">
      <div className="flex items-center gap-[10px]">
        <Icon className={'size-[40px] shrink-0 rounded-[12px] p-[9px] ' + (duel ? 'bg-violet-100 text-violet-700' : python ? 'bg-green-100 text-[#006c2c]' : 'bg-amber-100 text-amber-700')} />
        <div className="flex-1">
          <h3 className="font-bold">{title}</h3>
          <p className="text-[13px] text-[#40503f]">{duel ? `${completed} g‘alaba / ${total} duel` : `${completed} / ${total} dars`}</p>
        </div>
        <b>{percent}%</b>
      </div>
      <div role="progressbar" aria-label={title} aria-valuenow={percent} className="mt-[12px] h-[12px] overflow-hidden rounded-full bg-[#eaf0e7]">
        <div className={'h-full w-[var(--percent)] rounded-full transition-all duration-500 starting:w-0 ' + (duel ? 'bg-violet-600' : python ? 'bg-[#006c2c]' : 'bg-[#ffb300]')} style={{ '--percent': percent + '%' }} />
      </div>
    </div>
  )
}

export default function Profil() {
  const { user, state, rank, edit, message } = useProgress()
  const [editing, setEditing] = useState(false)
  const [success, setSuccess] = useState(false)
  if (!state) return <p role="status" className="p-[20px]">{message}</p>
  const xp = totalXP(state)
  const achievements = badges(state)
  const stats = [
    [Flame, 'Kunlik seriya', state.streak + ' kun', 'bg-orange-50 text-orange-600'],
    [Star, 'Jami XP ball', xp + ' XP', 'bg-amber-50 text-amber-600'],
    [Gem, 'Haftalik liga', rank ? rank + '-o‘rin' : '—', 'bg-emerald-50 text-emerald-700'],
    [BookOpenCheck, 'Tugallangan dars', state.completed + ' ta', 'bg-blue-50 text-blue-600'],
  ]

  return (
    <main className="min-h-dvh bg-[#f4fbef] p-[12px] text-[#171e17] sm:p-[24px] lg:p-[32px]">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-[18px]">
        <h1 className="text-[28px] font-black">Profil</h1>
        <section className={card + ' flex flex-wrap items-center gap-[24px]'}>
          <Avatar name={user.name} />
          <div className="min-w-0 flex-[1_1_210px] wrap-anywhere">
            <h2 className="text-[24px] leading-tight font-black">{user.name}</h2>
            <p className="mt-[4px] text-[#40503f]">@{user.username}</p>
            <div className="mt-[12px] flex flex-wrap items-center gap-[12px] text-[13px]">
              <span className="flex items-center gap-[6px] rounded-full bg-[#e5f5df] px-[12px] py-[6px] font-bold text-[#006c2c]"><Award size={16} />{Math.floor(xp / 100) + 1}-daraja</span>
              {user.registered && <span className="flex items-center gap-[6px] text-[#40503f]"><CalendarDays size={16} />{user.registered.slice(0, 4)}-yildan beri</span>}
            </div>
            {user.guest && <p className="mt-[8px] text-[13px] text-[#40503f]">Mehmon profili faqat joriy sessiyada saqlanadi.</p>}
          </div>
          <button className={button} onClick={() => { setSuccess(false); setEditing(true) }}><Pencil size={16} /> Profilni tahrirlash</button>
        </section>
        {success && <p role="status" className="flex items-center gap-[8px] rounded-[16px] bg-green-100 p-[14px] font-bold text-[#006c2c]"><Check /> Profil muvaffaqiyatli yangilandi</p>}
        {editing && <Editor key={user.userId} user={user} edit={edit} close={saved => { setEditing(false); setSuccess(saved) }} />}

        <div className="grid gap-[12px] min-[390px]:grid-cols-2 min-[1120px]:grid-cols-4">
          {stats.map(([Icon, label, value, color]) => {
            const content = <>
              <Icon className={'size-[42px] shrink-0 rounded-[14px] p-[9px] ' + color} />
              <div><strong className="text-[22px] font-black">{value}</strong><p className="text-[14px] text-[#40503f]">{label}</p></div>
            </>
            const style = 'flex flex-wrap items-center gap-[12px] rounded-[20px] border border-[#bccbbb] bg-white p-[16px]'
            return Icon === Gem ? <Link key={label} to="/reyting" className={style + ' transition hover:border-[#006c2c]'}>{content}</Link>
              : <div key={label} className={style}>{content}</div>
          })}
        </div>

        <div className="grid grid-cols-1 gap-[18px] min-[1090px]:grid-cols-2">
          <section className={card}>
            <h2 className={heading}>Yo‘nalishlar bo‘yicha natija</h2>
            <Course title="Python asoslari" python completed={state.completed} total={lessons.length} />
            <Course title="Web (HTML & CSS)" completed={state.webCompleted ?? 0} total={webLessons.length} />
            <Link to="/mashqlar" className="block rounded-xl hover:underline">
              <Course title="Kod Dueli • 1v1" duel completed={state.duelStats?.won ?? 0} total={state.duelStats?.played ?? 0} />
            </Link>
            <Link className={button + ' mt-[22px]'} to={state.completed < lessons.length ? '/learn/' + (state.completed + 1) : '/learn'}>
              {state.completed < lessons.length ? 'Davom etish' : 'Darslarni takrorlash'} <ArrowRight size={17} />
            </Link>
          </section>
          <section className={card + ' flex flex-col'}>
            <h2 className={heading}>Haftalik faollik</h2>
            <p className="mt-[8px] text-[14px] text-[#40503f]">Bu hafta <b className="text-[#006c2c]">{state.active.length}/7 kun</b> dars bajardingiz</p>
            <div className="my-auto grid grid-cols-7 gap-[5px] py-[28px]">
              {days.map((label, i) => {
                const active = state.active.includes(state.week + i)
                const current = state.week + i === state.daily.day
                return (
                  <div key={label} className="flex flex-col items-center gap-[12px] text-[13px] font-bold">
                    {label}
                    <span aria-current={current ? 'date' : undefined} aria-label={active ? 'Bajarildi' : 'Bajarilmadi'}
                      className={`grid aspect-square w-full max-w-[40px] place-items-center rounded-full ${active ? 'bg-[#006c2c] text-white' : 'bg-[#e6ebe4]'} ${current ? 'ring-[2px] ring-[#ffb300] ring-offset-1' : ''}`}>
                      {active && <Check size={18} strokeWidth={3} />}
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="rounded-[14px] bg-[#f4fbef] p-[14px] text-[14px] font-bold text-[#006c2c]">
              {state.active.includes(state.daily.day) ? 'Bugungi dars bajarildi!' : 'Bugun bir darsni tugating va seriyani davom ettiring.'}
            </p>
          </section>
        </div>

        <section className={card}>
          <div className="flex items-center justify-between">
            <h2 className={heading}>Yutuqlar</h2>
            <b className="text-[#006c2c]">{achievements.filter(item => item[1]).length}/{achievements.length}</b>
          </div>
          <div className="mt-[18px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 min-[1240px]:grid-cols-6">
            {achievements.map(([label, unlocked, hint], i) => {
              const Icon = unlocked ? icons[i] : Lock
              return (
                <div key={label} title={hint} className={'rounded-[16px] p-[12px] text-center text-[13px] font-bold wrap-anywhere ' + (unlocked ? 'bg-amber-50 text-amber-900' : 'bg-[#f1f4f0] text-[#657063]')}>
                  <Icon className={'mx-auto mb-[10px] size-[42px] rounded-full p-[9px] ' + (unlocked ? 'bg-[#ffb300] text-white' : 'bg-[#e1e7df]')} />
                  {label}
                  <span className="sr-only">{unlocked ? ' ochildi' : ' yopiq'}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
