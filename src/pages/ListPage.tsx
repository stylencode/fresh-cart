import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Check, CheckCircle2, Pencil, PlusCircle, RotateCcw, Trash2 } from 'lucide-react'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import ProductAvatar from '../components/ProductAvatar'
import { BackButton, inputCls, primaryBtn } from '../components/ui'
import { useActiveListId } from '../lib/activeList'
import { categoryColors, formatDate, listTotals, money } from '../lib/util'
import type { Product } from '../lib/types'

export default function ListPage() {
  const { id = '' } = useParams()
  const h = useHousehold()
  const toast = useToast()
  const [, setActiveId] = useActiveListId()
  const list = h.lists.find((l) => l.id === id)

  const [editOpen, setEditOpen] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDate, setEditDate] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (list) setActiveId(list.id)
  }, [list, setActiveId])

  const totals = useMemo(() => (list ? listTotals(list, h.productMap) : null), [list, h.productMap])

  const groups = useMemo(() => {
    const g = new Map<string, { product: Product; quantity: number; checked: boolean }[]>()
    if (!list) return g
    for (const [pid, item] of Object.entries(list.items)) {
      const product = h.productMap.get(pid)
      if (!product) continue
      const arr = g.get(product.category) ?? []
      arr.push({ product, ...item })
      g.set(product.category, arr)
    }
    for (const arr of g.values()) arr.sort((a, b) => Number(a.checked) - Number(b.checked) || a.product.name.localeCompare(b.product.name))
    return g
  }, [list, h.productMap])

  if (!h.ready) return null
  if (!list || !totals) return <Navigate to="/" replace />

  const locked = list.receiptSaved
  const q = query.trim().toLowerCase()
  const matches = q ? h.products.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 8) : []
  const cap = list.tripCap
  const capPct = cap ? Math.min(100, Math.round((totals.checkedEst / cap) * 100)) : 0
  const overCap = cap != null && totals.checkedEst > cap

  const openEdit = () => {
    if (locked) {
      toast('Checkout completed — tap Undo to edit this list')
      return
    }
    setEditTitle(list.title)
    setEditDate(list.date)
    setEditOpen((o) => !o)
  }

  const saveDetails = () => {
    if (!editTitle.trim()) {
      toast('Please enter a list name')
      return
    }
    h.updateListDetails(list.id, { title: editTitle.trim(), date: editDate || list.date })
    setEditOpen(false)
    toast('List updated')
  }

  const checkout = () => {
    if (totals.count === 0) {
      toast('Add some items first')
      return
    }
    if (totals.unchecked > 0) {
      const ok = window.confirm(
        `${totals.unchecked} ${totals.unchecked === 1 ? 'item is' : 'items are'} still unchecked. They won't count toward your spend or restock your pantry. Complete checkout anyway?`,
      )
      if (!ok) return
    }
    const { spend, restocked } = h.completeCheckout(list.id)
    toast(`Checkout complete (${money(spend)})${restocked > 0 ? ` • ${restocked} pantry ${restocked === 1 ? 'item' : 'items'} set to Full` : ''}`)
  }

  const undo = () => {
    const { reverted } = h.undoCheckout(list.id)
    toast(`Checkout undone${reverted > 0 ? ` • ${reverted} pantry ${reverted === 1 ? 'item' : 'items'} restored` : ''}`)
  }

  const add = (p: Product) => {
    h.addItem(list.id, p.id)
    setQuery('')
    toast(`Added ${p.name}`)
  }

  return (
    <div className="pt-1">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <BackButton to="/" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">In-Store Mode</span>
              <span className="truncate text-[10px] font-semibold text-slate-400">{formatDate(list.date)}</span>
            </div>
            <h1 className="mt-0.5 truncate text-base font-extrabold tracking-tight text-slate-900">
              {list.title}
              {list.store ? ` (${list.store})` : ''}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={openEdit}
          aria-label="Edit list name and date"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 shadow-2xs hover:bg-slate-50"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>

      {editOpen && !locked && (
        <div className="mb-3 space-y-2 rounded-2xl border border-emerald-200 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">Edit List Name &amp; Date</span>
            <button type="button" onClick={() => setEditOpen(false)} className="text-xs text-slate-400 hover:text-slate-600" aria-label="Close">
              ✕
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">List Name</span>
              <input className={inputCls} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">Date</span>
              <input type="date" className={inputCls} value={editDate} onChange={(e) => setEditDate(e.target.value)} />
            </label>
          </div>
          <button type="button" onClick={saveDetails} className={`${primaryBtn} w-full`}>
            Save Name &amp; Date
          </button>
        </div>
      )}

      <div className="mb-3 rounded-3xl bg-slate-900 p-4 text-white shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">In Cart Running Total</p>
            <p className="mt-0.5 text-2xl font-extrabold">{money(totals.checkedEst)}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold text-emerald-300">Est. Total: {money(totals.totalEst)}</p>
            <p className="mt-0.5 text-[10px] font-semibold text-slate-400">
              {totals.unchecked} {totals.unchecked === 1 ? 'item' : 'items'} left in aisles
            </p>
          </div>
        </div>
        {cap != null && (
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[10px] font-semibold">
              <span className="text-slate-400">Trip cap</span>
              <span className={overCap ? 'text-rose-300' : 'text-emerald-300'}>
                {money(totals.checkedEst)} / {money(cap)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div className={`h-full rounded-full transition-all duration-300 ${overCap ? 'bg-rose-400' : 'bg-emerald-400'}`} style={{ width: `${capPct}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="relative mb-4">
        <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-2xs focus-within:border-emerald-500">
          <PlusCircle className="mr-2 h-4 w-4 shrink-0 text-emerald-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={locked}
            placeholder={locked ? 'Checkout completed — list is locked' : 'Add item from Product Catalog…'}
            className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>
        {q && !locked && (
          <div className="absolute inset-x-0 z-20 mt-1.5 max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-lg">
            {matches.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-500">No matching product. Add it in Household → Product Catalog.</div>
            ) : (
              matches.map((p) => (
                <button key={p.id} type="button" onClick={() => add(p)} className="flex w-full items-center justify-between gap-2 p-2.5 text-left transition hover:bg-emerald-50">
                  <div className="flex min-w-0 items-center gap-2">
                    <ProductAvatar product={p} size="h-8 w-8" emojiSize="text-base" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-800">{p.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {p.category} • {money(p.price)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">+ Add</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="mb-5 space-y-4">
        {groups.size === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
            <p className="text-xs font-bold text-slate-700">No items in this list</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Search above to add groceries from your catalog.</p>
          </div>
        )}
        {[...groups.entries()].map(([cat, rows]) => (
          <div key={cat}>
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${categoryColors[cat as keyof typeof categoryColors] ?? 'bg-slate-100 text-slate-600'}`}>{cat} Aisle</span>
              <span className="text-[10px] font-semibold text-slate-400">
                {rows.length} {rows.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="space-y-2">
              {rows.map(({ product: p, quantity, checked }) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 transition ${
                    locked ? 'select-none border-slate-200 bg-slate-100/90 opacity-80' : checked ? 'border-emerald-200 bg-emerald-50/70 opacity-75' : 'border-slate-200/90 bg-white shadow-2xs hover:border-emerald-300'
                  }`}
                >
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => h.toggleItem(list.id, p.id, !checked)}
                    aria-pressed={checked}
                    aria-label={`${checked ? 'Uncheck' : 'Check'} ${p.name}`}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-not-allowed"
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${checked ? 'bg-emerald-600 text-white' : 'border-2 border-slate-300 bg-cream-50'}`}>
                      {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <ProductAvatar product={p} size="h-9 w-9" emojiSize="text-lg" />
                    <div className="min-w-0">
                      <p className={`truncate text-xs font-bold ${checked ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{p.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {money(p.price)} / {p.unit} • <span className="font-bold text-emerald-700">{money(p.price * quantity)}</span>
                      </p>
                    </div>
                  </button>
                  <div className={`flex shrink-0 items-center gap-1 ${locked ? 'pointer-events-none opacity-50' : ''}`}>
                    <div className="flex items-center gap-0.5 rounded-xl bg-cream-100 p-0.5">
                      <button type="button" onClick={() => h.changeQuantity(list.id, p.id, -1)} aria-label={`Decrease quantity of ${p.name}`} className="h-7 w-7 rounded-lg bg-white text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50">
                        −
                      </button>
                      <span className="w-5 text-center text-xs font-extrabold text-slate-800">{quantity}</span>
                      <button type="button" onClick={() => h.changeQuantity(list.id, p.id, 1)} aria-label={`Increase quantity of ${p.name}`} className="h-7 w-7 rounded-lg bg-white text-xs font-bold text-emerald-700 shadow-2xs hover:bg-emerald-50">
                        +
                      </button>
                    </div>
                    <button type="button" onClick={() => h.removeItem(list.id, p.id)} aria-label={`Remove ${p.name}`} className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        {locked ? (
          <>
            <button type="button" disabled className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-slate-200 py-3.5 text-xs font-bold text-slate-500">
              Checkout Completed{list.actualSpend != null ? ` • ${money(list.actualSpend)}` : ''}
            </button>
            <button type="button" onClick={undo} className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-300 bg-amber-100 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-200">
              <RotateCcw className="h-3.5 w-3.5" /> Undo Checkout &amp; Restore Pantry
            </button>
          </>
        ) : (
          <button type="button" onClick={checkout} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.99]">
            <CheckCircle2 className="h-4 w-4" /> Complete Checkout &amp; Save Receipt
          </button>
        )}
      </div>
    </div>
  )
}
