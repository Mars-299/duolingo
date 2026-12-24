import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, BookOpenCheck, CalendarDays, Clock3, Crown, Flame, Medal, Rocket, Star, Trophy, Zap } from 'lucide-react'
import { lessons } from '../data/lessons'
import { badges, lessonXP, totalXP } from '../data/progress'
import useProgress from '../data/useProgress'

const card = 'min-w-0 rounded-[20px] border border-[#d4dfd0] bg-white p-[16px] sm:p-[24px]'
const awards = [
  ['Ilk qadam', Rocket, 'bg-green-100 text-[#006c2c]'],
  ['5 ta dars ustasi', Medal, 'bg-amber-100 text-amber-700'],
  ['10 ta dars ustasi', Crown, 'bg-violet-100 text-violet-700'],
  ['XP ustasi', Zap, 'bg-yellow-100 text-yellow-700'],
  ['7 kunlik seriya', Flame, 'bg-orange-100 text-orange-600'],
  ['Python ustasi', Trophy, 'bg-blue-100 text-blue-700'],
]

function Points({ value, storageKey }) {
  // Faqat ekranda ko‘rsatilgan oxirgi raqamni eslab qolamiz.
  const [shown, setShown] = useState(() => {
    const previous = sessionStorage.getItem(storageKey)
    return previous === null ? Math.max(0, value - lessonXP) : Math.min(value, Number(previous) || 0)
  })

  useEffect(() => {
    sessionStorage.setItem(storageKey, String(shown))
    if (shown >= value) return
    const timer = setTimeout(() => setShown(shown + 1), 60)
    return () => clearTimeout(timer)
  }, [shown, value, storageKey])

  return <span className="whitespace-nowrap tabular-nums">{shown} XP</span>
}

