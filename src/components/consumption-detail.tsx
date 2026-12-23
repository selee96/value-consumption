import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ValueLens } from '@/components/value-lens'
import {
  formatDate,
  formatDateTime,
  formatRemaining,
  signedWon,
  won,
} from '@/lib/format'
import {
  AGAIN_OPTIONS,
  evaluationDueAt,
  getStatus,
  type Consumption,
} from '@/lib/types'

export function ConsumptionDetail({
  record,
  now,
  onEdit,
  onEvaluate,
  onDelete,
}: {
  record: Consumption
  now: number
  onEdit: () => void
  onEvaluate: () => void
  onDelete: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const status = getStatus(record, now)
  const { evaluation } = record
  const dueAt = evaluationDueAt(record)
  const tags = [record.category, record.kind].filter(Boolean).join(' · ')

  return (
    <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-6 pb-6">
      <div className="flex items-center gap-5 rounded-lg bg-muted p-5">
        <ValueLens
          price={record.amount}
          value={evaluation?.value ?? null}
          pending={status === 'waiting'}
          className="size-24"
        />
        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1">
          <dt className="text-sm text-muted-foreground">쓴 돈</dt>
          <dd className="font-semibold">{won(record.amount)}</dd>
          <dt className="text-sm text-muted-foreground">얻은 가치</dt>
          <dd className="font-semibold">
            {evaluation ? won(evaluation.value) : '평가 전'}
          </dd>
          {evaluation && (
            <>
              <dt className="text-sm text-muted-foreground">차이</dt>
              <dd className="font-semibold">
                {signedWon(evaluation.value - record.amount)}
              </dd>
            </>
          )}
        </dl>
      </div>

      {evaluation ? (
        <section className="grid gap-4">
          <h3 className="text-sm font-medium text-muted-foreground">
            이틀 뒤의 회고
          </h3>
          <p className="font-display text-lg leading-relaxed whitespace-pre-line">
            {evaluation.comment}
          </p>
          <p className="text-sm text-muted-foreground">
            만족도 {evaluation.satisfaction}점 · 다시 한다면{' '}
            {AGAIN_OPTIONS.find((o) => o.value === evaluation.again)?.label}
          </p>
        </section>
      ) : status === 'ready' ? (
        <section className="grid gap-3">
          <p>이틀이 지났어요. 지금의 눈으로 이 소비를 다시 볼 시간입니다.</p>
          <Button size="lg" onClick={onEvaluate}>
            평가하기
          </Button>
        </section>
      ) : (
        <p>
          {formatRemaining(dueAt - now)} 평가할 수 있어요. 그때까지는 그대로
          두세요.
        </p>
      )}

      {(record.note || record.photoUrl) && (
        <section className="grid gap-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            그때의 메모
          </h3>
          {record.note && (
            <p className="leading-relaxed whitespace-pre-line">{record.note}</p>
          )}
          {record.photoUrl && (
            <img
              src={record.photoUrl}
              alt={`${record.title} 사진`}
              className="rounded-md border"
            />
          )}
        </section>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t pt-5 text-sm">
        <dt className="text-muted-foreground">소비한 날</dt>
        <dd>{formatDate(record.spentOn)}</dd>
        {tags && (
          <>
            <dt className="text-muted-foreground">분류</dt>
            <dd>{tags}</dd>
          </>
        )}
        <dt className="text-muted-foreground">기록한 시각</dt>
        <dd>{formatDateTime(record.createdAt)}</dd>
        <dt className="text-muted-foreground">평가 예정</dt>
        <dd>{formatDateTime(dueAt)}부터</dd>
        <dt className="text-muted-foreground">평가 완료</dt>
        <dd>{evaluation ? formatDateTime(evaluation.evaluatedAt) : '아직'}</dd>
      </dl>

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-5">
        {confirming ? (
          <>
            <p className="mr-auto text-sm">이 기록을 삭제할까요?</p>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              취소
            </Button>
            <Button variant="destructive" onClick={onDelete}>
              삭제
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onEdit}>
              <Pencil /> 기록 수정
            </Button>
            {evaluation && (
              <Button variant="outline" onClick={onEvaluate}>
                평가 수정
              </Button>
            )}
            <Button
              variant="ghost"
              className="ml-auto text-destructive"
              onClick={() => setConfirming(true)}
            >
              <Trash2 /> 삭제
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
