import { Route, Routes } from 'react-router'
import Learn from './Pages/Learn'
import Home from './Pages/Home'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/learn" element={<Learn />} />
    </Routes>
  )
}
