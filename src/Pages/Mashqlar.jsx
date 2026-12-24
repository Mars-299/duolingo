import { useEffect, useState } from 'react'
import { useOutletContext, Link } from 'react-router'
import { Circle, CircleCheck, CircleX, RotateCcw, Swords, Timer, Trophy, X, Zap } from 'lucide-react'
import { duels, duelXP, duration, score, botScore, wins } from '../data/duels'
import { request } from '../data/useProgress'

const panel = 'rounded-[20px] border border-[#bccbbb] bg-white p-4 sm:p-6'
const pill = 'flex items-center gap-1 rounded-full bg-[#e6efdf] px-3 py-1 text-xs font-bold'

function Player({ name, points, detail, bot }) {
  return <div className="min-w-0 flex-1">
    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
      <span className={'grid size-8 place-items-center rounded-full font-bold ' + (bot ? 'bg-amber-500' : 'bg-[#006c2c] text-white')}>{name[0].toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{name}</div>
        <div className="text-xs">{detail}</div>
      </div>
      <strong className={bot ? 'text-amber-800' : 'text-green-800'}>{points} / 3</strong>
    </div>
    <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#e6efdf]">
      <div className={'h-full rounded-full transition-all ' + (bot ? 'bg-amber-500' : 'bg-[#006c2c]')} style={{width: points * 100 / 3 + '%'}} />
    </div>
  </div>
}

export default function Mashqlar() {
  const { user, save } = useOutletContext()
  const [language, setLanguage] = useState('Python')
  const [match, setMatch] = useState(null)
  const [error, setError] = useState(false)
  const userId = user?.userId
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!userId) return
    let active = true
    request('progress', { userId, action: 'startDuel', id: language })
      .then(({ state }) => {
        if (active) setMatch(state.match)
      })
      .catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [userId, language, attempt])

  function restart(lang = language) {
    setError(false)
    setMatch(null)
    setLanguage(lang)
    setAttempt(n => n + 1)
  }
  if (error) return <button className="m-6" onClick={() => restart()}>Duel ochilmadi. Qayta urinish</button>
  if (!match) return (
    <main aria-busy="true" className="grid min-h-dvh place-items-center bg-[#f2fbed]">
      <div className="flex items-center gap-4 rounded-3xl border border-[#bccbbb] bg-white p-6 font-bold">
        <Swords className="text-green-800 motion-safe:animate-pulse" />
        Kod Dueli • 1v1
      </div>
    </main>
  )
  return <Duel key={match.token} match={match} language={language} change={lang => lang !== language && restart(lang)}
    restart={restart} name={user.name} save={save} />
}