export default function Reyting() {
  const { user, state, rank, message } = useProgress()
  if (!state) return <p role="status" className="p-[20px]">{message}</p>

  const initial = Array.from(user.name.trim())[0]?.toUpperCase()
  const remaining = state.week + 6 - state.daily.day
  const completed = lessons.slice(0, state.completed)
  const unlocked = badges(state).flatMap(([, earned], index) => earned ? [awards[index]] : [])
  const totalKey = 'kodquest:display:' + user.userId
  const weekKey = totalKey + ':' + state.week

  return (
    <main className="min-h-dvh bg-[#f4fbef] p-[12px] text-[#171e17] sm:p-[24px] lg:p-[32px]">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-[20px] min-[1120px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid min-w-0 grid-cols-1 gap-[20px]">
          <header className={card + ' flex flex-wrap items-center gap-[16px]'}>
            <div className="grid size-[64px] shrink-0 place-items-center rounded-[18px] bg-[#ffedaf] text-[#986000]">
              <Trophy size={34} strokeWidth={2.2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold text-[#006c2c]">Zumrad ligasi</p>
              <h1 className="mt-[4px] text-[23px] leading-tight font-black sm:text-[26px]">Haftalik reyting</h1>
            </div>
            <div className="flex items-center gap-[7px] rounded-full bg-[#fff6d9] px-[12px] py-[9px] text-[13px] font-bold text-[#825200]">
              <Clock3 size={16} />{remaining ? remaining + ' kun qoldi' : 'Bugun tugaydi'}
            </div>
          </header>

          <section className={card} aria-label="Shaxsiy reyting">
            <div className="flex items-center gap-[10px] rounded-[16px] border border-[#c1e6bf] bg-[#e9f8e7] px-[10px] py-[16px] sm:gap-[14px] sm:px-[16px]">
              <span className="font-black text-[#006c2c]" aria-label={rank ? rank + '-o‘rin' : 'Hali o‘rin yo‘q'}>{rank || '—'}</span>
              <div className="grid size-[38px] shrink-0 place-items-center rounded-full bg-[#006c2c] text-[18px] font-bold text-white sm:size-[46px]">{initial}</div>
              <div className="min-w-0 flex-1 font-bold wrap-anywhere">{user.name} <span className="text-[14px] text-[#006c2c]">(Siz)</span></div>
              <strong className="text-[15px] font-black text-[#006c2c] sm:text-[18px]">
                <Points key={weekKey} storageKey={weekKey} value={state.weeklyXP} />
              </strong>
            </div>
            <div className="mt-[26px] flex items-center justify-between gap-[10px]">
              <h2 className="text-[18px] font-extrabold">Tugatilgan darslar</h2>
              <span className="rounded-full bg-[#f0f5ed] px-[12px] py-[4px] text-[14px] font-bold text-[#40503f]">{completed.length}</span>
            </div>
            <ol className="mt-[10px] divide-y divide-[#e4ece0]">
              {completed.map((lesson, index) => (
                <li key={lesson.title} className="flex items-center gap-[12px] py-[16px] transition-colors hover:bg-[#f4fbef]">
                  <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-[#f0f5ed] text-[14px] font-bold text-[#40503f]">{index + 1}</span>
                  <span className="min-w-0 flex-1 text-[15px] font-semibold wrap-anywhere">{lesson.title}</span>
                  <strong className="text-[15px] whitespace-nowrap text-[#006c2c]">+{lessonXP} XP</strong>
                </li>
              ))}
            </ol>
            {!completed.length && (
              <Link to="/learn" className="mt-[18px] flex items-center justify-center gap-[8px] rounded-full bg-[#006c2c] px-[12px] py-[12px] text-[14px] font-bold text-white transition hover:bg-green-900">
                Birinchi darsni boshlash <ArrowRight size={17} />
              </Link>
            )}
          </section>
        </div>

        <aside className="grid min-w-0 grid-cols-1 gap-[20px]">
          <section className={card + ' text-center'}>
            <div className="mx-auto mt-[6px] grid size-[86px] place-items-center rounded-full bg-[#006c2c] text-[36px] font-black text-white ring-[6px] ring-[#e5f5df]">{initial}</div>
            <h2 className="mt-[20px] text-[24px] leading-tight font-black wrap-anywhere">{user.name}</h2>
            <p className="mt-[4px] text-[15px] wrap-anywhere text-[#40503f]">@{user.username}</p>
            {user.registered && (
              <p className="mt-[10px] flex items-center justify-center gap-[6px] text-[13px] text-[#526150]">
                <CalendarDays size={15} />{user.registered.slice(0, 4)}-yildan beri
              </p>
            )}
            <div className="mt-[22px] grid grid-cols-2 gap-[10px]">
              <div className="rounded-[16px] border border-[#d4dfd0] px-[6px] py-[16px] transition hover:-translate-y-[2px]">
                <Flame className="mx-auto text-orange-500" fill="currentColor" />
                <p className="my-[4px] text-[19px] font-black">{state.streak} kun</p>
                <p className="text-[13px] text-[#40503f]">Kunlik seriya</p>
              </div>
              <div className="rounded-[16px] border border-[#d4dfd0] px-[6px] py-[16px] transition hover:-translate-y-[2px]">
                <Star className="mx-auto text-[#ffb300]" fill="currentColor" />
                <p className="my-[4px] text-[19px] font-black"><Points key={totalKey} storageKey={totalKey} value={totalXP(state)} /></p>
                <p className="text-[13px] text-[#40503f]">Jami XP</p>
              </div>
            </div>
          </section>

          <section className={card}>
            <h2 className="flex items-center gap-[10px] text-[19px] font-extrabold"><Medal className="text-[#006c2c]" />Yutuqlar</h2>
            {unlocked.map(([label, Icon, color]) => (
              <div key={label} className="mt-[16px] flex items-center gap-[12px] text-[15px] font-bold">
                <Icon className={'size-[40px] shrink-0 rounded-[12px] p-[9px] ' + color} />{label}
              </div>
            ))}
            {!unlocked.length && <p className="mt-[14px] flex items-center gap-[10px] text-[14px] text-[#40503f]"><BookOpenCheck className="shrink-0" size={19} />Birinchi yutuq uchun bir darsni tugating.</p>}
          </section>
        </aside>
      </div>
    </main>
  )
}
