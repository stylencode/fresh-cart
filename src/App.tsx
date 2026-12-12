import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useAuth } from './context/AuthContext'
import { useHousehold } from './context/HouseholdContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import ListPage from './pages/ListPage'
import Catalog from './pages/Catalog'
import Pantry from './pages/Pantry'
import Household from './pages/Household'
import Expenses from './pages/Expenses'
import Landing from './pages/Landing'
import { isStandalone } from './lib/installPrompt'

function Splash() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-600/25">
        <ShoppingBag className="h-8 w-8" />
      </div>
    </div>
  )
}

export default function App() {
  const { user, loading } = useAuth()
  const { ready, household } = useHousehold()
  const { pathname } = useLocation()

  // The landing page is public: it shows whether or not someone is signed in, without waiting for Firebase.
  if (pathname === '/welcome') return <Landing />
  if (loading) return <Splash />
  if (!user) {
    // Visitors who aren't signed in see the welcome page first. The sign-in screen lives at /login,
    // and the installed app (which opens at /) goes straight to sign-in instead of the welcome page.
    if (pathname === '/login' || isStandalone()) return <Login />
    return <Navigate to="/welcome" replace />
  }
  if (!ready) return <Splash />
  if (!household) return <Onboarding />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="list/:id" element={<ListPage />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="pantry" element={<Pantry />} />
        <Route path="household" element={<Household />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
