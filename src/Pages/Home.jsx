import { watchAccount, logoutAccount } from '../firebase'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { SquareTerminal, Globe, CodeXml, Flame, Trophy, Play, Star, Zap, CircleCheck } from 'lucide-react'
import Practice from '../Component/Practice'
import owl from '../assets/owl.png'

const courses = [
  {
    name: 'Python',
    icon: SquareTerminal,
    id: 'python',
    courseTitle: 'Python asoslari',
    info: 'Noldan boshlash · +450 XP',
    summary: 'O‘zgaruvchilar, shartlar, sikllar va oddiy Telegram bot mantig‘ini bosqichma-bosqich o‘rganing.',
    lessonTitle: 'Python',
    explanation: 'print() funksiyasi matnni ekranga chiqaradi.',
    code: 'print("Salom!")',

    count: 24,
    title: 'Python: Birinchi buyruq',
    description: 'Python dunyodagi eng tushunarli dasturlash tillaridan biri. Ekranga matn chiqarishdan boshlang va mantiqiy fikrlashni shakllantiring.',
    question: 'Ekranga “Salom, duolingo!” matnini chiqarish uchun qaysi kod to‘g‘ri?',
    options: ['print("Salom, duolingo!")', 'echo("Salom, duolingo!")', 'write "Salom, duolingo!"'],
    correct: 0,
  },
  {
    name: 'Web (HTML/CSS)',
    icon: Globe,
    id: 'web',
    courseTitle: 'Web (HTML & CSS)',
    info: 'Amaliy · +360 XP',
    summary: 'Veb-sahifa tuzish, ranglar va zamonaviy Flexbox tartibini yaratishni amalda mashq qiling.',
    lessonTitle: 'HTML',
    explanation: 'h1 tegi sahifaning asosiy sarlavhasini belgilaydi.',
    code: '<h1>Salom!</h1>',

    count: 18,
    title: 'HTML: Birinchi sarlavha',
    description: 'HTML teglari sahifa tuzilishini belgilaydi. Birinchi sahifangizga asosiy sarlavha qo‘shing.',
    question: 'Qaysi kod eng yuqori darajadagi sarlavha yaratadi?',
    options: ['<p>Salom!</p>', '<h1>Salom!</h1>', '<h2>Salom!</h2>'],
    correct: 1,
  },
  {
    name: 'JavaScript',
    icon: CodeXml,
    id: 'javascript',
    courseTitle: 'JavaScript',
    info: 'Interaktiv · +400 XP',
    summary: 'Funksiyalar, massivlar va tugmalarga jon kirituvchi haqiqiy brauzer skriptlarini yozing.',
    lessonTitle: 'JavaScript',
    explanation: 'console.log() matnni brauzer konsoliga chiqaradi.',
    code: 'console.log("Salom!")',

    count: 20,
    title: 'JavaScript: Birinchi xabar',
    description: 'JavaScript yordamida sahifani interaktiv qiling. Avval brauzer konsoliga xabar chiqarib ko‘ring.',
    question: 'Qaysi kod brauzer konsoliga “Salom!” deb yozadi?',
    options: ['alert("Salom!")', 'document.write("Salom!")', 'console.log("Salom!")'],
    correct: 2,
  },
]

