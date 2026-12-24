import { duels, duelXP, duration, newMatch, wins } from './duels.js'
import { lessons } from './lessons.js'

export const lessonXP = 20
export const prefix = 'kodquest:python:'

export function today(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
}

export function newDay(state, day = today()) {
  const monday = day - (day + 3) % 7
  if (state.week !== monday) state = { ...state, week: monday, weeklyXP: 0, active: [] }
  if (state.daily.day === day) return state
  return {
    ...state,
    streak: state.lastDay === day - 1 ? state.streak : 0,
    daily: { day, xp: 0, lessons: 0, correct: 0 },
  }
}

export function totalXP(state) {
  // Earlier versions awarded 50 XP once per language.
  const previousXP = Object.keys(state.duelWins ?? {}).length * 50
  return state.completed * lessonXP + previousXP + (state.duelPoints ?? 0)
}

export function badges(state) {
  return [
    ['Ilk qadam', state.completed >= 1, 'Birinchi darsni tugating'],
    ['5 ta dars', state.completed >= 5, '5 ta darsni tugating'],
    ['10+ dars ustasi', state.completed >= 10, '10 ta darsni tugating'],
    ['XP ustasi', totalXP(state) >= 500, '500 XP to‘plang'],
    ['Bir haftalik faollik', state.best >= 7, '7 kun ketma-ket dars bajaring'],
    ['Python ustasi', lessons.length > 0 && state.completed === lessons.length, 'Barcha Python darslarini tugating'],
  ]
}

export function initialProgress(saved) {
  const state = newDay({
    completed: 0, hearts: 5, streak: 0, best: 0, lastDay: null, daily: {}, runs: {},
  })
  if (!saved || !Number.isInteger(saved.completed) || saved.completed < 0 || saved.completed > lessons.length) return state
  state.completed = saved.completed
  if (Number.isInteger(saved.hearts) && saved.hearts >= 0 && saved.hearts <= 5) state.hearts = saved.hearts
  const day = state.daily.day
  if (Number.isInteger(saved.lastDay) && saved.lastDay <= day && Number.isInteger(saved.streak) && saved.streak > 0) {
    state.lastDay = saved.lastDay
    state.best = saved.streak
    if (saved.lastDay >= day - 1) state.streak = saved.streak
    for (let d = saved.lastDay; d >= state.week && d > saved.lastDay - saved.streak; d--) state.active.push(d)
  }
  if (saved.daily?.day === day) {
    for (const key of ['xp', 'lessons', 'correct']) {
      if (Number.isSafeInteger(saved.daily[key]) && saved.daily[key] >= 0) state.daily[key] = saved.daily[key]
    }
  }
  lessons.forEach(({ questions }, index) => {
    const run = saved.runs?.[index + 1]
    if (!run || index > state.completed || !Array.isArray(run.queue)) return
    if (new Set(run.queue).size !== run.queue.length || !run.queue.every(i => Number.isInteger(i) && questions[i])) return
    if (run.selected !== null && (!Number.isInteger(run.selected) || !questions[run.queue[0]]?.options[run.selected])) return
    state.runs[index + 1] = { ...start(index + 1), queue: run.queue, selected: run.selected,
      checked: run.checked === true, errors: Number.isInteger(run.errors) ? run.errors : 0 }
  })
  return state
}

export function start(id) {
  return {
    queue: lessons[id - 1].questions.map((_, i) => i),
    selected: null, checked: false, errors: 0, earned: 0,
  }
}

export function update(state, id, action, option) {
  state = newDay(state)
  if (action === 'startDuel' && Object.hasOwn(duels, id)) {
    return { ...state, match: newMatch(id, state.match, state.completed) }
  }
  if (action === 'duel') {
    const match = state.match
    const answers = option?.answers
    if (!match || match.finished || match.language !== id || match.token !== option?.token ||
        Date.now() - match.started > duration * 1000 ||
        !Array.isArray(answers) || answers.length !== 3 ||
        !answers.every(a => Number.isInteger(a) && a >= 0 && a < 3)) return state
    const won = wins(match, answers)
    const finished = {
      ...state,
      match: { ...match, finished: true },
      duelStats: {
        played: (state.duelStats?.played ?? 0) + 1,
        won: (state.duelStats?.won ?? 0) + Number(won),
      },
    }
    if (!won) return finished
    return {
      ...finished, duelPoints: (state.duelPoints ?? 0) + duelXP,
      weeklyXP: state.weeklyXP + duelXP,
      daily: { ...state.daily, xp: state.daily.xp + duelXP },
    }
  }
  if (!Number.isInteger(id) || !lessons[id - 1] || id > state.completed + 1) return state
  const next = { ...state, daily: { ...state.daily }, runs: { ...state.runs } }
  const run = { ...(state.runs[id] || start(id)) }
  next.runs[id] = run

  if (action === 'finish' && !run.queue.length) {
    delete next.runs[id]
    return next
  }
  if (action === 'restart' && !state.hearts) {
    next.hearts = 5
    next.runs[id] = start(id)
    return next
  }
  const current = run.queue[0]
  const question = lessons[id - 1].questions[current]
  if (!question || !state.hearts) return state
  const correct = run.selected === question.answer

  if (action === 'select' && !run.checked && Number.isInteger(option) && question.options[option]) {
    run.selected = option
  } else if (action === 'check' && !run.checked && run.selected !== null) {
    run.checked = true
    if (!correct) {
      next.hearts--
      run.errors++
    } else {
      next.daily.correct++
      if (run.queue.length === 1) {
        next.daily.lessons++
        if (state.lastDay !== next.daily.day) next.streak++
        next.lastDay = next.daily.day
        next.best = Math.max(next.best, next.streak)
        if (!state.active.includes(next.lastDay)) next.active = [...state.active, next.lastDay]
        if (id > state.completed) {
          next.completed = id
          run.earned = lessonXP
          next.daily.xp += run.earned
          next.weeklyXP += run.earned
        }
      }
    }
  } else if ((action === 'skip' && !run.checked) || (action === 'next' && run.checked)) {
    run.queue = run.queue.slice(1)
    if (!run.checked || !correct) run.queue.push(current)
    run.selected = null
    run.checked = false
  }
  if (next.daily.lessons > state.daily.lessons) {
    const previous = badges(state)
    run.awards = badges(next).filter((badge, i) => badge[1] && !previous[i][1]).map(badge => badge[0])
  }
  return next
}
