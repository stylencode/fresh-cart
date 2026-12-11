import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Database, RefreshCw, Share2, Store, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import { PageTitle, cardCls, inputCls, primaryBtn } from '../components/ui'
import { initials, money } from '../lib/util'

export default function Household() {
  const { user, signOut } = useAuth()
  const { household, members, updateSettings, regenerateJoinCode, leaveHousehold } = useHousehold()
  const toast = useToast()
  const [budget, setBudget] = useState('')
  const [newStore, setNewStore] = useState('')

  useEffect(() => {
    if (household) setBudget(String(household.monthlyBudget))
  }, [household?.monthlyBudget]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!household || !user) return null
  const isOwner = household.ownerId === user.uid
  const name = user.displayName || user.email?.split('@')[0] || 'You'

  const saveBudget = () => {
    const n = parseFloat(budget)
    if (!Number.isFinite(n) || n < 10) {
      toast('Enter a monthly budget of at least $10')
      return
    }
    updateSettings({ monthlyBudget: Number(n.toFixed(2)) })
    toast(`Monthly budget set to ${money(n)}`)
  }

  const stores = household.stores

  const addStore = (e: FormEvent) => {
    e.preventDefault()
    const name = newStore.trim()
    if (!name) return
    if (stores.some((s) => s.toLowerCase() === name.toLowerCase())) {
      toast(`${name} is already in your stores`)
      return
    }
    updateSettings({ stores: [...stores, name] })
    setNewStore('')
    toast(`Added ${name}`)
  }

  const removeStore = (name: string) => {
    updateSettings({ stores: stores.filter((s) => s !== name) })
    toast(`Removed ${name}`)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(household.joinCode)
      toast('Join code copied')
    } catch {
      toast(`Join code: ${household.joinCode}`)
    }
  }

  const share = async () => {
    const text = `Join my FreshCart household "${household.name}" with this code: ${household.joinCode}`
    if (navigator.share) {
      try {
        await navigator.share({ text })
      } catch {
        /* cancelled */
      }
    } else {
      void copy()
    }
  }

  return (
    <div className="space-y-4 pt-1">
      <PageTitle title="Household & Settings" subtitle={household.name} />

      <div className={`${cardCls} space-y-3`}>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-sm font-extrabold text-emerald-800">{initials(name)}</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-slate-900">{name}</p>
            <p className="truncate text-[11px] text-slate-500">
              {isOwner ? 'Household Owner' : 'Member'} • {user.email}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2">
          <Link to="/catalog" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-slate-800">
            <Database className="h-3.5 w-3.5 text-emerald-400" /> Catalog
          </Link>
          <Link to="/expenses" className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200/70 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100">
            Expenses →
          </Link>
        </div>
      </div>

      <div className={`${cardCls} space-y-2.5`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-800">Monthly Budget</span>
          <span className="text-[11px] font-semibold text-emerald-700">Current cap: {money(household.monthlyBudget)} / month</span>
        </div>
        <div className="flex items-center gap-2">
          <input className={`${inputCls} flex-1 font-bold`} type="number" inputMode="decimal" min="10" step="10" value={budget} onChange={(e) => setBudget(e.target.value)} />
          <button type="button" onClick={saveBudget} className={primaryBtn}>
            Save
          </button>
        </div>
      </div>

      <form onSubmit={addStore} className={`${cardCls} space-y-2.5`}>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
            <Store className="h-3.5 w-3.5 text-emerald-600" /> Stores
          </span>
          <span className="text-[11px] font-semibold text-slate-400">Shown when you create a list</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {stores.length === 0 && <p className="text-[11px] text-slate-500">No stores yet. Add the ones you shop at.</p>}
          {stores.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-xl border border-emerald-200/70 bg-emerald-50 py-1 pl-2.5 pr-1 text-[11px] font-bold text-emerald-800">
              {s}
              <button type="button" onClick={() => removeStore(s)} aria-label={`Remove ${s}`} className="flex h-5 w-5 items-center justify-center rounded-lg text-emerald-600 hover:bg-rose-100 hover:text-rose-600">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input className={`${inputCls} flex-1`} value={newStore} onChange={(e) => setNewStore(e.target.value)} placeholder="Add a store, e.g. H Mart" maxLength={40} />
          <button type="submit" className={primaryBtn}>
            Add
          </button>
        </div>
      </form>

      <label className={`${cardCls} flex cursor-pointer items-center justify-between gap-3`}>
        <div>
          <p className="text-xs font-extrabold text-slate-800">Enable Home Pantry Module</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Show pantry staples &amp; auto-add low items to new lists</p>
        </div>
        <input
          type="checkbox"
          checked={household.pantryEnabled}
          onChange={(e) => {
            updateSettings({ pantryEnabled: e.target.checked })
            toast(e.target.checked ? 'Home Pantry enabled' : 'Home Pantry disabled')
          }}
          className="h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
        />
      </label>

      <div className={`${cardCls} space-y-2.5`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-800">Household Members</span>
          <span className="text-[10px] font-semibold text-slate-400">Shared lists</span>
        </div>
        <div className="space-y-2">
          {members.map((m) => (
            <div key={m.uid} className="flex items-center gap-2.5 rounded-2xl border border-cream-200 bg-cream-50 px-3 py-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-bold text-emerald-800">{initials(m.name)}</span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-800">
                  {m.name}
                  {m.uid === user.uid ? ' (you)' : ''}
                </p>
                <p className="truncate text-[10px] text-slate-500">{m.role === 'owner' ? 'Owner' : 'Member'}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Join code</p>
          <p className="my-1 text-center font-mono text-xl font-extrabold tracking-[0.25em] text-emerald-900">{household.joinCode}</p>
          <p className="mb-2 text-center text-[10px] text-emerald-800/80">Anyone with this code can join and edit your lists.</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => void copy()} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[11px] font-bold text-emerald-800 shadow-2xs hover:bg-emerald-100">
              <Copy className="h-3.5 w-3.5" /> Copy
            </button>
            <button type="button" onClick={() => void share()} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[11px] font-bold text-emerald-800 shadow-2xs hover:bg-emerald-100">
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
          </div>
          {isOwner && (
            <button
              type="button"
              onClick={() => {
                if (!window.confirm('Create a new join code? The old code will stop working. Existing members stay.')) return
                regenerateJoinCode()
                toast('New join code created')
              }}
              className="mt-2 flex w-full items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-700 hover:underline"
            >
              <RefreshCw className="h-3 w-3" /> Generate a new code
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2 pb-2">
        {!isOwner && (
          <button
            type="button"
            onClick={() => {
              if (!window.confirm('Leave this household? You will lose access to its lists.')) return
              leaveHousehold()
            }}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Leave household
          </button>
        )}
        <button type="button" onClick={() => void signOut()} className="w-full rounded-2xl bg-rose-50 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100">
          Sign Out
        </button>
      </div>
    </div>
  )
}
