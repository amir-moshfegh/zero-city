import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import { useAuth } from './store/authStore'
import { useEffect } from 'react'
import { useGame } from './store/gameStore'
import AuthPages from './pages/auth/AuthPages'
import Dashboard from './pages/Dashboard'
import CityMap from './pages/CityMap'
import Missions from './pages/Missions'
import CityManagement from './pages/CityManagement'
import Buildings from './pages/Buildings'
import Citizens from './pages/Citizens'
import LanguageLearning from './pages/LanguageLearning'
import Achievements from './pages/Achievements'
import Reports from './pages/Reports'
import SettingsPage from './pages/Settings'
import About from './pages/About'
import Profile from './pages/Profile'

function RequireAuth({ children }: { children: JSX.Element }) {
  const uid = useAuth((s) => s.currentUserId)
  const hydrate = useGame((s) => s.hydrate)
  useEffect(() => {
    if (uid) hydrate(uid)
  }, [uid, hydrate])
  if (!uid) return <Navigate to="/auth/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/auth/*" element={<AuthPages />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="city-map" element={<CityMap />} />
        <Route path="missions" element={<Missions />} />
        <Route path="management" element={<CityManagement />} />
        <Route path="buildings" element={<Buildings />} />
        <Route path="citizens" element={<Citizens />} />
        <Route path="language" element={<LanguageLearning />} />
        <Route path="achievements" element={<Achievements />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<About />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