function Duel({ match, language, change, restart, name, save }) {
  const [answers, setAnswers] = useState([])
  const [choice, setChoice] = useState(null)
  const [seconds, setSeconds] = useState(duration)
  const [busy, setBusy] = useState(false)
  const [earned, setEarned] = useState(false)
  const questions = match.rounds.map(({ id }) => duels[language][id])
  const done = answers.length === questions.length || seconds === 0
  const index = Math.min(answers.length, questions.length - 1)
  const question = questions[index]
  const points = score(match, answers)
  const opponent = botScore(match, answers.length, duration - seconds)
  const won = earned && points > opponent
  const [before, after] = question.code.split('?')

  useEffect(() => {
    if (done || busy) return
    const timer = setInterval(() => setSeconds(Math.max(0, duration - Math.floor((Date.now() - match.started) / 1000))), 200)
    return () => clearInterval(timer)
  }, [done, busy, match.started])

  async function submit(next) {
    if (busy || done) return
    if (next.length === questions.length) {
      setBusy(true)
      const accepted = await save(language, 'duel', { token: match.token, answers: next })
      if (!accepted) setSeconds(0)
      setEarned(accepted && wins(match, next))
      setBusy(false)
    }
    setAnswers(next)
    if (next.length < questions.length) setChoice(null)
  }

  const result = won ? 'G‘alaba!' : points === opponent ? 'Durang!' : match.name + ' yutdi'
  return <main className="flex min-h-dvh flex-col bg-[#f2fbed] text-[#171e17]">
    <header className="sticky top-0 z-10 border-b border-[#d4dfd0] bg-white px-3 py-4">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
        <Link to="/learn" aria-label="Dueldan chiqish" className="rounded-full bg-[#e6efdf] p-2"><X size={16}/></Link>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold">
          <Swords size={18} color="#006c2c"/> Kod Dueli • 1v1
          <span className={pill}><Timer size={15}/>{'00:' + String(seconds).padStart(2,'0')}</span>
        </div>
        <span className={pill + ' bg-amber-400! whitespace-nowrap'}><Zap size={14}/>+{duelXP} XP</span>
      </div>
    </header>
    <section className="mx-auto w-full max-w-[840px] flex-1 px-4 py-7 lg:py-14">
      <div className={panel + ' flex items-center gap-2 sm:gap-6'}>
        <Player name={name + ' (Siz)'} points={points} detail={answers.length - points + ' ta xato'}/>
        <span className={pill}>VS</span>
        <Player name={match.name} points={opponent} detail={'Bot · ' + match.league + ' ligasi'} bot/>
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <strong className="text-xs text-[#006c2c] uppercase">{index + 1}-raund • {language} duel</strong>
        <div className="flex rounded-full border border-[#bccbbb] bg-[#edf5e9] p-1">
          {Object.keys(duels).map(lang => <button key={lang} disabled={busy} aria-pressed={language === lang}
            onClick={() => change(lang)} className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold aria-pressed:bg-[#006c2c] aria-pressed:text-white">{lang}</button>)}
        </div>
      </div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{question.title}</h1>
      <p className="mt-2 text-[#40503f] sm:text-lg">{question.hint}</p>
      <div className={panel + ' my-6'}>
        <div className="mb-3 flex items-center justify-between text-xs font-bold">
          duel.{language === 'Python' ? 'py' : 'js'}
          <span className={pill + ' text-green-800'}>{index === 2 ? 'Final savol' : index + 1 + '-savol'}</span>
        </div>
        <pre className="whitespace-pre-wrap break-all text-sm leading-7 sm:text-base">{before}{after !== undefined && <span className="rounded-md border border-green-700 bg-green-50 px-2 text-green-800">{question.options[choice] ?? '___'}</span>}{after}</pre>
      </div>
      <div className="grid gap-2">
        {question.options.map((option, i) => {
          const selected = choice === i
          const correct = done && i === question.answer
          const wrong = done && selected && !correct
          const Icon = wrong ? CircleX : selected || correct ? CircleCheck : Circle
          return <button key={option} disabled={busy || done} aria-pressed={selected} onClick={() => setChoice(i)}
            className={'flex items-center gap-4 rounded-[20px] border p-4 text-left enabled:cursor-pointer enabled:hover:border-green-700 ' +
              (wrong ? 'border-red-600 bg-red-50' : selected || correct ? 'border-green-700 bg-[#e6efdf]' : 'border-[#bccbbb] bg-white')}>
            <span className="grid size-8 place-items-center rounded-lg bg-[#e6efdf] text-sm font-bold">{i + 1}</span>
            <code>{option}</code><Icon size={20} className={'ml-auto ' + (wrong ? 'text-red-600' : selected || correct ? 'text-green-800' : '')}/>
          </button>
        })}
      </div>
    </section>
    <footer className="border-t border-[#bccbbb] bg-[#e6efdf] px-4 py-6">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
        <div role="status" className="flex items-center gap-2">
          {done && seconds > 0 && won
            ? <CircleCheck aria-hidden="true" size={36} className="shrink-0 fill-[#006c2c] text-white" />
            : <Trophy className="text-green-800"/>}
          <div><strong className="text-green-800">{done ? (seconds ? result : 'Vaqt tugadi!') : 'Kod dueli'}{earned && ' +' + duelXP + ' XP qo‘lga kiritildi'}</strong>
            <p className="text-sm">{done ? 'Hisob ' + points + ' : ' + opponent + ' • ' + (answers.length - points) + ' ta xato' : 'Raqibdan ko‘proq savolga to‘g‘ri javob bering.'}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
          <button type="button" onClick={() => restart()} disabled={busy}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-[#bccbbb] bg-white px-5 py-3 hover:bg-green-50 disabled:opacity-50">
            <RotateCcw size={16} aria-hidden="true" /> Restart
          </button>
          <Link className="rounded-full border border-[#bccbbb] bg-white px-5 py-3" to="/reyting">Reyting</Link>
          <button disabled={busy || (!done && choice === null)} onClick={() => done ? restart() : submit([...answers, choice])}
            className="cursor-pointer rounded-full bg-[#006c2c] px-6 py-3 text-white hover:bg-green-900 disabled:opacity-50">{busy ? 'Saqlanmoqda…' : done ? 'Qayta o‘ynash' : 'Yuborish'}</button>
        </div>
      </div>
    </footer>
  </main>
}
