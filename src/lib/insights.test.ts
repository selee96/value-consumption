import { describe, expect, it } from 'vitest'
import { buildSampleRecords } from './fixtures'
import { seoulDate } from './format'
import { getMonthly, getTop, getTotals, valueGap } from './insights'
import { consumptionSchema, evaluationSchema } from './schema'
import { EVALUATION_DELAY_MS, getStatus } from './types'

const NOW = Date.UTC(2026, 11, 22, 3, 0)
const records = buildSampleRecords(NOW)

describe('evaluation window', () => {
  const record = { ...records[0], createdAt: NOW, evaluation: null }

  it('opens exactly 48 hours after the record was created', () => {
    expect(getStatus(record, NOW + EVALUATION_DELAY_MS - 1)).toBe('waiting')
    expect(getStatus(record, NOW + EVALUATION_DELAY_MS)).toBe('ready')
  })
})

describe('statistics', () => {
  it('compares value only with evaluated spending', () => {
    const totals = getTotals(records)
    expect(totals.gap).toBe(totals.value - totals.evaluatedSpent)
    expect(totals.spent).toBeGreaterThan(totals.evaluatedSpent)
    expect(getTotals([]).satisfaction).toBeNull()
  })

  it('ends the monthly series with the current month in Seoul', () => {
    const months = getMonthly(records, NOW).map((m) => m.month)
    expect(months).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ])
  })

  it('ranks the largest gains and losses first', () => {
    const { best, worst } = getTop(records)
    expect(valueGap(best[0])).toBeGreaterThanOrEqual(valueGap(best[1]))
    expect(valueGap(worst[0])).toBeLessThanOrEqual(valueGap(worst[1]))
  })
})

describe('dates and validation', () => {
  it('uses the Seoul calendar day', () => {
    expect(seoulDate(Date.UTC(2026, 11, 21, 15, 0))).toBe('2026-12-22')
  })

  it('rejects future dates, missing amounts and out-of-range scores', () => {
    const input = {
      title: '커피',
      amount: 5000,
      spentOn: '2026-12-22',
      category: null,
      kind: null,
      note: '',
      photoUrl: null,
    }
    const schema = consumptionSchema('2026-12-22')
    expect(schema.safeParse(input).success).toBe(true)
    expect(schema.safeParse({ ...input, spentOn: '2026-12-23' }).success).toBe(
      false,
    )
    expect(schema.safeParse({ ...input, amount: null }).success).toBe(false)
    expect(
      evaluationSchema.safeParse({
        value: 0,
        satisfaction: 11,
        comment: '회고',
        again: 'no',
      }).success,
    ).toBe(false)
  })
})
