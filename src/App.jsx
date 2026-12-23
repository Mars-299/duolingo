import Lesson from './Pages/Lesson'
import Login from './Pages/Login'
import { Route, Routes } from 'react-router'
import Learn from './Pages/Learn'
import Home from './Pages/Home'
import Sidebar from './Pages/Login 2'
import Mashqlar from './Pages/Mashqlar'
import Reyting from './Pages/Reyting'
import Profil from './Pages/Profil'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Home />} />
      <Route path="/learn/:lessonId" element={<Lesson />} />
      <Route element={<Sidebar />}>
        <Route path="/learn" element={<Learn />} />
        <Route path="/mashqlar" element={<Mashqlar />} />
        <Route path="/reyting" element={<Reyting />} />
        <Route path="/profil" element={<Profil />} />
      </Route>
    </Routes>
  )
}
