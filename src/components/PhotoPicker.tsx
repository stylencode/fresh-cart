import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { inputCls } from './ui'

export interface PhotoOption {
  url: string
  label: string
}

/** Searchable grid of the product photos already in the catalog. */
export default function PhotoPicker({
  options,
  initialQuery = '',
  selected,
  onPick,
  onClose,
}: {
  options: PhotoOption[]
  initialQuery?: string
  selected: string
  onPick: (url: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState(initialQuery)
  const q = query.trim().toLowerCase()
  const shown = useMemo(() => {
    if (!q) return options
    // Match any word of the search, ignoring a plural "s", so "Honeycrisp Apples" finds "Apples"
    const words = q.split(/[^a-z0-9]+/).filter((w) => w.length >= 3).map((w) => w.replace(/(es|s)$/, ''))
    if (words.length === 0) return options.filter((o) => o.label.toLowerCase().includes(q))
    return options.filter((o) => {
      const label = o.label.toLowerCase()
      return words.some((w) => label.includes(w))
    })
  }, [options, q])

  // Rendered on the body: inside the animated screen, "fixed" would scroll with the page and sit under the tab bar
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Choose a photo"
        className="flex max-h-[80vh] w-full max-w-md flex-col rounded-3xl bg-white p-3.5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-800">Choose a photo</span>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>
        <input className={`${inputCls} mb-2.5`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search photos, e.g. apple" autoFocus />
        <div className="-mx-1 grid flex-1 grid-cols-3 gap-2 overflow-y-auto px-1 pb-1">
          {shown.map((o) => (
            <button
              key={o.url}
              type="button"
              onClick={() => onPick(o.url)}
              className={`overflow-hidden rounded-2xl border-2 bg-cream-50 text-left transition ${selected === o.url ? 'border-emerald-500' : 'border-transparent hover:border-emerald-300'}`}
            >
              <img src={o.url} alt={o.label} loading="lazy" className="aspect-square w-full object-cover" />
              <span className="block truncate px-1.5 py-1 text-[10px] font-semibold text-slate-600">{o.label}</span>
            </button>
          ))}
        </div>
        {shown.length === 0 && (
          <div className="py-6 text-center">
            <p className="text-xs font-bold text-slate-700">No photos match "{query.trim()}"</p>
            <button type="button" onClick={() => setQuery('')} className="mt-1 text-[11px] font-bold text-emerald-700 hover:underline">
              Show all photos
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
