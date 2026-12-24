import { Navigate, useNavigate, useParams } from 'react-router'
import { CheckCircle, FileCode2, Heart, HeartCrack, Trophy, X, XCircle } from 'lucide-react'
import { lessons } from '../data/lessons'
import { start } from '../data/progress'
import useProgress from '../data/useProgress'

const primary = 'cursor-pointer rounded-full bg-[#006c2c] px-[18px] py-[14px] font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-[#dce5d8] disabled:text-[#627061]'

export default function Lesson() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const { state, save, message } = useProgress()
  const id = Number(lessonId)
  const lesson = lessons[id - 1]
  if (!state) return <p role="status" className="p-[20px]">{message || 'Yuklanmoqda…'}</p>
  if (!lesson || String(id) !== lessonId || id > state.completed + 1) return <Navigate to="/learn" replace />

  const run = state.runs[id] || start(id)
  const { selected, checked, queue } = run
  const question = lesson.questions[queue[0]]
  const correct = checked && selected === question?.answer
  const total = lesson.questions.length
  const count = total - queue.length + Number(correct)
  const Feedback = correct ? CheckCircle : XCircle

  function act(action, option) {
    save(id, action, option)
  }

  async function leave() {
    if (!queue.length && !await save(id, 'finish')) return
    navigate('/learn', { replace: true })
  }

  if (!question) {
    const results = [['Olingan XP', '+' + run.earned], ['To‘g‘ri javoblar', total], ['Xatolar', run.errors], ['Qolgan jonlar', state.hearts]]
    return (
      <main className="grid min-h-dvh place-items-center bg-[#f4fbef] p-[14px] text-[#171e17]">
        <section className="w-full max-w-[480px] rounded-[28px] border border-[#bccbbb] bg-white p-[22px] text-center shadow-sm sm:p-[36px]">
          <Trophy className="mx-auto size-[96px] rounded-full bg-amber-50 p-[18px] text-[#ffb300]" />
          <h1 className="my-[22px] text-[26px] leading-tight font-bold text-[#006c2c]">Dars muvaffaqiyatli yakunlandi!</h1>
          {run.awards?.length > 0 && <p role="status" className="mb-[16px] rounded-[14px] bg-amber-50 p-[12px] font-bold text-amber-900">Tabriklaymiz! Yangi yutuq — {run.awards.join(', ')}</p>}
          <div className="grid grid-cols-2 gap-[10px]">
            {results.map(([label, value]) => (
              <div key={label} className="rounded-[16px] bg-[#f4fbef] p-[12px]">
                <p className="text-[14px] text-[#40503f]">{label}</p>
                <strong className="text-[24px] text-[#006c2c]">{value}</strong>
              </div>
            ))}
          </div>
          <button onClick={leave} className={primary + ' mt-[24px] w-full'}>Davom etish</button>
        </section>
      </main>
    )
  }

  return (
    <main className="flex min-h-dvh flex-col bg-[#f4fbef] text-[#171e17]">
      <header className="mx-auto flex w-full max-w-[1024px] items-center gap-[10px] px-[14px] py-[20px] font-bold sm:gap-[22px] sm:p-[30px]">
        <button aria-label="Darsdan chiqish" onClick={leave} className="cursor-pointer rounded-full p-[6px] text-[#40503f] transition hover:bg-green-100"><X /></button>
        <div role="progressbar" aria-label="Dars natijasi" aria-valuenow={count} aria-valuemax={total} className="h-[15px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#dfe9da]">
          <div className="h-full rounded-full bg-[#006c2c] transition-all duration-500" style={{ width: count / total * 100 + '%' }} />
        </div>
        <span>{count}/{total}</span>
        <span className="flex items-center gap-[6px] text-[18px] text-[#ff4b4b]"><Heart fill="currentColor" />{state.hearts}</span>
      </header>

      <section className="mx-auto flex w-full max-w-[720px] flex-1 flex-col justify-center px-[16px] py-[26px]">
        <p className="text-[12px] font-extrabold tracking-wider text-[#006c2c] uppercase">Python • {id}-dars • {lesson.title}</p>
        <h1 className="mt-[10px] text-[26px] leading-tight font-bold sm:text-[34px]">
          {question.code.includes('____') && question.options[0].includes('(') ? 'To‘g‘ri kod qatorini tanlang' : 'To‘g‘ri javobni tanlang'}
        </h1>
        <p className="mt-[12px] text-[17px] text-[#40503f]">{question.text}</p>
        <div className="my-[22px] overflow-hidden rounded-[18px] bg-[#14291f]">
          <div className="flex items-center gap-[8px] border-b border-white/15 px-[18px] py-[10px] text-[14px] text-green-100">
            <FileCode2 size={17} /> main.py
          </div>
          <pre className="p-[20px] text-[17px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-green-100">{question.code}</pre>
        </div>
        <div className="grid gap-[12px]">
          {question.options.map((option, index) => {
            const chosen = selected === index
            let style = 'border-[#bccbbb] bg-white enabled:hover:border-[#006c2c]'
            if (chosen) style = 'border-[#006c2c] bg-green-50 text-[#006c2c]'
            if (chosen && checked) style = correct ? 'border-[#006c2c] bg-green-100 text-green-900' : 'border-[#ff4b4b] bg-red-50 text-red-800'
            return (
              <button key={option} disabled={checked} aria-pressed={chosen} onClick={() => act('select', index)}
                className={`flex items-center gap-[12px] rounded-[16px] border-2 px-[14px] py-[12px] text-left transition enabled:cursor-pointer ${style}`}>
                <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px] border border-current/30 text-[14px] font-bold">{index + 1}</span>
                <code className="min-w-0 flex-1 wrap-anywhere">{option}</code>
                {chosen && checked && <Feedback className="shrink-0" />}
              </button>
            )
          })}
        </div>
      </section>

      <footer className={'sticky bottom-0 max-h-[48dvh] overflow-y-auto border-t border-[#bccbbb] ' + (!checked ? 'bg-white' : correct ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900')}>
        <div className="mx-auto flex max-w-[1024px] flex-wrap items-center justify-between gap-[12px] p-[14px] sm:p-[26px]">
          {checked ? (
            <div role="status" className="min-w-0 flex-[1_1_380px]">
              <h2 className="flex items-center gap-[8px] text-[18px] font-bold"><Feedback />{correct ? 'Ajoyib! To‘g‘ri javob' : 'Noto‘g‘ri javob'}</h2>
              {!correct && <p className="mt-[6px] font-bold">To‘g‘ri javob: {question.options[question.answer]}</p>}
              <p className="mt-[4px]">{question.explanation}</p>
            </div>
          ) : (
            <button onClick={() => act('skip')} className="cursor-pointer rounded-full border border-[#bccbbb] px-[14px] py-[13px] font-bold text-[#40503f] transition hover:bg-green-50">O‘tkazish</button>
          )}
          <button key={checked ? 'next' : 'check'} disabled={selected === null} onClick={() => act(checked ? 'next' : 'check')}
            className={primary + (checked ? ' grow sm:grow-0' : '')}>{checked ? 'Davom etish' : 'Tekshirish'}</button>
        </div>
      </footer>

      {!state.hearts && (
        <dialog ref={node => { if (node && !node.open) node.showModal() }} onCancel={event => event.preventDefault()}
          aria-label="Jonlaringiz tugadi!" className="fixed inset-0 m-auto max-h-[94dvh] w-[min(92%,400px)] rounded-[24px] bg-white p-[24px] text-center text-[#171e17] backdrop:bg-black/50">
          <HeartCrack size={58} className="mx-auto text-[#ff4b4b]" />
          <h2 className="my-[18px] text-[24px] font-bold">Jonlaringiz tugadi!</h2>
          <button className={primary + ' w-full'} onClick={() => act('restart')}>Qayta boshlash</button>
          <button className="mt-[12px] w-full cursor-pointer rounded-full py-[12px] font-bold text-[#006c2c] hover:bg-green-50" onClick={leave}>O‘rganish sahifasiga qaytish</button>
        </dialog>
      )}
    </main>
  )
}
