import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import ProductAvatar from '../components/ProductAvatar'
import { CategoryHeader, Empty, PageTitle, Pill, inputCls, primaryBtn } from '../components/ui'
import type { PantryStatus } from '../lib/types'
import { CATEGORY_COLORS } from '../lib/util'

const ORDER: PantryStatus[] = ['Full', 'Running Low', 'Out of Stock']
const STYLES: Record<PantryStatus, string> = {
  Full: 'bg-emerald-100 text-emerald-800',
  'Running Low': 'bg-amber-100 text-amber-800',
  'Out of Stock': 'bg-rose-100 text-rose-800',
}

export default function Pantry() {
  const { household, pantry, products, productMap, categories, addToPantry, setPantryStatus, removeFromPantry } = useHousehold()
  const toast = useToast()
  const [pick, setPick] = useState('')

  const available = useMemo(() => {
    const inPantry = new Set(pantry.map((p) => p.productId))
    // Same order as the picker's category groups, so the default pick is the first one shown
    const order = new Map(categories.map((c, i) => [c.id, i]))
    return products
      .filter((p) => !inPantry.has(p.id))
      .sort((a, b) => order.get(a.category)! - order.get(b.category)! || a.name.localeCompare(b.name))
  }, [pantry, products, categories])

  const entries = useMemo(
    () =>
      pantry
        .filter((e) => productMap.has(e.productId))
        .sort((a, b) => ORDER.indexOf(b.status) - ORDER.indexOf(a.status) || productMap.get(a.productId)!.name.localeCompare(productMap.get(b.productId)!.name)),
    [pantry, productMap],
  )
  const groups = useMemo(
    () =>
      categories.map((c) => [c, entries.filter((e) => productMap.get(e.productId)!.category === c.id)] as const).filter(([, rows]) => rows.length > 0),
    [entries, productMap, categories],
  )

  if (household && !household.pantryEnabled) {
    return (
      <div className="pt-1">
        <PageTitle back="/" title="Home Pantry" subtitle="Optional staple inventory" />
        <Empty
          title="Home Pantry is currently disabled"
          hint='Turn on "Enable Home Pantry Module" in Household & Settings to use it.'
          action={
            <Link to="/household" className={primaryBtn}>
              Go to Settings
            </Link>
          }
        />
      </div>
    )
  }

  const selected = pick && available.some((p) => p.id === pick) ? pick : (available[0]?.id ?? '')

  return (
    <div className="pt-1">
      <PageTitle back="/" title="Home Pantry" subtitle="Optional staple inventory • Tap a status to change it" badge={<Pill className="bg-emerald-100 text-emerald-800">{entries.length} Items</Pill>} />

      <div className="mb-4 rounded-3xl border border-slate-200/80 bg-white p-3 shadow-2xs">
        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Add Item to Pantry</label>
        {available.length === 0 ? (
          <p className="text-[11px] text-slate-500">Every catalog item is already in your pantry.</p>
        ) : (
          <div className="flex items-center gap-2">
            <select className={`${inputCls} flex-1 py-2.5`} value={selected} onChange={(e) => setPick(e.target.value)}>
              {categories.map((c) => {
                const inCat = available.filter((p) => p.category === c.id)
                if (inCat.length === 0) return null
                return (
                  <optgroup key={c.id} label={`${c.icon} ${c.name}`}>
                    {inCat.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                )
              })}
            </select>
            <button
              type="button"
              onClick={() => {
                const p = productMap.get(selected)
                if (!p) return
                addToPantry(p.id)
                setPick('')
                toast(`Added "${p.name}" to Pantry`)
              }}
              className={primaryBtn}
            >
              + Add
            </button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {entries.length === 0 && <Empty title="Your pantry is empty" hint="Pick a product above and tap + Add to start tracking staples." />}
        {groups.map(([cat, rows]) => (
          <div key={cat.id}>
            <CategoryHeader icon={cat.icon} name={cat.name} count={rows.length} />
            <div className="space-y-2.5">
              {rows.map((entry) => {
                const prod = productMap.get(entry.productId)!
                return (
                  <div key={entry.productId} className={`flex items-center justify-between gap-2.5 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-3 shadow-2xs ${CATEGORY_COLORS[cat.color].stripe}`}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ProductAvatar product={prod} size="h-10 w-10" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">{prod.name}</p>
                        <p className="truncate text-[10px] text-slate-500">{entry.qtyNote || '—'}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPantryStatus(entry.productId, ORDER[(ORDER.indexOf(entry.status) + 1) % ORDER.length])}
                        className={`rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition ${STYLES[entry.status]}`}
                      >
                        {entry.status}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeFromPantry(entry.productId)
                          toast(`Removed ${prod.name} from Pantry`)
                        }}
                        aria-label={`Remove ${prod.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
