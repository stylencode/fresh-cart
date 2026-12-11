import { useState, type FormEvent } from 'react'
import { Home, KeyRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import { inputCls, primaryBtn } from '../components/ui'

export default function Onboarding() {
  const { user, signOut } = useAuth()
  const { createHousehold, joinHousehold } = useHousehold()
  const toast = useToast()
  const [tab, setTab] = useState<'create' | 'join'>('create')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!navigator.onLine) {
      setError('You need an internet connection to set up a household.')
      return
    }
    setBusy(true)
    try {
      if (tab === 'create') {
        await createHousehold(name || `${user?.displayName?.split(' ')[0] ?? 'My'} Household`)
        toast('Household created')
      } else {
        await joinHousehold(code)
        toast('Joined household')
      }
    } catch (err) {
      const e2 = err as { code?: string; message?: string }
      setError(
        e2.code === 'permission-denied'
          ? 'That join code was not accepted. Ask for a fresh code and try again.'
          : (e2.message ?? 'Something went wrong. Please try again.'),
      )
    } finally {
      setBusy(false)
    }
  }

  const tabCls = (active: boolean) =>
    `rounded-xl py-2 text-xs transition-all ${active ? 'bg-white font-bold text-emerald-700 shadow-sm' : 'font-semibold text-slate-500'}`

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-between px-5 pb-6 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="screen-animate">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Welcome{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''} 👋</h1>
        <p className="mt-1 text-xs text-slate-500">
          Lists, catalog and pantry are shared by a household. Start a new one, or join one with a code from a family member.
        </p>

        <div className="mb-4 mt-6 grid grid-cols-2 rounded-2xl bg-cream-200/80 p-1">
          <button type="button" className={tabCls(tab === 'create')} onClick={() => setTab('create')}>
            Create household
          </button>
          <button type="button" className={tabCls(tab === 'join')} onClick={() => setTab('join')}>
            Join with code
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          {tab === 'create' ? (
            <>
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <Home className="h-4 w-4 text-emerald-600" /> Name your household
              </div>
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. The Lin Family" maxLength={40} />
              <p className="text-[11px] text-slate-500">You&apos;ll get a join code to share afterwards. A starter catalog of 12 groceries is added for you.</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <KeyRound className="h-4 w-4 text-emerald-600" /> Enter your join code
              </div>
              <input
                className={`${inputCls} text-center font-mono text-base uppercase tracking-[0.25em]`}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ABCD2345"
                maxLength={9}
                autoCapitalize="characters"
                autoComplete="off"
                required
              />
              <p className="text-[11px] text-slate-500">Ask the household owner for the code. It&apos;s in Household → Join code.</p>
            </>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || (tab === 'join' && code.trim().length < 6)} className={`${primaryBtn} w-full`}>
            {busy ? 'Working…' : tab === 'create' ? 'Create household' : 'Join household'}
          </button>
        </form>
      </div>

      <button type="button" onClick={() => void signOut()} className="mt-6 text-center text-[11px] font-semibold text-slate-400 hover:text-slate-600">
        Signed in as {user?.email} · Sign out
      </button>
    </div>
  )
}
