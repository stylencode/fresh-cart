import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Archive, ArchiveRestore, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import ProductAvatar from '../components/ProductAvatar'
import { Empty, inputCls, primaryBtn } from '../components/ui'
import { useActiveListId } from '../lib/activeList'
import { DEFAULT_STORES, formatDate, formatMonth, greeting, initials, listSpend, listTotals, money, monthKey, todayIso } from '../lib/util'
import type { ShoppingList } from '../lib/types'

/** Months that have lists, newest first. */
const monthsOf = (lists: ShoppingList[]) => [...new Set(lists.map((l) => monthKey(l.date)))].sort().reverse()

const pagerBtn = 'flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition hover:bg-slate-100 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent'

export default function Dashboard() {
  const { user } = useAuth()
  const { household, lists, pantry, productMap, createList, setListArchived, deleteList } = useHousehold()
  const toast = useToast()
  const navigate = useNavigate()
  const [activeId, setActiveId] = useActiveListId()

  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [store, setStore] = useState('')
  const [date, setDate] = useState(todayIso())
  const [busy, setBusy] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const [monthPick, setMonthPick] = useState<string | null>(null)

  const name = user?.displayName || user?.email?.split('@')[0] || 'there'
  const pantryOn = household?.pantryEnabled ?? true
  const storeOptions = [...(household?.stores?.length ? household.stores : DEFAULT_STORES), 'Other']

  const { spent, itemsLeft } = useMemo(() => {
    const thisMonth = monthKey(todayIso())
    let spent = 0
    let itemsLeft = 0
    for (const l of lists) {
      if (l.receiptSaved) {
        if (monthKey(l.date) === thisMonth) spent += listSpend(l, productMap)
      } else if (!l.archived) {
        itemsLeft += listTotals(l, productMap).unchecked
      }
    }
    return { spent, itemsLeft }
  }, [lists, productMap])

  // Open lists always show. Completed ones are paged by month, newest month first.
  const current = lists.filter((l) => !l.archived)
  const archived = lists.filter((l) => l.archived)
  const openLists = current.filter((l) => !l.receiptSaved)
  const completed = current.filter((l) => l.receiptSaved)
  const months = monthsOf(completed)
  const month = monthPick && months.includes(monthPick) ? monthPick : months[0]
  const monthIndex = months.indexOf(month)
  const monthLists = completed.filter((l) => monthKey(l.date) === month)
  const archivedMonths = monthsOf(archived)

  const lowCount = pantry.filter((p) => p.status === 'Running Low').length
  const outCount = pantry.filter((p) => p.status === 'Out of Stock').length
  const autoAddCount = lowCount + outCount

  const openList = (id: string) => {
    setActiveId(id)
    navigate(`/list/${id}`)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setBusy(true)
    try {
      const id = createList({
        title: title.trim(),
        store: store || storeOptions[0] || '',
        date: date || todayIso(),
      })
      setOpen(false)
      setTitle('')
      toast(
        pantryOn
          ? autoAddCount > 0
            ? `Created "${title.trim()}" • added ${autoAddCount} low/out pantry items`
            : `Created "${title.trim()}"`
          : `Created "${title.trim()}"`,
      )
      openList(id)
    } catch {
      toast('Could not create the list. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const remove = (e: React.MouseEvent, id: string, listTitle: string) => {
    e.stopPropagation()
    if (!window.confirm(`Delete "${listTitle}"? This can't be undone.`)) return
    deleteList(id)
    toast(`Deleted "${listTitle}"`)
  }

  const archive = (e: React.MouseEvent, list: ShoppingList) => {
    e.stopPropagation()
    setListArchived(list.id, !list.archived)
    toast(list.archived ? `Restored "${list.title}"` : `Archived "${list.title}"`)
  }

  const renderCard = (list: ShoppingList) => {
    const { totalEst, unchecked, count } = listTotals(list, productMap)
    const selected = list.id === activeId
    const thumbs = Object.keys(list.items)
      .map((pid) => productMap.get(pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 3)
    return (
      <div
        key={list.id}
        role="button"
        tabIndex={0}
        onClick={() => openList(list.id)}
        onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && openList(list.id)}
        className={`cursor-pointer rounded-3xl border p-3.5 shadow-2xs transition hover:shadow-md ${
          list.receiptSaved
            ? selected
              ? 'border-amber-400 bg-amber-50/90 ring-2 ring-amber-400/20'
              : 'border-amber-200/90 bg-amber-50/70 hover:border-amber-300'
            : selected
              ? 'border-emerald-400 bg-white ring-2 ring-emerald-500/15'
              : 'border-slate-200/80 bg-white hover:border-emerald-300'
        }`}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{list.store}</span>
              <span className="text-[10px] font-medium text-slate-400">{formatDate(list.date)}</span>
              {list.receiptSaved && <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">Completed</span>}
            </div>
            <h3 className="mt-1 truncate text-sm font-extrabold text-slate-900">{list.title}</h3>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={(e) => archive(e, list)}
              aria-label={`${list.archived ? 'Restore' : 'Archive'} ${list.title}`}
              title={list.archived ? 'Restore' : 'Archive'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 transition hover:bg-emerald-100 hover:text-emerald-700"
            >
              {list.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => remove(e, list.id, list.title)}
              aria-label={`Delete ${list.title}`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-2">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {thumbs.map((p) => (
                <span key={p.id} className="rounded-full border-2 border-white">
                  <ProductAvatar product={p} size="h-7 w-7 !rounded-full" emojiSize="text-xs" />
                </span>
              ))}
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {count} {count === 1 ? 'item' : 'items'}
              {!list.receiptSaved && unchecked > 0 ? ` • ${unchecked} left` : ''}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs font-extrabold text-emerald-700">
              {money(list.receiptSaved && list.actualSpend != null ? list.actualSpend : totalEst)}
            </span>
          </div>
        </div>
      </div>
    )
  }

  const budget = household?.monthlyBudget ?? 500
  const overBudget = spent > budget

  return (
    <div className="pt-1">
      <div className="mb-4 flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{greeting()}</p>
          <h1 className="truncate text-xl font-extrabold tracking-tight text-slate-900">{name} 👋</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/household')}
          title="Household"
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-100 text-sm font-bold text-emerald-800 shadow-sm hover:bg-emerald-200"
        >
          {initials(name)}
        </button>
      </div>

      <div className="relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 p-4 text-white shadow-lg shadow-emerald-600/20">
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
        <div className="relative z-10 flex items-stretch justify-between gap-3">
          <div className="flex min-w-0 flex-col justify-between py-0.5">
            <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">Monthly Budget</span>
            <h2 className="my-1 text-xl font-extrabold leading-snug">
              {money(spent)} <span className={`text-xs font-medium ${overBudget ? 'text-rose-200' : 'text-emerald-100'}`}>/ {money(budget)}</span>
            </h2>
            <p className="text-[11px] text-emerald-100">
              {current.length} {current.length === 1 ? 'list' : 'lists'} • {itemsLeft} {itemsLeft === 1 ? 'item' : 'items'} left
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(pantryOn ? '/pantry' : '/household')}
            title={pantryOn ? 'Open Home Pantry' : 'Pantry is off — open Household to enable it'}
            className={`relative flex min-h-[104px] w-28 shrink-0 flex-col items-center justify-between gap-1 rounded-2xl bg-white/15 px-3 py-2.5 backdrop-blur-sm transition hover:bg-white/25 active:scale-95 ${pantryOn ? '' : 'opacity-60'}`}
          >
            <div className="flex items-center gap-1">
              {pantryOn && lowCount > 0 && (
                <span className="flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-extrabold text-slate-950" title="Running low">
                  {lowCount}
                </span>
              )}
              {pantryOn && outCount > 0 && (
                <span className="flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white" title="Out of stock">
                  {outCount}
                </span>
              )}
              {(!pantryOn || (lowCount === 0 && outCount === 0)) && <span className="h-[19px]" />}
            </div>
            <span className="my-0.5 text-4xl leading-none">🧺</span>
            <span className="text-xs font-extrabold tracking-wide">Pantry</span>
          </button>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-800">{showArchived ? 'Archived Lists' : 'Your Lists'}</h2>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => setShowArchived((v) => !v)} aria-pressed={showArchived} className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${showArchived ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}>
            <Archive className="h-3.5 w-3.5" /> {showArchived ? 'Back to lists' : `Archived${archived.length > 0 ? ` (${archived.length})` : ''}`}
          </button>
          {!showArchived && (
            <button type="button" onClick={() => setOpen((o) => !o)} className={`${primaryBtn} py-2`}>
              <Plus className="h-3.5 w-3.5" /> New List
            </button>
          )}
        </div>
      </div>

      {open && !showArchived && (
        <form onSubmit={submit} className="mb-4 space-y-2.5 rounded-2xl border border-emerald-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">Create New Shopping List</span>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-slate-400 hover:text-slate-600" aria-label="Close">
              ✕
            </button>
          </div>
          <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sunday Brunch Prep" autoFocus required />
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">Store</span>
              <select className={inputCls} value={store || storeOptions[0] || ''} onChange={(e) => setStore(e.target.value)}>
                {storeOptions.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">List Date</span>
              <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
          </div>
          <p className={`rounded-xl border px-2.5 py-1.5 text-[10px] font-medium ${pantryOn ? 'border-emerald-200/70 bg-emerald-50 text-emerald-700' : 'border-slate-200/80 bg-slate-100 text-slate-600'}`}>
            {pantryOn
              ? autoAddCount > 0
                ? `Pantry on: will auto-add ${autoAddCount} low/out-of-stock ${autoAddCount === 1 ? 'item' : 'items'}.`
                : 'Pantry on: nothing is low or out of stock right now.'
              : 'Pantry off: new lists start empty.'}
          </p>
          <button type="submit" disabled={busy} className={`${primaryBtn} w-full`}>
            {busy ? 'Creating…' : 'Create List'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {showArchived ? (
          archivedMonths.length === 0 ? (
            <Empty title="No archived lists" hint="Tap the archive icon on a list to move it here." />
          ) : (
            archivedMonths.map((m) => (
              <div key={m} className="space-y-3">
                <h3 className="px-0.5 text-xs font-extrabold text-slate-600">{formatMonth(m)}</h3>
                {archived.filter((l) => monthKey(l.date) === m).map(renderCard)}
              </div>
            ))
          )
        ) : (
          <>
            {current.length === 0 && (
              <Empty
                title={archived.length > 0 ? 'No current lists' : 'No shopping lists yet'}
                hint={archived.length > 0 ? 'Tap New List to plan a trip, or open Archived to see older ones.' : 'Tap New List to plan your first trip.'}
              />
            )}
            {openLists.map(renderCard)}
            {month && (
              <>
                <div className={`flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xs ${openLists.length > 0 ? '!mt-5' : ''}`}>
                  <button type="button" onClick={() => setMonthPick(months[monthIndex + 1])} disabled={monthIndex >= months.length - 1} aria-label="Older month" className={pagerBtn}>
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="text-center" aria-live="polite">
                    <p className="text-xs font-extrabold text-slate-800">{formatMonth(month)}</p>
                    <p className="text-[10px] font-semibold text-slate-500">
                      {monthLists.length} completed {monthLists.length === 1 ? 'trip' : 'trips'}
                    </p>
                  </div>
                  <button type="button" onClick={() => setMonthPick(months[monthIndex - 1])} disabled={monthIndex <= 0} aria-label="Newer month" className={pagerBtn}>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                {monthLists.map(renderCard)}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
