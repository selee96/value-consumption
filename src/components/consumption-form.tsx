import { useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import {
  ChoiceGroup,
  Field,
  FieldError,
  WonInput,
} from '@/components/form-fields'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { seoulDate } from '@/lib/format'
import {
  consumptionSchema,
  fieldErrors,
  type ConsumptionInput,
} from '@/lib/schema'
import {
  CATEGORIES,
  KINDS,
  type Category,
  type Consumption,
  type Kind,
} from '@/lib/types'

const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const categoryOptions = CATEGORIES.map((c) => ({ value: c, label: c }))
const kindOptions = KINDS.map((k) => ({ value: k, label: k }))

export function ConsumptionForm({
  record,
  now,
  onSubmit,
  onCancel,
}: {
  record?: Consumption
  now: number
  onSubmit: (input: ConsumptionInput) => void
  onCancel: () => void
}) {
  const today = seoulDate(now)
  const [title, setTitle] = useState(record?.title ?? '')
  const [amount, setAmount] = useState<number | null>(record?.amount ?? null)
  const [spentOn, setSpentOn] = useState(record?.spentOn ?? today)
  const [category, setCategory] = useState<Category | null>(
    record?.category ?? null,
  )
  const [kind, setKind] = useState<Kind | null>(record?.kind ?? null)
  const [note, setNote] = useState(record?.note ?? '')
  const [photoUrl, setPhotoUrl] = useState(record?.photoUrl ?? null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function selectPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((e) => ({ ...e, photoUrl: '이미지 파일만 첨부할 수 있어요.' }))
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((e) => ({ ...e, photoUrl: '5MB 이하의 사진을 골라 주세요.' }))
      return
    }
    setErrors((e) => ({ ...e, photoUrl: '' }))
    setPhotoUrl(URL.createObjectURL(file))
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = consumptionSchema(seoulDate(Date.now())).safeParse({
      title,
      amount,
      spentOn,
      category,
      kind,
      note,
      photoUrl,
    })
    if (!result.success) {
      setErrors(fieldErrors(result.error))
      return
    }
    onSubmit(result.data)
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-6">
      <Field id="title" label="무엇에 썼나요" error={errors.title}>
        <Input
          id="title"
          required
          maxLength={60}
          placeholder="예: 친구와 마신 커피"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={Boolean(errors.title) || undefined}
          aria-describedby={errors.title ? 'title-error' : undefined}
          className="h-11"
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
        <Field id="amount" label="실제 지출 금액" error={errors.amount}>
          <WonInput
            id="amount"
            value={amount}
            onChange={setAmount}
            invalid={Boolean(errors.amount)}
          />
        </Field>
        <Field id="spentOn" label="소비 날짜" error={errors.spentOn}>
          <Input
            id="spentOn"
            type="date"
            required
            max={today}
            value={spentOn}
            onChange={(e) => setSpentOn(e.target.value)}
            aria-invalid={Boolean(errors.spentOn) || undefined}
            aria-describedby={errors.spentOn ? 'spentOn-error' : undefined}
            className="h-11"
          />
        </Field>
      </div>

      <div className="grid gap-2">
        <p id="kind-label" className="text-sm font-medium">
          어떤 마음으로 썼나요{' '}
          <span className="font-normal text-muted-foreground">선택</span>
        </p>
        <ChoiceGroup
          labelledBy="kind-label"
          options={kindOptions}
          value={kind}
          onChange={setKind}
          clearable
        />
      </div>

      <div className="grid gap-2">
        <p id="category-label" className="text-sm font-medium">
          카테고리{' '}
          <span className="font-normal text-muted-foreground">선택</span>
        </p>
        <ChoiceGroup
          labelledBy="category-label"
          options={categoryOptions}
          value={category}
          onChange={setCategory}
          clearable
        />
      </div>

      <Field
        id="note"
        label="그때의 상황이나 이유"
        optional
        error={errors.note}
      >
        <Textarea
          id="note"
          maxLength={500}
          placeholder="이틀 뒤의 내가 읽을 메모"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="min-h-20"
        />
      </Field>

      <div className="grid gap-2">
        {photoUrl ? (
          <div className="relative w-fit">
            <img
              src={photoUrl}
              alt="첨부한 사진 미리보기"
              className="max-h-48 rounded-md border"
            />
            <Button
              type="button"
              size="icon-sm"
              aria-label="사진 빼기"
              onClick={() => setPhotoUrl(null)}
              className="absolute top-2 right-2"
            >
              <X />
            </Button>
          </div>
        ) : (
          <label className="flex h-11 w-fit cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground transition-colors focus-within:ring-[3px] focus-within:ring-ring/50 hover:bg-accent">
            <ImagePlus aria-hidden="true" className="size-4" />
            사진 첨부 (선택, 5MB 이하)
            <input
              type="file"
              accept="image/*"
              onChange={selectPhoto}
              className="sr-only"
            />
          </label>
        )}
        <FieldError id="photo-error" message={errors.photoUrl} />
      </div>

      <div className="flex justify-end gap-2 border-t pt-5">
        <Button type="button" variant="ghost" size="lg" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" size="lg">
          {record ? '수정 저장' : '기록하기'}
        </Button>
      </div>
    </form>
  )
}
