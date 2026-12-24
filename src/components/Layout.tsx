import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutGrid, ScanLine, Users, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useActiveListId } from '../lib/activeList'

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

export default function Layout() {
  const online = useOnline()
  const { lists } = useHousehold()
  const [activeId] = useActiveListId()
  const navigate = useNavigate()

  const current = lists.filter((l) => !l.archived)
  const target =
    current.find((l) => l.id === activeId) ?? current.find((l) => !l.receiptSaved) ?? current[0]

  const tab = (isActive: boolean) =>
    `flex flex-col items-center justify-center rounded-xl py-1 transition ${
      isActive ? 'text-emerald-600' : 'text-slate-400 hover:text-emerald-600'
    }`

  return (
    <div className="mx-auto flex h-full max-w-md flex-col bg-cream-50 sm:border-x sm:border-slate-200">
      {!online && (
        <div className="flex items-center justify-center gap-1.5 bg-amber-100 px-3 py-1 pt-[max(0.25rem,env(safe-area-inset-top))] text-[11px] font-semibold text-amber-900">
          <WifiOff className="h-3 w-3" /> Offline — changes will sync when you reconnect
        </div>
      )}
      <main className="flex-1 overflow-y-auto px-5 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="screen-animate">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-slate-200/80 bg-white/95 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md">
        <div className="grid grid-cols-3 gap-1">
          <NavLink to="/" end className={({ isActive }) => tab(isActive)}>
            <LayoutGrid className="mb-0.5 h-5 w-5" />
            <span className="text-[10px] font-semibold">Lists</span>
          </NavLink>
          <NavLink
            to={target ? `/list/${target.id}` : '/'}
            onClick={(e) => {
              if (!target) {
                e.preventDefault()
                navigate('/')
              }
            }}
            className={({ isActive }) => tab(isActive)}
          >
            <ScanLine className="mb-0.5 h-5 w-5" />
            <span className="text-[10px] font-semibold">In-Store</span>
          </NavLink>
          <NavLink to="/household" className={({ isActive }) => tab(isActive)}>
            <Users className="mb-0.5 h-5 w-5" />
            <span className="text-[10px] font-semibold">Household</span>
          </NavLink>
        </div>
      </nav>
    </div>
  )
}