export default function Home() {
  const [name, setName] = useState('')
  useEffect(() => watchAccount(setName), [])

  async function logout() {
    await Promise.allSettled([
      logoutAccount(),
      fetch('/api/auth/logout', {method:'POST', headers:{'Content-Type':'application/json'}}),
    ])
    window.location.reload()
  }

  const logo = (
    <a href="#top" className="flex items-center gap-2 text-lg font-bold">
      <SquareTerminal className="bg-green-800 text-white rounded-lg p-2 size-9" />
      duolingo
    </a>
  )
  return (
    <div id="top" className="bg-white text-gray-900 font-sans">
      <header className="sticky top-0 z-30 border-b border-[#bccbbb] bg-white">
        <div className="max-w-6xl mx-auto px-5 flex flex-wrap items-center justify-between gap-3 py-3">
          {logo}
          <nav aria-label="Bosh sahifa bo‘limlari" className="order-last flex w-full justify-between gap-2 text-xs font-bold sm:justify-center sm:gap-7 sm:text-sm lg:order-none lg:w-auto [&>a]:transition-colors [&>a:hover]:text-green-700">
            <a href="#courses">Yo‘nalishlar</a>
            <a href="#practice">Jonli mashq</a>
            <a href="#about">Qanday ishlaydi</a>
          </nav>
          <div>
            {name ? (
              <button className="mr-3 max-w-40 truncate align-middle cursor-pointer font-semibold" onClick={logout}>{name} · Chiqish</button>
            ) : (
              <Link to="/login" className="header-action mr-3 inline-block rounded-full border border-[#bccbbb] px-3 sm:px-6 py-2 text-sm font-bold">Login</Link>
            )}
            <a href="#practice" className="inline-block cursor-pointer rounded-full bg-green-800 px-3 sm:px-5 py-2 text-center text-sm font-bold text-white hover:bg-green-900">Boshlash</a>
          </div>
        </div>
      </header>

      <main className="page-home [&>section[id]]:scroll-mt-44 sm:[&>section[id]]:scroll-mt-32 lg:[&>section[id]]:scroll-mt-20">
        <section className="bg-green-50">
          <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-[1.4fr_1fr] items-center gap-10 py-16">
            <div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="flex items-center gap-1 border border-[#bccbbb] bg-white rounded-full px-3 py-1"><Zap size={13} fill="currentColor" className="text-green-800"/>Noldan boshlovchilar uchun</span>
                <span className="flex items-center gap-1 bg-amber-400 rounded-full px-3 py-1"><Flame size={13}/>Kuniga 5 daqiqa</span>
              </div>
              <h1 className="my-5 text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                Dasturlashni o‘yin <br className="hidden lg:block"/>kabi oson o‘rganing
              </h1>
              <p className="mb-6 text-gray-600">
                Python, Web va JavaScript asoslarini o‘zlashtiring. Har kuni qisqa mashqlar bajaring,
                tajriba ballari yig‘ing va ilk loyihangizni yarating.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/learn" className="inline-block cursor-pointer rounded-full bg-green-800 px-5 py-3 text-center text-sm font-bold text-white hover:bg-green-900">O‘rganishni boshlash</Link>
                <a href="#practice" className="inline-flex items-center gap-2 rounded-full border border-[#bccbbb] bg-white px-5 py-3 text-sm font-bold hover:bg-green-100">
                  <Play size={16} className="text-green-800" /> Darsni sinab ko‘rish
                </a>
              </div>
            </div>
            <figure className="max-w-md mx-auto rounded-3xl border border-[#bccbbb] bg-white p-4">
              <img className="w-full rounded-2xl" src={owl} alt="Kod yozayotgan boyqush" />
              <figcaption className="mt-3 flex items-center justify-between gap-2 text-sm font-bold">
                <span className="flex items-center gap-2">
                  <Star size={30} className="rounded-full bg-green-100 p-1.5 text-green-800" />
                  <span>120 XP<small className="block text-xs">Bugungi maqsad</small></span>
                </span>
                <span className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs"><Flame size={13}/>7 kunlik seriya</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <Practice courses={courses} />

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
                    className="inline-block cursor-pointer rounded-full bg-green-800 px-5 py-3 text-center text-sm font-bold text-white hover:bg-green-900 mt-3 w-full"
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
          <h2 className="text-3xl font-bold mb-3">Nima uchun duolingo ishlaydi?</h2>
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
              <button className="inline-block cursor-pointer rounded-full bg-green-800 px-5 py-3 text-center text-sm font-bold text-white hover:bg-green-900">Yopish</button>
            </form>
          </dialog>
        ))}
      </main>

      <footer className="bg-green-50">
        <div className="max-w-6xl mx-auto px-5 flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
          {logo}
          <span>© 2026 duolingo. O‘zbek tilida interaktiv IT ta’lim.</span>
        </div>
      </footer>
    </div>
  )
}
