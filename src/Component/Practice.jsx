import { useState } from 'react'

export default function Practice({ courses }) {
  const [course, setCourse] = useState(courses[0])
  const [answer, setAnswer] = useState(null)
  const correct = answer === course.correct

  function chooseCourse(item) {
    setCourse(item)
    setAnswer(null)
  }

  function answerStyle(index) {
    if (answer !== index) return 'border-gray-200 bg-green-50 hover:bg-green-100'
    if (correct) return 'border-green-700 bg-green-100'
    return 'border-red-500 bg-red-50'
  }

  return (
    <section id="practice" className="max-w-6xl mx-auto px-5 py-14">
      <h2 className="text-3xl font-bold mb-2">Qaysi yo‘nalishdan boshlaysiz?</h2>
      <p className="text-gray-600">Yo‘nalishni tanlang va birinchi interaktiv mashqni hoziroq sinab ko‘ring.</p>
      <div className="mt-8 mb-6 flex flex-wrap w-fit rounded-3xl border border-gray-200 bg-green-50 p-1">
        {courses.map(item => (
          <button key={item.name} aria-pressed={course === item}
            onClick={() => chooseCourse(item)}
            className="flex items-center gap-2 cursor-pointer rounded-full px-6 py-3 text-sm font-bold hover:bg-green-100 aria-pressed:bg-green-800 aria-pressed:text-white">
            <item.icon size={16} />{item.name}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-[1fr_1.45fr] items-center gap-8 rounded-2xl border border-gray-200 bg-green-50 p-4 md:p-8">
        <div>
          <div className="flex gap-2 text-xs font-bold">
            <span className="rounded-full bg-white px-3 py-1">1-dars · {course.count} darsdan</span>
            <span className="rounded-full bg-amber-400 px-3 py-1">+15 XP</span>
          </div>
          <h3 className="my-4 text-2xl font-bold">{course.title}</h3>
          <p className="text-sm leading-relaxed text-gray-600">{course.description}</p>
        </div>
        <div className="min-w-0 rounded-2xl bg-white border border-gray-200 p-6">
          <fieldset className="min-w-0">
            <legend className="mb-2 font-semibold">Savol: {course.question}</legend>
            {course.options.map((option, index) => (
              <label key={option} className={`mt-2 flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm ${answerStyle(index)}`}>
                <code className="break-all">{option}</code>
                <input type="radio" name="practice" checked={answer === index}
                  onChange={() => setAnswer(index)} className="accent-green-800" />
              </label>
            ))}
          </fieldset>
          <div role="status" className="mt-3 min-h-6 font-semibold">
            {correct && <p className="text-green-800">To‘g‘ri! +15 XP</p>}
            {answer !== null && !correct && <p className="text-red-700">Xato. Yana urinib ko‘ring.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
