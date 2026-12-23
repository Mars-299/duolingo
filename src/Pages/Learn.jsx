import { useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, BookOpen, Check, Flame, Gem, Heart, Lock, Play, Star, Target, X } from 'lucide-react'
import { lessons } from '../data/lessons'
import { totalXP } from '../data/progress'
import useProgress from '../data/useProgress'

const card = 'rounded-[20px] border border-[#bccbbb] bg-white p-[18px]'
const button = 'flex cursor-pointer items-center justify-center gap-[8px] rounded-full bg-[#006c2c] px-[18px] py-[12px] font-bold text-white transition hover:bg-green-900'

function Stats({ state, rank }) {
  const xp = totalXP(state)
  const stats = [
    [Flame, 'Seriya', state.streak + ' kun', 'text-orange-500'],
    [Star, 'XP ball', xp, 'text-[#ffb300]'],
    [Heart, 'Yurak', state.hearts, 'text-[#ff4b4b]'],
  ]
  const tasks = [
    ['50 XP to‘plash', state.daily.xp, 50],
    ['2 ta darsni tugatish', state.daily.lessons, 2],
    ['5 ta to‘g‘ri javob berish', state.daily.correct, 5],
  ]
  return (
    <aside className="flex min-w-0 flex-col gap-[16px]">
      <div className="grid grid-cols-3 gap-[6px]">
        {stats.map(([Icon, label, value, color]) => (
          <div key={label} className="flex flex-col items-center rounded-[16px] border border-[#bccbbb] bg-white py-[14px]">
            <Icon className={color} fill="currentColor" size={24} />
            <strong className="mt-[6px] text-[17px]">{value}</strong>
            <span className="text-[13px] text-[#40503f]">{label}</span>
          </div>
        ))}
      </div>
      <section className={card}>
        <h2 className="flex items-center gap-[10px] text-[19px] font-bold"><Target className="text-[#006c2c]" />Kunlik vazifalar</h2>
        {tasks.map(([label, count, goal]) => (
          <div key={label} className="mt-[20px]">
            <div className="mb-[8px] flex justify-between gap-[6px] text-[14px] font-semibold">
              {label}<span className="text-[#006c2c]">{Math.min(count, goal)}/{goal}</span>
            </div>
            <div className="h-[10px] overflow-hidden rounded-full bg-[#e7efe3]">
              <div className="h-full rounded-full bg-[#006c2c] transition-all" style={{ width: Math.min(100, count / goal * 100) + '%' }} />
            </div>
          </div>
        ))}
      </section>
      <section className={card}>
        <div className="flex items-center gap-[12px]">
          <Gem className="size-[46px] shrink-0 rounded-[14px] bg-emerald-100 p-[9px] text-emerald-700" />
          <div>
            <h2 className="text-[18px] font-bold">Zumrad ligasi</h2>
            <p className="text-[13px] text-[#40503f]">{rank ? 'Bu hafta ' + rank + '-o‘rin' : 'Hali o‘rin yo‘q'}</p>
          </div>
        </div>
        <Link to="/reyting" className="mt-[18px] flex items-center justify-center gap-[8px] rounded-full border border-[#bccbbb] py-[11px] text-[14px] font-bold text-[#006c2c] transition hover:bg-green-50">
          Reytingni ko‘rish <ArrowRight size={18} />
        </Link>
      </section>
    </aside>
  )
}

