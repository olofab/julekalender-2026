import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Calendar } from './components/Calendar'
import { ProfilePicker } from './components/ProfilePicker'

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<ProfilePicker />} />
          <Route path="/andreas" element={<Calendar key="andreas" profil="andreas" />} />
          <Route path="/sofie" element={<Calendar key="sofie" profil="sofie" />} />
          <Route path="/julie" element={<Calendar key="julie" profil="julie" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MotionConfig>
    </BrowserRouter>
  )
}
