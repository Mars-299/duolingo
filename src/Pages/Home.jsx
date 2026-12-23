import { SquareTerminal, Flame, Trophy, CircleCheck } from 'lucide-react'
import { courses } from '../courses'
import Practice from '../Component/Practice'
import owl from '../assets/owl.png'

export default function Home() {
  const logo = (
    <a href="#top" className="flex items-center gap-2 text-lg font-bold">
      <SquareTerminal className="bg-green-800 text-white rounded-lg p-2 size-9" />
      duoling
    </a>
  )
  return (
    <div id="top" className="bg-white text-gray-900 font-sans">
      <header className="max-w-6xl mx-auto px-5 flex flex-wrap items-center justify-between gap-4 py-4">
        {logo}
        <nav className="flex gap-4 text-sm font-semibold">
          <a href="#courses">Yo‘nalishlar</a>
          <a href="#about">Qanday ishlaydi</a>
        </nav>
        <div>
          <button className="mr-3 cursor-pointer font-semibold" onClick={() => document.getElementById('login').showModal()}>Kirish</button>
          <a href="#practice" className="main-button">Boshlash</a>
        </div>
      </header>

      <dialog id="login" className="m-auto max-w-sm rounded-2xl bg-white text-gray-900 p-6 backdrop:bg-black/40">
        <p className="mb-4">Kirish hali mavjud emas.</p>
        <form method="dialog">
          <button className="main-button">Yopish</button>
        </form>
      </dialog>

      <main>
        <section className="bg-green-50">
          <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 items-center gap-10 py-14">
            <div>
              <div className="flex gap-2 text-xs font-semibold">
                <span className="bg-white rounded-full px-3 py-1">Noldan boshlovchilar uchun</span>
                <span className="bg-amber-400 rounded-full px-3 py-1">Kuniga 5 daqiqa</span>
              </div>
              <h1 className="my-5 text-5xl font-bold leading-tight">
                Dasturlashni o‘yin kabi oson o‘rganing
              </h1>
              <p className="mb-6 text-gray-600">
                Python, Web va JavaScript asoslarini o‘zlashtiring. Har kuni qisqa mashqlar bajaring,
                tajriba ballari yig‘ing va ilk loyihangizni yarating.
              </p>
              <div className="flex gap-3">
                <a href="#practice" className="main-button">O‘rganishni boshlash</a>
              </div>
            </div>
            <figure className="max-w-md mx-auto rounded-3xl bg-white p-4 shadow-sm">
              <img className="w-full rounded-2xl" src={owl} alt="Kod yozayotgan boyqush" />
              <figcaption className="mt-3 flex justify-between text-sm font-bold">
                <span>120 XP</span>
                <span className="text-amber-700">7 kunlik seriya</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <Practice />

        <section id="courses" className="bg-green-50">
          <div className="max-w-6xl mx-auto px-5 py-14">
            <h2 className="text-3xl font-bold mb-3">Boshlang‘ich IT yo‘nalishlari</h2>
            <div className="mt-6 grid md:grid-cols-3 gap-5">
              {courses.map(course => (
                <article key={course.id} className="rounded-2xl border border-gray-200 p-5 flex flex-col gap-3 bg-white">
                  <div className="flex justify-between text-green-800">
                    <course.icon /> {course.count} dars
                  </div>
                  <h3 className="text-xl font-bold">{course.courseTitle}</h3>
                  <small>{course.info}</small>
                  <p className="grow text-gray-600">{course.summary}</p>
                  <button
                    className="main-button mt-3 w-full"
                    onClick={() => document.getElementById(course.id).showModal()}
                  >
                    O‘rganishni boshlash
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="max-w-6xl mx-auto px-5 py-14">
          <h2 className="text-3xl font-bold mb-3">Nima uchun duoling ishlaydi?</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-5">
            <article className="rounded-2xl border border-gray-200 p-5 bg-green-50">
              <Flame className="text-green-800" />
              <h3 className="my-3 font-bold text-xl">Kunlik seriya</h3>
              <p>Har kuni atigi 5 daqiqa mashq qiling va uzluksiz o‘rganish odatini shakllantiring.</p>
            </article>

            <article className="rounded-2xl border border-gray-200 p-5 bg-green-50">
              <CircleCheck className="text-green-800" />
              <h3 className="my-3 font-bold text-xl">Tezkor tekshiruv</h3>
              <p>Har bir javobingiz darhol tekshiriladi va xatolaringiz sodda tilda tushuntiriladi.</p>
            </article>

            <article className="rounded-2xl border border-gray-200 p-5 bg-green-50">
              <Trophy className="text-green-800" />
              <h3 className="my-3 font-bold text-xl">XP va reyting</h3>
              <p>Darslarni yakunlab tajriba ballari to‘plang va haftalik ligalarda do‘stlar bilan bellashing.</p>
            </article>
          </div>
        </section>
        {courses.map(course => (
          <dialog key={course.id} id={course.id} className="m-auto max-w-sm rounded-2xl bg-white p-6 text-gray-900 backdrop:bg-black/40">
            <h2 className="text-xl font-bold">{course.lessonTitle} · 1-dars</h2>
            <p className="my-4">{course.explanation}</p>
            <pre className="mb-5 rounded-xl bg-green-50 p-3">{course.code}</pre>
            <form method="dialog">
              <button className="main-button">Yopish</button>
            </form>
          </dialog>
        ))}
      </main>

      <footer className="bg-green-50">
        <div className="max-w-6xl mx-auto px-5 flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
          {logo}
          <span>© 2026 duoling. O‘zbek tilida interaktiv IT ta’lim.</span>
        </div>
      </footer>
    </div>
  )
}
