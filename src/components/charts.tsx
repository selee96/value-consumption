import { useState } from 'react'
import { compactWon, formatMonth, signedWon, won } from '@/lib/format'
import type { CategoryStat, KindStat, MonthStat } from '@/lib/insights'
import { cn } from '@/lib/utils'

/** Rounds up to a clean axis maximum that splits into three even ticks. */
function niceMax(value: number) {
  if (value <= 0) return 30_000
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const step = [0.3, 0.6, 0.9, 1.5, 3, 4.5, 6, 9, 12].find(
    (s) => s * magnitude >= value,
  )
  return (step ?? 12) * magnitude
}

function LegendItem({
  className,
  label,
}: {
  className: string
  label: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn('size-2.5 rounded-xs', className)}
      />
      {label}
    </span>
  )
}

/**
 * Spending against value per month. Only evaluated purchases are plotted so
 * both columns describe the same set. Hover, focus or tap moves the readout.
 */
export function MonthlyChart({ data }: { data: MonthStat[] }) {
  const [active, setActive] = useState<number | null>(null)
  const max = niceMax(
    Math.max(...data.flatMap((d) => [d.evaluatedSpent, d.value])),
  )
  const latest = data.reduce(
    (last, d, i) => (d.evaluatedSpent > 0 ? i : last),
    0,
  )
  const index = active ?? latest
  const current = data[index]
  const ticks = [max, (max / 3) * 2, max / 3, 0]

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div aria-live="polite">
          <p className="text-sm text-muted-foreground">
            {formatMonth(current.month)}
          </p>
          <p className="mt-1 text-2xl font-semibold">
            {signedWon(current.value - current.evaluatedSpent)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            지출 {won(current.evaluatedSpent)}, 가치 {won(current.value)}
          </p>
        </div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <LegendItem className="bg-spent" label="실제 지출" />
          <LegendItem className="bg-gain" label="평가한 가치" />
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-x-3">
        <div className="flex h-52 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="-my-2">
              {compactWon(Math.round(tick))}
            </span>
          ))}
        </div>
        <div className="relative h-52">
          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col justify-between"
          >
            {ticks.map((tick) => (
              <span key={tick} className="h-px bg-border" />
            ))}
          </div>
          <div
            className="absolute inset-0 flex"
            onMouseLeave={() => setActive(null)}
          >
            {data.map((d, i) => (
              <button
                key={d.month}
                type="button"
                aria-label={`${formatMonth(d.month)}, 지출 ${won(d.evaluatedSpent)}, 가치 ${won(d.value)}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className={cn(
                  'flex h-full flex-1 items-end justify-center gap-0.5 rounded-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  i === index && 'bg-foreground/5',
                )}
              >
                <span
                  className="w-[28%] max-w-6 rounded-t-sm bg-spent"
                  style={{ height: `${(d.evaluatedSpent / max) * 100}%` }}
                />
                <span
                  className="w-[28%] max-w-6 rounded-t-sm bg-gain"
                  style={{ height: `${(d.value / max) * 100}%` }}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="col-start-2 mt-2 flex text-xs text-muted-foreground">
          {data.map((d) => (
            <span key={d.month} className="flex-1 text-center">
              {Number(d.month.slice(5))}월
            </span>
          ))}
        </div>
      </div>

      <details className="text-sm">
        <summary className="w-fit cursor-pointer text-muted-foreground underline-offset-4 hover:underline">
          표로 보기
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-md text-right tabular-nums">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 text-left font-normal">월</th>
                <th className="py-2 font-normal">전체 지출</th>
                <th className="py-2 font-normal">평가한 지출</th>
                <th className="py-2 font-normal">평가한 가치</th>
                <th className="py-2 font-normal">차이</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.month} className="border-b last:border-0">
                  <th className="py-2 text-left font-normal">
                    {formatMonth(d.month)}
                  </th>
                  <td>{won(d.totalSpent)}</td>
                  <td>{won(d.evaluatedSpent)}</td>
                  <td>{won(d.value)}</td>
                  <td>{signedWon(d.value - d.evaluatedSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

/** Diverges from 1,000 won: right means worth more than paid, left means less. */
export function CategoryChart({ data }: { data: CategoryStat[] }) {
  const reach = Math.max(...data.map((d) => Math.abs(d.per1000 - 1000)), 1)

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
        <LegendItem className="bg-loss" label="쓴 것보다 적게" />
        <LegendItem className="bg-gain" label="쓴 것보다 많이" />
      </div>
      <ul className="divide-y">
        {data.map((d) => {
          const delta = d.per1000 - 1000
          const width = `${(Math.abs(delta) / reach) * 50}%`
          return (
            <li
              key={d.category}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[11rem_1fr_5rem]"
            >
              <div>
                <p className="font-medium">{d.category}</p>
                <p className="text-xs text-muted-foreground">
                  {d.count}건, 지출 {won(d.spent)}
                </p>
              </div>
              <div className="relative order-last col-span-2 h-4 sm:order-none sm:col-span-1">
                <span
                  aria-hidden="true"
                  className="absolute -inset-y-1.5 left-1/2 w-px bg-spent"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-y-0',
                    delta >= 0
                      ? 'left-1/2 rounded-r-sm bg-gain'
                      : 'right-1/2 rounded-l-sm bg-loss',
                  )}
                  style={{ width }}
                />
              </div>
              <p className="text-right font-semibold tabular-nums">
                {won(d.per1000)}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Average satisfaction per reason for spending, with how often it was regretted. */
export function KindChart({ data }: { data: KindStat[] }) {
  return (
    <ul className="grid gap-5">
      {data.map((d) => (
        <li key={d.kind} className="grid gap-2">
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-medium">{d.kind}</p>
            <p className="font-semibold tabular-nums">
              {d.satisfaction.toFixed(1)}
              <span className="text-sm font-normal text-muted-foreground">
                {' '}
                / 10
              </span>
            </p>
          </div>
          <div aria-hidden="true" className="h-2 rounded-full bg-gain/15">
            <div
              className="h-full rounded-full bg-gain"
              style={{ width: `${d.satisfaction * 10}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {d.regrets > 0
              ? `${d.count}건 중 ${d.regrets}건을 후회했어요`
              : `${d.count}건 모두 후회 없음`}
          </p>
        </li>
      ))}
    </ul>
  )
}
