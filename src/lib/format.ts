/** Formatting helpers. All dates are Asia/Seoul, which is UTC+9 all year. */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const pad = (n: number) => String(n).padStart(2, '0')

export function won(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`
}

export function signedWon(amount: number) {
  const sign = amount > 0 ? '+' : amount < 0 ? '−' : ''
  return `${sign}${won(Math.abs(amount))}`
}

/** 124000 → "12.4만" for chart axes. */
export function compactWon(amount: number) {
  if (amount < 10_000) return amount.toLocaleString('ko-KR')
  return `${Number((amount / 10_000).toFixed(1)).toLocaleString('ko-KR')}만`
}

/** Epoch ms → YYYY-MM-DD in Seoul. */
export function seoulDate(ms: number) {
  return new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 10)
}

/** YYYY-MM-DD → "12월 22일 (화)" */
export function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
  return `${month}월 ${day}일 (${weekday})`
}

/** Epoch ms → "12월 24일 14:20" in Seoul. */
export function formatDateTime(ms: number) {
  const d = new Date(ms + KST_OFFSET_MS)
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

/** YYYY-MM → "2026년 12월" */
export function formatMonth(month: string) {
  const [year, m] = month.split('-').map(Number)
  return `${year}년 ${m}월`
}

export function formatRemaining(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  if (days > 0) return hours > 0 ? `${days}일 ${hours}시간 뒤` : `${days}일 뒤`
  if (hours > 0) return `${hours}시간 뒤`
  return `${minutes}분 뒤`
}
