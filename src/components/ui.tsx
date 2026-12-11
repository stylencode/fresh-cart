import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function BackButton({ to }: { to?: string }) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      aria-label="Back"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 shadow-2xs hover:bg-slate-50"
    >
      <ChevronLeft className="h-4 w-4" />
    </button>
  )
}

export function PageTitle({
  title,
  subtitle,
  badge,
  back,
}: {
  title: string
  subtitle?: string
  badge?: ReactNode
  back?: string | true
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {back && <BackButton to={back === true ? undefined : back} />}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {badge}
    </div>
  )
}

export function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${className}`}>{children}</span>
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center">
      <p className="text-xs font-bold text-slate-700">{title}</p>
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

export const inputCls =
  'w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none'
export const primaryBtn =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60'
export const cardCls = 'rounded-3xl border border-slate-200/80 bg-white p-3.5 shadow-2xs'

/** Category separator used to group products in the Catalog and Pantry. */
export function CategoryHeader({ icon, name, count, className = '' }: { icon: string; name: string; count: number; className?: string }) {
  return (
    <div className={`mb-2.5 flex items-center gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50 px-3 py-2.5 ${className}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-2xs" aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1 truncate text-base font-extrabold tracking-tight text-slate-900">{name}</span>
      <span className="shrink-0 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">{count}</span>
    </div>
  )
}
