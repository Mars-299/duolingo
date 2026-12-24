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





## 👨‍💻 Bilol tomonidan bajarilgan ishlar

**Branch:** bilol-legenda

### 📚 O‘rganish
- Python dasturlash bo‘yicha interaktiv darslar yaratildi.
- Darslarni bosqichma-bosqich ochish tizimi qo‘shildi.
- Savollar va javoblarni tekshirish funksiyasi yaratildi.
- To‘g‘ri javob berilganda progress oshishi qo‘shildi.
- Noto‘g‘ri javob berilganda yurak kamayishi qo‘shildi.
- Darslarni yakunlaganda XP berish tizimi yaratildi.

### 👤 Profil
- Foydalanuvchi ma’lumotlarini avtomatik chiqarish.
- Ism va username tahrirlash imkoniyati.
- Kunlik seriya va jami XP statistikasi.
- Tugatilgan darslar hisobi.
- Haftalik faollik va yutuqlar tizimi.
- Yo‘nalishlar bo‘yicha progress ko‘rsatkichlari.

### 🏆 Reyting
- Shaxsiy haftalik reyting sahifasi yaratildi.
- XP ballarining animatsiya bilan oshishi qo‘shildi.
- Foydalanuvchining shaxsiy natijalari va yutuqlari.
- Haftalik statistikalarni hisoblash.

### 🔐 Login va Sidebar
- Login orqali O‘rganish sahifasiga yo‘naltirish.
- Sidebar menyusi va sahifalararo navigatsiya.
- Foydalanuvchi ismini avtomatik chiqarish.
- Akkauntdan chiqish (Logout) funksiyasi.

### 💾 Qo‘shimcha ishlar
- Foydalanuvchi natijalarini saqlash tizimi.
- Refresh qilinganda progressni tiklash.
- Telefon, planshet va kompyuter uchun responsive dizayn.

### 🛠 Ishlatilgan texnologiyalar
- React.js
- Tailwind CSS
- React Router
- Lucide React
- JavaScript

### ✅ Build natijasi
- 14 ta fayl o‘zgartirildi.
- 1151 ta yangi kod qatori qo‘shildi.
- 25 ta kod qatori olib tashlandi.
- Production build muvaffaqiyatli yakunlandi.