/** Domain model. The database schema of the next milestone mirrors these shapes. */

export const CATEGORIES = [
  '식사',
  '카페·간식',
  '쇼핑·패션',
  '문화·여가',
  '여행',
  '배움',
  '건강',
  '생활',
  '선물',
] as const
export type Category = (typeof CATEGORIES)[number]

/** Why the money was spent, as opposed to what it was spent on. */
export const KINDS = ['계획', '필요', '함께', '충동', '습관'] as const
export type Kind = (typeof KINDS)[number]

export const AGAIN_OPTIONS = [
  { value: 'yes', label: '예' },
  { value: 'depends', label: '상황에 따라' },
  { value: 'no', label: '아니오' },
] as const
export type Again = (typeof AGAIN_OPTIONS)[number]['value']

export interface Evaluation {
  /** Subjective value in won, entered by the user. */
  value: number
  /** 1–10 */
  satisfaction: number
  comment: string
  again: Again
  evaluatedAt: number
}

export interface Consumption {
  id: string
  title: string
  /** Price paid, in won. */
  amount: number
  /** Calendar date in Asia/Seoul, YYYY-MM-DD. */
  spentOn: string
  category: Category | null
  kind: Kind | null
  note: string
  photoUrl: string | null
  /** Epoch ms. The evaluation window counts from here, not from `spentOn`. */
  createdAt: number
  evaluation: Evaluation | null
}

export type ConsumptionStatus = 'waiting' | 'ready' | 'done'

export const EVALUATION_DELAY_MS = 48 * 60 * 60 * 1000

export function evaluationDueAt(record: Consumption) {
  return record.createdAt + EVALUATION_DELAY_MS
}

export function getStatus(record: Consumption, now: number): ConsumptionStatus {
  if (record.evaluation) return 'done'
  return now >= evaluationDueAt(record) ? 'ready' : 'waiting'
}
