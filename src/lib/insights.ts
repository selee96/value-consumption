import { seoulDate } from './format'
import {
  KINDS,
  type Category,
  type Consumption,
  type Evaluation,
  type Kind,
} from './types'

/** Pure statistics over a user's records. No React, no storage. */

export type EvaluatedConsumption = Consumption & { evaluation: Evaluation }

export function isEvaluated(r: Consumption): r is EvaluatedConsumption {
  return r.evaluation !== null
}

export function valueGap(r: EvaluatedConsumption) {
  return r.evaluation.value - r.amount
}

/** Worth less than it cost, and the user would not simply do it again. */
export function isRegret(r: EvaluatedConsumption) {
  return valueGap(r) < 0 && r.evaluation.again !== 'yes'
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

export function getTotals(records: Consumption[]) {
  const evaluated = records.filter(isEvaluated)
  const evaluatedSpent = sum(evaluated.map((r) => r.amount))
  const value = sum(evaluated.map((r) => r.evaluation.value))
  return {
    count: records.length,
    spent: sum(records.map((r) => r.amount)),
    evaluatedCount: evaluated.length,
    evaluatedSpent,
    value,
    /** Compared only against evaluated spending, so both sides cover the same records. */
    gap: value - evaluatedSpent,
    satisfaction: evaluated.length
      ? sum(evaluated.map((r) => r.evaluation.satisfaction)) / evaluated.length
      : null,
  }
}

export interface MonthStat {
  month: string
  /** Every record of the month, evaluated or not. */
  totalSpent: number
  evaluatedSpent: number
  value: number
}

/** The last `length` calendar months in Seoul, oldest first. */
export function getMonthly(
  records: Consumption[],
  now: number,
  length = 6,
): MonthStat[] {
  const [year, month] = seoulDate(now).split('-').map(Number)
  return Array.from({ length }, (_, i) => {
    const key = new Date(Date.UTC(year, month - length + i, 1))
      .toISOString()
      .slice(0, 7)
    const inMonth = records.filter((r) => r.spentOn.startsWith(key))
    const evaluated = inMonth.filter(isEvaluated)
    return {
      month: key,
      totalSpent: sum(inMonth.map((r) => r.amount)),
      evaluatedSpent: sum(evaluated.map((r) => r.amount)),
      value: sum(evaluated.map((r) => r.evaluation.value)),
    }
  })
}

export interface CategoryStat {
  category: Category | '미분류'
  count: number
  spent: number
  value: number
  /** Subjective value received for every 1,000 won spent. */
  per1000: number
}

export function getByCategory(records: Consumption[]): CategoryStat[] {
  const groups = new Map<CategoryStat['category'], EvaluatedConsumption[]>()
  for (const r of records.filter(isEvaluated)) {
    const key = r.category ?? '미분류'
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  return [...groups]
    .map(([category, rows]) => {
      const spent = sum(rows.map((r) => r.amount))
      const value = sum(rows.map((r) => r.evaluation.value))
      return {
        category,
        count: rows.length,
        spent,
        value,
        per1000: Math.round((value / spent) * 1000),
      }
    })
    .sort((a, b) => b.per1000 - a.per1000)
}

export interface KindStat {
  kind: Kind
  count: number
  satisfaction: number
  regrets: number
}

/** Highest average satisfaction first. */
export function getByKind(records: Consumption[]): KindStat[] {
  const evaluated = records.filter(isEvaluated)
  return KINDS.map((kind) => {
    const rows = evaluated.filter((r) => r.kind === kind)
    return {
      kind,
      count: rows.length,
      satisfaction: rows.length
        ? sum(rows.map((r) => r.evaluation.satisfaction)) / rows.length
        : 0,
      regrets: rows.filter(isRegret).length,
    }
  })
    .filter((k) => k.count > 0)
    .sort((a, b) => b.satisfaction - a.satisfaction)
}

/** A regret counts as a pattern once it has happened at least twice. */
export function getRegretPattern(kinds: KindStat[]): KindStat | null {
  const repeated = kinds.filter((k) => k.regrets >= 2)
  if (!repeated.length) return null
  return repeated.reduce((worst, k) =>
    k.regrets / k.count > worst.regrets / worst.count ? k : worst,
  )
}

export function getTop(records: Consumption[], limit = 5) {
  const ranked = records
    .filter(isEvaluated)
    .sort((a, b) => valueGap(b) - valueGap(a))
  return {
    best: ranked.filter((r) => valueGap(r) > 0).slice(0, limit),
    worst: ranked
      .filter((r) => valueGap(r) < 0)
      .reverse()
      .slice(0, limit),
  }
}
