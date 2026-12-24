import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ImageIcon, Pencil, Plus, Upload } from 'lucide-react'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../components/Toast'
import ProductAvatar from '../components/ProductAvatar'
import CategoryManager from '../components/CategoryManager'
import PhotoPicker, { type PhotoOption } from '../components/PhotoPicker'
import { CategoryHeader, Empty, PageTitle, Pill, cardCls, inputCls, primaryBtn } from '../components/ui'
import { CATEGORY_COLORS, UNITS, money, perLabel } from '../lib/util'
import { SEED_PRODUCTS } from '../lib/seed'
import { isUploadedPhoto, photoToDataUrl } from '../lib/photo'
import type { Unit } from '../lib/types'

export default function Catalog() {
  const { products, categories, categoryMap, saveProduct, deleteProduct, loadDefaultCatalog } = useHousehold()
  const toast = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState(categories[0].id)
  const [unit, setUnit] = useState<Unit>('pcs')
  const [packSize, setPackSize] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [managing, setManaging] = useState<'list' | 'new' | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again
    if (!file) return
    setUploading(true)
    try {
      setImageUrl(await photoToDataUrl(file))
      toast('Photo ready. Save the product to keep it.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not use that photo')
    } finally {
      setUploading(false)
    }
  }

  // Every photo already known to the app: this household's products plus the default catalog
  const photoOptions = useMemo<PhotoOption[]>(() => {
    const seen = new Map<string, string>()
    for (const p of [...products, ...SEED_PRODUCTS]) {
      if (p.imageUrl && !seen.has(p.imageUrl)) seen.set(p.imageUrl, p.name)
    }
    return [...seen.entries()].map(([url, label]) => ({ url, label })).sort((a, b) => a.label.localeCompare(b.label))
  }, [products])

  const missingDefaults = useMemo(() => {
    const have = new Set(products.map((p) => p.name.trim().toLowerCase()))
    return SEED_PRODUCTS.filter((p) => !have.has(p.name.trim().toLowerCase())).length
  }, [products])

  const reset = () => {
    setEditingId(null)
    setName('')
    setPrice('')
    setCategory(categories[0].id)
    setUnit('pcs')
    setPackSize('')
    setImageUrl('')
    setFormOpen(false)
  }

  const openNew = () => {
    reset()
    setFormOpen(true)
  }

  const edit = (id: string) => {
    const p = products.find((x) => x.id === id)
    if (!p) return
    setEditingId(id)
    setName(p.name)
    setPrice(String(p.price))
    setCategory(p.category)
    setUnit(p.unit)
    setPackSize(p.packSize ?? '')
    setImageUrl(p.imageUrl ?? '')
    setFormOpen(true)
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
    saveProduct(
      { name: name.trim(), category: formCategory.id, unit, packSize: packSize.trim(), price: Number(priceNum.toFixed(2)), imageUrl: imageUrl.trim() },
      editingId ?? undefined,
    )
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

  const loadDefaults = () => {
    if (!window.confirm(`Add ${missingDefaults} products from the default catalog? The old sample products will be removed unless a list uses them.`)) return
    const { added, removed } = loadDefaultCatalog()
    toast(`Added ${added} ${added === 1 ? 'product' : 'products'}${removed > 0 ? ` • removed ${removed} old ${removed === 1 ? 'sample' : 'samples'}` : ''}`)
  }

  // A category can be deleted here or on another phone while it is selected
  const activeFilter = filter === 'All' || categoryMap.has(filter) ? filter : 'All'
  const formCategory = categoryMap.get(category) ?? categories[0]

  const q = search.trim().toLowerCase()
  const shown = products.filter((p) => (activeFilter === 'All' || p.category === activeFilter) && (!q || p.name.toLowerCase().includes(q) || categoryMap.get(p.category)?.name.toLowerCase().includes(q)))
  const previewPrice = parseFloat(price) > 0 ? parseFloat(price) : 0

  return (
    <div className="pt-1">
      <PageTitle back="/household" title="Product Catalog" subtitle="Master grocery items & quick-add database" badge={<Pill className="bg-emerald-100 text-emerald-800">{products.length} Items</Pill>} />

      {!formOpen && (
        <button type="button" onClick={openNew} className={`${primaryBtn} mb-3 inline-flex w-full items-center justify-center gap-1.5`}>
          <Plus className="h-4 w-4" /> Add Product
        </button>
      )}

      {!formOpen && missingDefaults > 0 && (
        <div className={`${cardCls} mb-3 flex items-center justify-between gap-3`}>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-800">Default catalog available</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{missingDefaults} everyday products with photos and prices</p>
          </div>
          <button type="button" onClick={loadDefaults} className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100">
            Load default catalog
          </button>
        </div>
      )}

      {formOpen && (
        <form onSubmit={submit} className={`${cardCls} mb-4 space-y-2.5`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800">{editingId ? `Editing: ${name || 'product'}` : 'Add Product'}</span>
            <button type="button" onClick={reset} className="text-[11px] font-bold text-slate-400 hover:text-slate-600">
              Cancel
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-cream-200 bg-cream-50 p-2">
            <ProductAvatar key={imageUrl} product={{ imageUrl, name: name || 'Preview', category: formCategory.id }} size="h-12 w-12" emojiSize="text-xl" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800">{name || 'New Grocery Product'}</p>
              <p className="text-[10px] text-slate-500">
                {formCategory.name} • {money(previewPrice)} / {perLabel({ packSize, unit })}
              </p>
            </div>
          </div>

          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Product name…" required />

          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">Price</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">$</span>
                <input className={`${inputCls} pl-6 font-semibold`} type="number" inputMode="decimal" step="0.01" min="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="4.99" required />
              </div>
            </label>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="product-category" className="text-[10px] font-semibold text-slate-500">Category</label>
                <button type="button" onClick={() => setManaging('new')} className="text-[10px] font-bold text-emerald-700 hover:underline">
                  + New
                </button>
              </div>
              <select className={inputCls} id="product-category" value={formCategory.id} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">Sold by</span>
              <select className={inputCls} value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                {UNITS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">Pack size (what the price buys)</span>
              <input className={inputCls} value={packSize} onChange={(e) => setPackSize(e.target.value)} placeholder="e.g. 6-pack, 12 oz box" maxLength={40} />
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[10px] font-semibold text-slate-500">Photo</span>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onFile} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" /> {uploading ? 'Processing…' : 'Upload photo'}
              </button>
              <button type="button" onClick={() => setPickerOpen(true)} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100">
                <ImageIcon className="h-3.5 w-3.5" /> Choose photo
              </button>
              {imageUrl && (
                <button type="button" onClick={() => setImageUrl('')} className="rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-200">
                  Remove photo
                </button>
              )}
            </div>
            {isUploadedPhoto(imageUrl) ? (
              <p className="rounded-xl border border-emerald-200/70 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">Using your uploaded photo</p>
            ) : (
              <input className={inputCls} type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="…or paste an image link (https://…)" />
            )}
          </div>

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
      )}

      {pickerOpen && (
        <PhotoPicker
          options={photoOptions}
          initialQuery={name.trim()}
          selected={imageUrl}
          onPick={(url) => {
            setImageUrl(url)
            setPickerOpen(false)
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {managing && (
        <CategoryManager
          startWithNew={managing === 'new'}
          onCreated={managing === 'new' ? setCategory : undefined}
          onClose={() => setManaging(null)}
        />
      )}

      <input className={`${inputCls} mb-2 rounded-2xl bg-white py-2.5`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search master catalog…" />
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Categories</span>
        <button type="button" onClick={() => setManaging('list')} className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50">
          <Pencil className="h-3 w-3" /> Edit categories
        </button>
      </div>
      <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        {[{ id: 'All', label: 'All' }, ...categories.map((c) => ({ id: c.id, label: `${c.icon} ${c.name}` }))].map((c) => (
          <button key={c.id} type="button" onClick={() => setFilter(c.id)} className={`whitespace-nowrap rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${activeFilter === c.id ? 'bg-emerald-600 text-white shadow-2xs' : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {shown.length === 0 && <Empty title="No matching products found" hint="Try clearing your filter or tap Add Product." />}
        {categories.map((cat) => {
          const rows = shown.filter((p) => p.category === cat.id)
          if (rows.length === 0) return null
          return (
            <div key={cat.id}>
              <CategoryHeader icon={cat.icon} name={cat.name} count={rows.length} />
              <div className="space-y-2">
                {rows.map((p) => (
                  <div key={p.id} className={`flex items-center justify-between gap-2 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-2.5 shadow-2xs ${CATEGORY_COLORS[cat.color].stripe}`}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ProductAvatar product={p} size="h-10 w-10" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">{p.name}</p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="text-[11px] font-extrabold text-emerald-700">{money(p.price)}</span>
                          <span className="truncate text-[10px] text-slate-400">/ {perLabel(p)}</span>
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
        })}
      </div>
    </div>
  )
}
