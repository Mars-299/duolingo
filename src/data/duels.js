import { lessons } from './lessons.js'

export const duels = {
  Python: [
    { title: 'Ekranga matn chiqaring', hint: '“Salom” so‘zini chiqaradigan funksiyani tanlang.', code: 'xabar = "Salom"\n?(xabar)', options: ['echo', 'print', 'write'], answer: 1 },
    { title: 'Ro‘yxat uzunligini toping', hint: 'Uchta element borligini qaytaradigan ifodani tanlang.', code: 'sonlar = [2, 4, 6]\nprint(?)', options: ['sum(sonlar)', 'sonlar[1]', 'len(sonlar)'], answer: 2 },
    { title: 'Ro‘yxatning oxirgi elementini oling', hint: 'tillar ro‘yxatidan "JS" qiymatini chiqaradigan qatorni tanlang.', code: 'tillar = ["HTML", "Python", "JS"]\nprint(?)', options: ['tillar[-1]', 'tillar[3]', 'tillar.last()'], answer: 0 },
    { title: 'Darajaga oshiring', hint: '2 ning kubi 8 bo‘lsin.', code: 'print(2 ? 3)', options: ['*', '**', '//'], answer: 1 },
    { title: 'Matnni o‘zgartiring', hint: 'SALOM natijasini oling.', code: 'print("salom".?())', options: ['lower', 'upper', 'title'], answer: 1 },
    { title: 'Qoldiqni hisoblang', hint: '17 ni 5 ga bo‘lgandagi qoldiqni toping.', code: 'print(17 ? 5)', options: ['%', '/', '**'], answer: 0 },
    { title: 'Element qo‘shing', hint: 'Ro‘yxat oxiriga 7 ni qo‘shing.', code: 'a = [1, 2]\na.?(7)', options: ['push', 'add', 'append'], answer: 2 },
    { title: 'Sonni aylantiring', hint: 'Matnni butun songa aylantiring.', code: 'print(?("12") + 1)', options: ['str', 'int', 'list'], answer: 1 },
    { title: 'Siklni tugating', hint: 'Siklni darhol to‘xtating.', code: 'for i in range(5):\n    print(i)\n    ?', options: ['break', 'continue', 'pass'], answer: 0 },
    ...lessons.flatMap((lesson, lessonIndex) => lesson.questions.map(question => ({
      lessonIndex,
      title: question.text,
      hint: lesson.title,
      code: question.code.replace(/_{2,}/, '?'),
      options: question.options,
      answer: question.answer,
    }))),
  ],
  JavaScript: [
    { title: 'Konsolga matn chiqaring', hint: '“Salom” so‘zini konsolga yozadigan usulni tanlang.', code: 'const xabar = "Salom";\n?(xabar);', options: ['console.log', 'console.read', 'console.show'], answer: 0 },
    { title: 'Massiv uzunligini toping', hint: 'Elementlar sonini qaytaradigan xususiyatni tanlang.', code: 'const sonlar = [2, 4, 6];\nconsole.log(sonlar.?);', options: ['size', 'length', 'count'], answer: 1 },
    { title: 'Oxirgi elementni oling', hint: 'Massivdan "JS" qiymatini chiqaradigan ifodani tanlang.', code: 'const tillar = ["HTML", "Python", "JS"];\nconsole.log(?);', options: ['tillar[3]', 'tillar[-1]', 'tillar.at(-1)'], answer: 2 },
    { title: 'Element qo‘shing', hint: 'Massiv oxiriga 7 ni qo‘shing.', code: 'const a = [1, 2];\na.?(7);', options: ['pop', 'push', 'shift'], answer: 1 },
    { title: 'Matnni o‘zgartiring', hint: 'SALOM natijasini oling.', code: 'console.log("salom".?());', options: ['upper', 'toLowerCase', 'toUpperCase'], answer: 2 },
    { title: 'Qoldiqni toping', hint: '17 ni 5 ga bo‘lgandagi qoldiqni toping.', code: 'console.log(17 ? 5);', options: ['%', '/', '**'], answer: 0 },
    { title: 'Qat’iy taqqoslang', hint: 'Tur va qiymat tengligini tekshiring.', code: 'console.log(5 ? "5");', options: ['==', '=', '==='], answer: 2 },
    { title: 'Funksiya natijasi', hint: 'Funksiyadan sonning kvadratini qaytaring.', code: 'function square(x) { ? x * x; }', options: ['yield', 'return', 'break'], answer: 1 },
    { title: 'Pastga yaxlitlang', hint: 'Eng yaqin kichik butun sonni oling.', code: 'console.log(Math.?(4.9));', options: ['floor', 'ceil', 'round'], answer: 0 },
  ],
}

export const duelXP = 5

const bots = [
  ['Sardor_JS', 'Zumrad', 0.72], ['Malika_Py', 'Oltin', 0.64],
  ['AzizDev', 'Olmos', 0.84], ['Zilola_Code', 'Kumush', 0.55],
  ['Bekzod_IT', 'Yoqut', 0.78], ['Nodira_Web', 'Safir', 0.68],
]

export const duration = 30

export function newMatch(language, previous, completed = 0) {
  const available = duels[language].map((_, i) => i)
    .filter(i => !previous?.history[language]?.includes(i))
  const pick = items => items.splice(Math.floor(Math.random() * items.length), 1)[0]
  const ids = []
  if (language === 'Python') {
    const current = Math.min(completed, lessons.length - 1)
    const candidates = available.filter(i => duels.Python[i].lessonIndex === current)
    if (candidates.length) {
      const id = pick(candidates)
      available.splice(available.indexOf(id), 1)
      ids.push(id)
    }
  }
  while (ids.length < 3) ids.push(pick(available))
  const [name, league, accuracy] = pick(bots.filter(([name]) => name !== previous?.name))
  const rounds = ids.map((id, i) => ({
    id, time: i * 9 + 4 + Math.floor(Math.random() * 5),
    correct: Math.random() < accuracy,
  }))
  if (!rounds.some(round => round.correct)) rounds[0].correct = true
  return {
    language, name, league, rounds, history: { ...previous?.history, [language]: ids },
    started: Date.now(), token: crypto.randomUUID(),
  }
}

export function score(match, answers) {
  return match.rounds.filter(({ id }, i) => answers[i] === duels[match.language][id].answer).length
}

export function botScore(match, answered, elapsed) {
  return match.rounds.filter((round, i) => round.correct && (i < answered || elapsed >= round.time)).length
}

export function wins(match, answers) {
  const points = score(match, answers)
  return points >= 2 && points > botScore(match, 3, duration)
}
