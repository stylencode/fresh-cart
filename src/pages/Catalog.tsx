import { useState, type FormEvent } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import ProductAvatar from '../components/ProductAvatar'
import { Empty, PageTitle, Pill, cardCls, inputCls, primaryBtn } from '../components/ui'
import { CATEGORIES, EMOJI_PRESETS, UNITS, categoryColors, money } from '../lib/util'
import type { Category, Unit } from '../lib/types'

export default function Catalog() {
  const { products, saveProduct, deleteProduct } = useHousehold()
  const toast = useToast()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<Category>('Produce')
  const [unit, setUnit] = useState<Unit>('pcs')
  const [emoji, setEmoji] = useState('🥑')
  const [imageUrl, setImageUrl] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | Category>('All')

  const reset = () => {
    setEditingId(null)
    setName('')
    setPrice('')
    setCategory('Produce')
    setUnit('pcs')
    setEmoji('🥑')
    setImageUrl('')
  }

  const edit = (id: string) => {
    const p = products.find((x) => x.id === id)
    if (!p) return
    setEditingId(id)
    setName(p.name)
    setPrice(String(p.price))
    setCategory(p.category)
    setUnit(p.unit)
    setEmoji(p.emoji)
    setImageUrl(p.imageUrl ?? '')
    window.scrollTo({ top: 0 })
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const priceNum = parseFloat(price)
    if (!name.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      toast('Please enter a valid name and price')
      return
    }
    saveProduct({ name: name.trim(), category, unit, price: Number(priceNum.toFixed(2)), emoji, imageUrl: imageUrl.trim() }, editingId ?? undefined)
    toast(editingId ? `Updated "${name.trim()}"` : `Added "${name.trim()}" to the catalog`)
    reset()
  }

  const remove = () => {
    if (!editingId) return
    if (!window.confirm(`Delete "${name}"? It will also be removed from lists and the pantry.`)) return
    deleteProduct(editingId)
    toast(`Deleted "${name}"`)
    reset()
  }

  const q = search.trim().toLowerCase()
  const shown = products.filter((p) => (filter === 'All' || p.category === filter) && (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)))

  return (
    <div className="pt-1">
      <PageTitle back="/household" title="Product Catalog" subtitle="Master grocery items & quick-add database" badge={<Pill className="bg-emerald-100 text-emerald-800">{products.length} Items</Pill>} />

      <form onSubmit={submit} className={`${cardCls} mb-4 space-y-2.5`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-800">{editingId ? `Editing: ${name || 'product'}` : '+ Add New Product to Catalog'}</span>
          {editingId && (
            <button type="button" onClick={reset} className="text-[11px] font-bold text-slate-400 hover:text-slate-600">
              Cancel
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-cream-200 bg-cream-50 p-2">
          <ProductAvatar product={{ emoji, imageUrl, name: name || 'Preview' }} size="h-9 w-9" emojiSize="text-lg" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-800">{name || 'New Grocery Product'}</p>
            <p className="text-[10px] text-slate-500">
              {category} • {money(parseFloat(price) > 0 ? parseFloat(price) : 0)} / {unit}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <input className={`${inputCls} col-span-2`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Product name…" required />
          <input className={`${inputCls} font-semibold`} type="number" inputMode="decimal" step="0.01" min="0.1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$4.99" required />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className={inputCls} value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
            {UNITS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>

        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-0.5">
          <span className="mr-1 shrink-0 text-[10px] font-semibold text-slate-400">Icon:</span>
          {EMOJI_PRESETS.map((e) => (
            <button key={e} type="button" onClick={() => setEmoji(e)} aria-label={`Use ${e}`} className={`h-8 w-8 shrink-0 rounded-lg border text-base ${emoji === e ? 'border-emerald-400 bg-emerald-100' : 'border-slate-200 bg-cream-50'}`}>
              {e}
            </button>
          ))}
        </div>
        <input className={inputCls} type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Optional image URL (https://…)" />

        <div className="flex gap-2">
          <button type="submit" className={`${primaryBtn} flex-1`}>
            {editingId ? 'Update Product' : 'Save to Product Database'}
          </button>
          {editingId && (
            <button type="button" onClick={remove} className="rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100">
              Delete
            </button>
          )}
        </div>
      </form>

      <input className={`${inputCls} mb-2 rounded-2xl bg-white py-2.5`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search master catalog…" />
      <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', ...CATEGORIES] as const).map((c) => (
          <button key={c} type="button" onClick={() => setFilter(c)} className={`whitespace-nowrap rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${filter === c ? 'bg-emerald-600 text-white shadow-2xs' : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {shown.length === 0 && <Empty title="No matching products found" hint="Try clearing your filter or add a new item above." />}
        {shown.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-2xs">
            <div className="flex min-w-0 items-center gap-2.5">
              <ProductAvatar product={p} size="h-10 w-10" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">{p.name}</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${categoryColors[p.category] ?? 'bg-slate-100 text-slate-700'}`}>{p.category}</span>
                  <span className="text-[11px] font-extrabold text-emerald-700">{money(p.price)}</span>
                  <span className="text-[10px] text-slate-400">/ {p.unit}</span>
                </div>
              </div>
            </div>
            <button type="button" onClick={() => edit(p.id)} className="shrink-0 rounded-xl bg-slate-100 px-2.5 py-1.5 text-[10px] font-bold text-slate-700 transition hover:bg-slate-200">
              Edit
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
