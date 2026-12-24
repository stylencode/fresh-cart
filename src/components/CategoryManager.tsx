import { useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from './Toast'
import { inputCls, primaryBtn } from './ui'
import { CATEGORY_COLORS } from '../lib/util'
import type { Category, CategoryColor } from '../lib/types'

const ICONS = [
  '🛒', '🍎', '🍌', '🍓', '🥑', '🥦', '🥕', '🌽', '🥔', '🥗', '🥩', '🍗', '🥓', '🐟', '🦐', '🥚',
  '🧀', '🥛', '🧈', '🥖', '🥐', '🥣', '🥞', '🍝', '🍚', '🥫', '🧂', '🌶️', '🍯', '🫒', '🧁', '🍪',
  '🍫', '🍿', '🥜', '🧊', '🍦', '🍕', '🥤', '☕', '🍵', '🍷', '🍺', '👶', '🐶', '🐱', '🌿', '💊',
  '🧴', '🪥', '🧽', '🧺', '🧻', '🗑️', '🔋', '💡', '🌸', '🎁', '🎉', '🏠',
]
const COLORS = Object.keys(CATEGORY_COLORS) as CategoryColor[]

/** Dialog to add, edit and delete the household's product categories. */
export default function CategoryManager({
  startWithNew = false,
  onCreated,
  onClose,
}: {
  /** Open straight on the new-category form, and close once it is saved */
  startWithNew?: boolean
  onCreated?: (id: string) => void
  onClose: () => void
}) {
  const { categories, products, saveCategory, deleteCategory } = useHousehold()
  const toast = useToast()

  const [view, setView] = useState<'list' | 'form'>(startWithNew ? 'form' : 'list')
  const [editing, setEditing] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState(ICONS[0])
  const [color, setColor] = useState<CategoryColor>('emerald')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [moveTo, setMoveTo] = useState('')

  const countIn = (id: string) => products.filter((p) => p.category === id).length
  const others = categories.filter((c) => c.id !== editing?.id)
  const target = others.find((c) => c.id === moveTo) ?? others[0]
  const editingCount = editing ? countIn(editing.id) : 0

  const openForm = (c: Category | null) => {
    setEditing(c)
    setName(c?.name ?? '')
    setIcon(c?.icon ?? ICONS[0])
    setColor(c?.color ?? 'emerald')
    setConfirmingDelete(false)
    setMoveTo('')
    setView('form')
  }

  const back = () => (startWithNew ? onClose() : setView('list'))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) {
      toast('Please enter a category name')
      return
    }
    if (others.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      toast(`You already have a "${clean}" category`)
      return
    }
    const id = saveCategory({ name: clean, icon, color }, editing?.id)
    toast(editing ? `Updated "${clean}"` : `Added "${clean}"`)
    if (!editing) onCreated?.(id)
    back()
  }

  const remove = () => {
    if (!editing || !target) return
    deleteCategory(editing.id, target.id)
    toast(editingCount > 0 ? `Deleted "${editing.name}" • ${editingCount} moved to ${target.name}` : `Deleted "${editing.name}"`)
    back()
  }

  const title = view === 'list' ? 'Edit categories' : editing ? 'Edit category' : 'New category'

  // Rendered on the body: inside the animated screen, "fixed" would scroll with the page and sit under the tab bar
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-3 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[85vh] w-full max-w-md flex-col rounded-3xl bg-white p-3.5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2.5 flex items-center gap-1.5">
          {view === 'form' && !startWithNew && (
            <button type="button" onClick={back} aria-label="Back to categories" className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <span className="flex-1 text-sm font-extrabold text-slate-800">{title}</span>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {view === 'list' ? (
          <>
            <button type="button" onClick={() => openForm(null)} className={`${primaryBtn} mb-2.5 w-full shrink-0`}>
              <Plus className="h-4 w-4" /> Add category
            </button>
            <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openForm(c)}
                  aria-label={`Edit ${c.name}`}
                  className={`flex w-full items-center gap-2.5 rounded-2xl border border-l-4 border-slate-200/80 bg-white p-2 text-left transition hover:bg-slate-50 ${CATEGORY_COLORS[c.color].stripe}`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-lg" aria-hidden="true">
                    {c.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs font-bold text-slate-900">{c.name}</span>
                  <span className="shrink-0 text-[10px] font-semibold text-slate-500">
                    {countIn(c.id)} {countIn(c.id) === 1 ? 'product' : 'products'}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="flex min-h-0 flex-col">
            <div className="min-h-0 space-y-3 overflow-y-auto">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-500">Name</span>
                <div className="flex items-center gap-2">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-l-4 border-slate-200 bg-cream-50 text-xl ${CATEGORY_COLORS[color].stripe}`} aria-hidden="true">
                    {icon}
                  </span>
                  <input className={`${inputCls} py-2.5`} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Baby, Pets, Deli" maxLength={30} required />
                </div>
              </label>

              <div role="group" aria-label="Icon">
                <span className="mb-1 block text-[10px] font-semibold text-slate-500">Icon</span>
                <div className="grid grid-cols-8 gap-1 rounded-2xl border border-cream-200 bg-cream-50 p-1.5">
                  {ICONS.map((i) => (
                    <button key={i} type="button" onClick={() => setIcon(i)} aria-label={`Icon ${i}`} aria-pressed={icon === i} className={`flex h-9 items-center justify-center rounded-xl text-lg ${icon === i ? 'bg-white ring-2 ring-emerald-500' : 'hover:bg-white'}`}>
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div role="group" aria-label="Color">
                <span className="mb-1 block text-[10px] font-semibold text-slate-500">Color</span>
                <div className="grid grid-cols-9 justify-items-center gap-y-2 p-1.5">
                  {COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={color === c} className={`h-7 w-7 rounded-full ${CATEGORY_COLORS[c].swatch} ${color === c ? 'ring-2 ring-slate-900 ring-offset-2' : ''}`} />
                  ))}
                </div>
              </div>
            </div>

            {confirmingDelete && editing ? (
              <div className="mt-3 shrink-0 space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-3">
                <p className="text-xs font-bold text-rose-800">Delete "{editing.name}"?</p>
                {editingCount > 0 && (
                  <label className="block">
                    <span className="mb-1 block text-[11px] text-rose-800">
                      Move its {editingCount} {editingCount === 1 ? 'product' : 'products'} to
                    </span>
                    <select className={`${inputCls} bg-white`} value={target.id} onChange={(e) => setMoveTo(e.target.value)}>
                      {others.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icon} {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setConfirmingDelete(false)} className="rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700">
                    Keep it
                  </button>
                  <button type="button" onClick={remove} className="rounded-xl bg-rose-600 py-2 text-xs font-bold text-white hover:bg-rose-700">
                    {editingCount > 0 ? 'Move and delete' : 'Delete'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex shrink-0 gap-2">
                <button type="submit" className={`${primaryBtn} flex-1`}>
                  {editing ? 'Save changes' : 'Add category'}
                </button>
                {editing && others.length > 0 && (
                  <button type="button" onClick={() => setConfirmingDelete(true)} className="rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100">
                    Delete
                  </button>
                )}
              </div>
            )}
          </form>
        )}
      </div>
    </div>,
    document.body,
  )
}