export default function Learn() {
  const { state, message, rank } = useProgress()
  const guide = useRef(null)
  const navigate = useNavigate()
  if (!state) return <p role="status" className="p-[20px]">{message}</p>

  return (
    <main className="min-h-dvh bg-[#f4fbef] p-[12px] text-[#171e17] sm:p-[24px] lg:p-[32px]">
      <div className="mx-auto grid max-w-[1160px] gap-[24px] min-[1120px]:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-[18px] rounded-[22px] bg-[#006c2c] p-[20px] text-white shadow-[0_5px_0_#004d20] sm:p-[26px]">
            <div className="min-w-0 flex-[1_1_320px]">
              <p className="text-[12px] font-bold tracking-widest text-green-100">1-BO‘LIM • PYTHON ASOSLARI</p>
              <h1 className="my-[8px] text-[24px] leading-tight font-bold sm:text-[28px]">O‘zgaruvchilar va ilk kod</h1>
              <p className="text-[15px] text-green-50">Ekranga matn chiqarish va ma’lumot saqlashni o‘rganing.</p>
            </div>
            <button onClick={() => guide.current.showModal()} className="flex cursor-pointer items-center gap-[8px] rounded-full border border-white/60 px-[16px] py-[10px] font-bold transition hover:bg-white/15">
              <BookOpen size={20} /> Qo‘llanma
            </button>
          </header>
          <dialog ref={guide} aria-label="Python qo‘llanmasi" className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92%,480px)] rounded-[22px] bg-white p-[22px] text-[#171e17] backdrop:bg-black/40">
            <div className="mb-[16px] flex items-center justify-between">
              <h2 className="text-[22px] font-bold">Python asoslari</h2>
              <button aria-label="Yopish" onClick={() => guide.current.close()} className="cursor-pointer rounded-full p-[6px] hover:bg-green-50"><X /></button>
            </div>
            <p>Python kodni qatorma-qator bajaradi. Matnni qo‘shtirnoq ichiga yozing. Son bilan hisoblash uchun qo‘shtirnoq kerak emas.</p>
            <pre className="my-[16px] rounded-[14px] bg-[#142b20] p-[14px] text-[14px] whitespace-pre-wrap text-green-100">{'ism = input("Ismingiz: ")\nprint("Salom,", ism)\nyosh = 18\nprint(yosh + 1)'}</pre>
            <p><b>input()</b> matn oladi. <b>=</b> qiymatni nomga biriktiradi. <b>print()</b> natijani chiqaradi. Oxirgi qatorda 19 chiqadi.</p>
            <p className="mt-[12px]"><b>int()</b> butun songa, <b>float()</b> kasr songa, <b>str()</b> matnga aylantiradi. Shart rost bo‘lsa <b>if</b>, aks holda <b>else</b> bloki ishlaydi.</p>
          </dialog>

          <div className="relative mt-[32px] flex flex-col items-center gap-[32px] pb-[20px]">
            {lessons.map((lesson, index) => {
              const id = index + 1
              const done = id <= state.completed
              const current = index === state.completed
              const locked = !done && !current
              const Icon = done ? Check : current ? Play : Lock
              const offset = [0, -12, -18, -10, 0, 0][index] + '%'
              return (
                <div key={id} className="flex w-full flex-col items-center">
                  {id === 6 && (
                    <div className={card + ' mb-[26px] flex w-full items-center justify-between gap-[8px] ' + (locked ? 'text-[#627061]' : 'text-[#006c2c]')}>
                      <div>
                        <p className="text-[12px] font-bold tracking-wide">2-BO‘LIM • KEYINGI BOSQICH</p>
                        <h2 className="mt-[6px] text-[20px] font-bold">{lesson.title}</h2>
                      </div>
                      {locked && <Lock className="shrink-0" />}
                    </div>
                  )}
                  {locked && id === 6 ? null : (
                    <div className="relative flex flex-col items-center gap-[14px]" style={{ left: offset }}>
                      {current && <span className="rounded-full border border-[#bccbbb] bg-white px-[14px] py-[7px] text-[12px] font-extrabold tracking-wide text-[#006c2c]">HOZIRGI DARS</span>}
                      <button disabled={locked} title={lesson.title} aria-label={id + '-dars. ' + lesson.title}
                        onClick={() => navigate('/learn/' + id)}
                        className={`grid size-[76px] place-items-center rounded-full transition enabled:cursor-pointer enabled:hover:-translate-y-[3px] ${locked ? 'bg-[#dfe6dc] text-[#899587] shadow-[0_6px_0_#c4cfc1]' : 'bg-[#006c2c] text-white shadow-[0_6px_0_#00471c]'} ${current ? 'ring-[4px] ring-[#ffb300] ring-offset-[4px] ring-offset-[#f4fbef]' : ''}`}>
                        <Icon size={30} strokeWidth={3} fill={current ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  )}
                  {current && (
                    <section className={card + ' mt-[24px] w-full max-w-[350px] text-center shadow-sm'}>
                      <h2 className="text-[20px] font-bold">{id}. {lesson.title}</h2>
                      <p className="mt-[4px] text-[14px] text-[#40503f]">{lesson.description} • <b className="text-[#006c2c]">+20 XP</b></p>
                      <button onClick={() => navigate('/learn/' + id)} className={button + ' mt-[16px] w-full'}>
                        {state.runs[id] ? 'Darsni davom ettirish' : 'Darsni boshlash'} <ArrowRight size={18} />
                      </button>
                    </section>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <Stats state={state} rank={rank} />
      </div>
    </main>
  )
}
