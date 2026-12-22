# 🚀 KodQuest

## 📢 Jamoa uchun qoidalar

- DaisyUI ulangan.
- Tailwind CSS ulangan.
- React Router o‘rnatilgan.
- BrowserRouter main.jsx ichiga ulangan.
- Component papkasini ochib qo‘yganman.
- Barcha komponentlarni shu papka ichiga yozasizlar.
- Boshqa Component papkasi ochmanglar.
- Pages papkasini ham ochib qo‘yganman.
- Har kim o‘z sahifasini Pages ichiga yozadi.
- Kim nima qilishi Telegram guruhiga tashlangan.

## 📦 O‘rnatilgan kutubxonalar

- React Router
- Tailwind CSS
- DaisyUI
- Axios
- Lucide React
- React Hot Toast
- i18next
- React i18next

## 🔗 React Router

BrowserRouter main.jsx ichiga ulangan.
Qaytadan ulash shart emas.

Sahifalarni App.jsx ichida Routes va Route
orqali chaqiramiz.

```jsx
import { Routes, Route } from "react-router"

import Home from "./Pages/Home"
import Learn from "./Pages/Learn"
import Lesson from "./Pages/Lesson"
import Leaderboard from "./Pages/Leaderboard"

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/lesson/:id" element={<Lesson />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
    </Routes>
  )
}

export default App
```

## 📄 Sahifalar vazifasi

- Home.jsx — Bosh sahifa
- Learn.jsx — Darslar xaritasi
- Lesson.jsx — Test sahifasi
- Leaderboard.jsx — Reyting va profil

## ⚠️ Kod yozish qoidalari

- Har kim o‘ziga berilgan vazifani bajaradi.
- Birovning kodini ruxsatsiz o‘zgartirmaymiz.
- App.jsx va main.jsx fayllarini kelishib o‘zgartiramiz.
- Har kim o‘z sahifasini responsive qiladi.
- Keraksiz console.log larni olib tashlaymiz.
- Yangi kutubxona o‘rnatishdan oldin guruhga yozamiz.
- Dizaynga amal qilamiz.
- Xatolik bo‘lsa Telegram guruhiga yozamiz.

## 💻 Loyihani ishga tushirish

```bash
npm install
npm run dev
```

## 🌿 Har kim o‘ziga branch ochadi

```bash
git switch main
git pull origin main
git switch -c ismingiz
```

## 📤 GitHub'ga yuborish

```bash
git add .
git commit -m "Bajarilgan ish nomi"
git push -u origin ismingiz
```

## 🐺 MUHIM

Hamma o‘z branchiga push qiladi.
Ish tugagach Pull Request ochiladi.
O‘zboshimchalik bilan merge qilmaymiz.

Main'ga push qilganlarni itaraman 🐺