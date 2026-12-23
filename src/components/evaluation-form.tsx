import { useState } from 'react'
import {
  ChoiceGroup,
  Field,
  FieldError,
  WonInput,
} from '@/components/form-fields'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ValueLens } from '@/components/value-lens'
import { signedWon, won } from '@/lib/format'
import {
  evaluationSchema,
  fieldErrors,
  type EvaluationInput,
} from '@/lib/schema'
import { AGAIN_OPTIONS, type Again, type Consumption } from '@/lib/types'

const SCORES = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: String(i + 1),
}))

function sliderStep(amount: number) {
  if (amount >= 100_000) return 1000
  if (amount >= 10_000) return 500
  return 100
}

export function EvaluationForm({
  record,
  onSubmit,
  onCancel,
}: {
  record: Consumption
  onSubmit: (input: EvaluationInput) => void
  onCancel: () => void
}) {
  const saved = record.evaluation
  const [value, setValue] = useState<number | null>(saved?.value ?? null)
  const [satisfaction, setSatisfaction] = useState<number | null>(
    saved?.satisfaction ?? null,
  )
  const [again, setAgain] = useState<Again | null>(saved?.again ?? null)
  const [comment, setComment] = useState(saved?.comment ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const step = sliderStep(record.amount)
  const max = Math.ceil((record.amount * 3) / step) * step

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = evaluationSchema.safeParse({
      value,
      satisfaction,
      comment,
      again,
    })
    if (!result.success) {
      setErrors(fieldErrors(result.error))
      return
    }
    onSubmit(result.data)
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-7">
      <div className="grid items-center gap-4 rounded-lg bg-muted p-5 sm:grid-cols-[auto_1fr] sm:gap-6">
        <ValueLens
          price={record.amount}
          value={value}
          className="mx-auto size-36"
        />
        <div className="grid gap-3">
          <p className="text-sm text-muted-foreground">
            쓴 돈 <span className="text-foreground">{won(record.amount)}</span>
          </p>
          <Field
            id="value"
            label="지금 생각하는 실제 가치"
            error={errors.value}
          >
            <WonInput
              id="value"
              value={value}
              onChange={setValue}
              invalid={Boolean(errors.value)}
              className="bg-card font-semibold"
            />
          </Field>
          <input
            type="range"
            aria-label="가치 조절"
            aria-valuetext={value === null ? '아직 매기지 않음' : won(value)}
            min={0}
            max={max}
            step={step}
            value={Math.min(value ?? record.amount, max)}
            onChange={(e) => setValue(Number(e.target.value))}
            className="h-6 w-full"
          />
          <p aria-live="polite" className="min-h-5 text-sm">
            {value === null
              ? '정답은 없어요. 내 기준으로 매기면 됩니다.'
              : value === record.amount
                ? '쓴 만큼의 가치'
                : `쓴 돈보다 ${signedWon(value - record.amount)}`}
          </p>
        </div>
      </div>

      <div className="grid gap-2">
        <p id="satisfaction-label" className="text-sm font-medium">
          만족도{' '}
          <span className="font-normal text-muted-foreground">
            1 아쉬움 – 10 만족
          </span>
        </p>
        <ChoiceGroup
          labelledBy="satisfaction-label"
          options={SCORES}
          value={satisfaction}
          onChange={setSatisfaction}
          className="grid grid-cols-5 sm:grid-cols-10"
          itemClassName="px-0"
        />
        <FieldError id="satisfaction-error" message={errors.satisfaction} />
      </div>

      <div className="grid gap-2">
        <p id="again-label" className="text-sm font-medium">
          같은 상황이라면 다시 같은 소비를 할까요?
        </p>
        <ChoiceGroup
          labelledBy="again-label"
          options={AGAIN_OPTIONS}
          value={again}
          onChange={setAgain}
        />
        <FieldError id="again-error" message={errors.again} />
      </div>

      <Field id="comment" label="회고" error={errors.comment}>
        <Textarea
          id="comment"
          maxLength={1000}
          placeholder="이틀이 지난 지금, 무엇이 남았나요?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-invalid={Boolean(errors.comment) || undefined}
          aria-describedby={errors.comment ? 'comment-error' : undefined}
          className="min-h-24"
        />
      </Field>

      <div className="flex justify-end gap-2 border-t pt-5">
        <Button type="button" variant="ghost" size="lg" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" size="lg">
          평가 저장
        </Button>
      </div>
    </form>
  )
}
