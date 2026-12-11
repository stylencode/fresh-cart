import { useMemo, useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { Empty, PageTitle, Pill } from '../components/ui'
import { formatDate, formatMonth, listSpend, money, monthKey } from '../lib/util'

export default function Expenses() {
  const { lists, productMap } = useHousehold()
  const [groupBy, setGroupBy] = useState<'month' | 'date'>('month')
  const [selected, setSelected] = useState<string | null>(null)

  const completed = useMemo(
    () =>
      lists
        .filter((l) => l.receiptSaved)
        .map((l) => ({ list: l, amount: listSpend(l, productMap) })),
    [lists, productMap],
  )
  const grandTotal = completed.reduce((s, c) => s + c.amount, 0)

  const buckets = useMemo(() => {
    const map = new Map<string, { key: string; label: string; total: number; count: number }>()
    for (const { list, amount } of completed) {
      const key = groupBy === 'month' ? monthKey(list.date) : list.date
      const label = groupBy === 'month' ? formatMonth(key) : formatDate(key)
      const b = map.get(key) ?? { key, label, total: 0, count: 0 }
      b.total += amount
      b.count += 1
      map.set(key, b)
    }
    return [...map.values()].sort((a, b) => a.key.localeCompare(b.key))
  }, [completed, groupBy])

  const maxVal = Math.max(...buckets.map((b) => b.total), 1)
  const active = buckets.find((b) => b.key === selected) ?? buckets[buckets.length - 1]

  const toggle = (mode: 'month' | 'date') => {
    setGroupBy(mode)
    setSelected(null)
  }
  const seg = (on: boolean) => `rounded-lg px-2.5 py-1 transition ${on ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500 hover:text-slate-700'}`

  return (
    <div className="space-y-4 pt-1">
      <PageTitle
        back="/household"
        title="Expenses"
        subtitle="Completed shopping trips by month & date"
        badge={
          <Pill className="bg-emerald-100 text-emerald-800">
            {completed.length} {completed.length === 1 ? 'list' : 'lists'}
          </Pill>
        }
      />

      <div className="flex items-center justify-between rounded-3xl bg-slate-900 p-4 text-white shadow-md">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Total Completed Spend</p>
          <p className="mt-0.5 text-2xl font-extrabold">{money(grandTotal)}</p>
        </div>
        <div className="flex items-center rounded-xl bg-cream-200/90 p-1 text-[11px] font-bold text-slate-800">
          <button type="button" onClick={() => toggle('month')} className={seg(groupBy === 'month')}>
            Month
          </button>
          <button type="button" onClick={() => toggle('date')} className={seg(groupBy === 'date')}>
            Date
          </button>
        </div>
      </div>

      {completed.length === 0 ? (
        <Empty title="No completed shopping lists yet" hint="Finish a trip in In-Store Mode to log expenses here." />
      ) : (
        <>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-extrabold text-slate-800">{groupBy === 'month' ? 'Expenses by Month' : 'Expenses by List Date'}</h2>
              <span className="text-[10px] font-semibold text-slate-400">Tap a bar</span>
            </div>
            <div className="no-scrollbar flex h-36 items-end gap-3 overflow-x-auto border-b border-slate-100 pb-1 pt-2">
              {buckets.map((b) => {
                const h = Math.max(14, Math.round((b.total / maxVal) * 100))
                const on = active?.key === b.key
                return (
                  <button key={b.key} type="button" onClick={() => setSelected(b.key)} className="group flex h-full min-w-[48px] flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none">
                    <span className="text-[10px] font-extrabold text-slate-700">${b.total.toFixed(0)}</span>
                    <div className="flex w-full max-w-[44px] flex-1 items-end">
                      <div style={{ height: `${h}%` }} className={`w-full rounded-t-xl transition-all duration-300 ${on ? 'bg-emerald-700 ring-2 ring-emerald-300' : 'bg-emerald-500 group-hover:bg-emerald-600'}`} />
                    </div>
                    <span className="max-w-full truncate text-[10px] font-semibold text-slate-500">{b.label.replace(/, \d{4}$/, '')}</span>
                  </button>
                )
              })}
            </div>
            {active && (
              <p className="mt-2.5 text-[11px] font-semibold text-emerald-700">
                {active.label}: {money(active.total)} across {active.count} completed {active.count === 1 ? 'list' : 'lists'}
              </p>
            )}
          </div>

          <div>
            <h2 className="mb-2 px-0.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">Completed Trips</h2>
            <div className="space-y-2">
              {completed.map(({ list, amount }) => (
                <div key={list.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
                  <div className="min-w-0">
                    <div className="mb-0.5 flex items-center gap-1.5">
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{formatDate(list.date)}</span>
                      <span className="text-[10px] font-semibold text-slate-400">{list.store}</span>
                    </div>
                    <p className="truncate text-xs font-bold text-slate-900">{list.title}</p>
                    <p className="text-[10px] text-slate-500">
                      {formatMonth(monthKey(list.date))} • {Object.keys(list.items).length} items
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-extrabold text-emerald-700">{money(amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
