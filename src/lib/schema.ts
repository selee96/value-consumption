import { z } from 'zod'
import { CATEGORIES, KINDS } from './types'

/**
 * Input rules shared by the forms. Reuse these in the server functions when
 * records move to the database, so both sides enforce the same limits.
 */

const wonAmount = (message: string, min: number) =>
  z
    .number({ error: message })
    .int('원 단위 정수로 입력해 주세요.')
    .min(min, message)
    .max(1_000_000_000, '10억 원 이하로 입력해 주세요.')

export const consumptionSchema = (today: string) =>
  z.object({
    title: z
      .string()
      .trim()
      .min(1, '무엇에 썼는지 적어 주세요.')
      .max(60, '60자 이내로 적어 주세요.'),
    amount: wonAmount('지출한 금액을 입력해 주세요.', 1),
    spentOn: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, '소비한 날짜를 골라 주세요.')
      .refine((date) => date <= today, '오늘까지의 날짜만 고를 수 있어요.'),
    category: z.enum(CATEGORIES).nullable(),
    kind: z.enum(KINDS).nullable(),
    note: z.string().trim().max(500, '500자 이내로 적어 주세요.'),
    photoUrl: z.string().nullable(),
  })

export type ConsumptionInput = z.infer<ReturnType<typeof consumptionSchema>>

export const evaluationSchema = z.object({
  value: wonAmount('이 소비의 가치를 원 단위로 매겨 주세요.', 0),
  satisfaction: z
    .number({ error: '만족도를 골라 주세요.' })
    .int()
    .min(1)
    .max(10),
  comment: z
    .string()
    .trim()
    .min(1, '한 줄이라도 회고를 남겨 주세요.')
    .max(1000, '1,000자 이내로 적어 주세요.'),
  again: z.enum(['yes', 'depends', 'no'], {
    error: '다시 같은 소비를 할지 골라 주세요.',
  }),
})

export type EvaluationInput = z.infer<typeof evaluationSchema>

/** First message per field, keyed by field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form')
    errors[field] ??= issue.message
  }
  return errors
}
