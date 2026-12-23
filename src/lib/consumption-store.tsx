import { createContext, use, useEffect, useMemo, useState } from 'react'
import { buildSampleRecords } from './fixtures'
import type { ConsumptionInput, EvaluationInput } from './schema'
import { getStatus, type Consumption } from './types'

/**
 * Holds the records for the current visit, seeded with sample data. Nothing is
 * persisted yet: each action below maps to one server function in milestone 2
 * of PLAN.md, so screens should only ever go through this hook.
 */
interface ConsumptionStore {
  records: Consumption[]
  /** Current time, refreshed every 30 seconds so waiting records become ready. */
  now: number
  add: (input: ConsumptionInput) => void
  update: (id: string, input: ConsumptionInput) => void
  remove: (id: string) => void
  /** Returns false when the 48 hours have not passed yet. */
  evaluate: (id: string, input: EvaluationInput) => boolean
}

const StoreContext = createContext<ConsumptionStore | null>(null)

export function ConsumptionProvider({
  initialNow,
  children,
}: {
  initialNow: number
  children: React.ReactNode
}) {
  const [now, setNow] = useState(initialNow)
  const [records, setRecords] = useState(() => buildSampleRecords(initialNow))

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const store = useMemo<ConsumptionStore>(
    () => ({
      records,
      now,
      add(input) {
        const createdAt = Date.now()
        setNow(createdAt)
        setRecords((prev) => [
          { ...input, id: crypto.randomUUID(), createdAt, evaluation: null },
          ...prev,
        ])
      },
      update(id, input) {
        setRecords((prev) =>
          prev.map((r) => (r.id === id ? { ...r, ...input } : r)),
        )
      },
      remove(id) {
        setRecords((prev) => prev.filter((r) => r.id !== id))
      },
      evaluate(id, input) {
        const record = records.find((r) => r.id === id)
        const evaluatedAt = Date.now()
        if (!record || getStatus(record, evaluatedAt) === 'waiting') {
          return false
        }
        setRecords((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, evaluation: { ...input, evaluatedAt } } : r,
          ),
        )
        return true
      },
    }),
    [records, now],
  )

  return <StoreContext value={store}>{children}</StoreContext>
}

export function useConsumptions() {
  const store = use(StoreContext)
  if (!store) {
    throw new Error('useConsumptions must be used inside ConsumptionProvider')
  }
  return store
}
