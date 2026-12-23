import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { CategoryChart, KindChart, MonthlyChart } from '@/components/charts'
import { useRecordDialogs } from '@/components/record-dialogs'
import { Button } from '@/components/ui/button'
import { ValueLens } from '@/components/value-lens'
import { useConsumptions } from '@/lib/consumption-store'
import {
  formatDate,
  formatDateTime,
  formatRemaining,
  seoulDate,
  signedWon,
  won,
} from '@/lib/format'
import {
  getByCategory,
  getByKind,
  getMonthly,
  getRegretPattern,
  getTop,
  getTotals,
  isEvaluated,
  valueGap,
  type EvaluatedConsumption,
} from '@/lib/insights'
import { evaluationDueAt, getStatus, type Consumption } from '@/lib/types'

export const Route = createFileRoute('/_app/dashboard')({
  head: () => ({ meta: [{ title: '대시보드 | 가치소비' }] }),
  component: Dashboard,
})

function headline(gap: number) {
  if (gap > 0) return '지금까지의 소비는, 쓴 돈보다 더 많은 것을 남겼어요.'
  if (gap < 0) return '지금까지의 소비는, 쓴 돈만큼 남기지 못했어요.'
  return '지금까지의 소비는, 딱 쓴 만큼 남겼어요.'
}

function Dashboard() {
  const { records, now } = useConsumptions()
  const totals = getTotals(records)
  const kinds = getByKind(records)
  const pattern = getRegretPattern(kinds)
  const top = getTop(records)
  const ready = records
    .filter((r) => getStatus(r, now) === 'ready')
    .sort((a, b) => a.createdAt - b.createdAt)
  const waiting = records
    .filter((r) => getStatus(r, now) === 'waiting')
    .sort((a, b) => a.createdAt - b.createdAt)
  const recent = records
    .filter(isEvaluated)
    .sort((a, b) => b.evaluation.evaluatedAt - a.evaluation.evaluatedAt)
    .slice(0, 3)
  const hasEvaluations = totals.evaluatedCount > 0

  return (
    <div className="grid gap-16 sm:gap-20">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_26rem] lg:gap-14">
        <section>
          <p className="text-sm text-muted-foreground">
            {formatDate(seoulDate(now))}
          </p>
          <h1 className="mt-3 max-w-lg font-display text-3xl leading-snug font-medium text-balance sm:text-4xl sm:leading-snug">
            {hasEvaluations
              ? headline(totals.gap)
              : '첫 평가를 마치면, 내 소비가 남긴 것이 보이기 시작해요.'}
          </h1>
          {hasEvaluations && (
            <>
              <p className="mt-8 text-5xl font-semibold tracking-tight sm:text-6xl">
                {signedWon(totals.gap)}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                평가를 마친 {totals.evaluatedCount}건의 가치 합계에서 실제
                지출을 뺀 값
              </p>
            </>
          )}
        </section>
        <ReadyPanel ready={ready} waiting={waiting} now={now} />
      </div>

      <section aria-label="소비 현황">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-y py-6 lg:grid-cols-4">
          <Stat
            label="총 소비 금액"
            value={won(totals.spent)}
            note={`기록 ${totals.count}건 전체`}
          />
          <Stat
            label="소비 가치 총합"
            value={won(totals.value)}
            note={`같은 소비의 실제 지출 ${won(totals.evaluatedSpent)}`}
          />
          <Stat
            label="평가 완료"
            value={`${totals.evaluatedCount}건`}
            note={`평가 전 ${totals.count - totals.evaluatedCount}건`}
          />
          <Stat
            label="평균 만족도"
            value={totals.satisfaction?.toFixed(1) ?? '–'}
            note="10점 만점"
          />
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">
          가치와 만족도는 모두 내가 직접 매긴 주관적인 평가예요.
        </p>
      </section>

      <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-14">
        <section>
          <SectionTitle>평가를 기다리는 소비</SectionTitle>
          {waiting.length ? (
            <ul className="divide-y border-t">
              {waiting.map((r) => (
                <WaitingRow key={r.id} record={r} now={now} />
              ))}
            </ul>
          ) : (
            <p className="border-t py-5 text-muted-foreground">
              기다리는 소비가 없어요. 오늘 마음에 걸리는 소비가 있었다면 남겨
              보세요.
            </p>
          )}
        </section>
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <SectionTitle>최근에 평가한 소비</SectionTitle>
            <Link
              to="/records"
              search={{ status: 'done' }}
              className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              모두 보기 <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          {recent.length ? (
            <ul className="divide-y border-t">
              {recent.map((r) => (
                <RecentRow key={r.id} record={r} />
              ))}
            </ul>
          ) : (
            <p className="border-t py-5 text-muted-foreground">
              평가를 마친 소비가 여기에 모여요.
            </p>
          )}
        </section>
      </div>

      {hasEvaluations && (
        <>
          <div className="grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-14">
            <section>
              <SectionTitle note="평가를 마친 소비만 비교해요">
                월별 지출과 가치
              </SectionTitle>
              <div className="rounded-lg border bg-card p-5 sm:p-7">
                <MonthlyChart data={getMonthly(records, now)} />
              </div>
            </section>
            <section>
              <SectionTitle
                note={
                  pattern
                    ? `반복해서 후회한 건 ‘${pattern.kind}’ 소비예요`
                    : '아직 반복된 후회는 없어요'
                }
              >
                소비 유형별 만족도
              </SectionTitle>
              <KindChart data={kinds} />
            </section>
          </div>

          <section>
            <SectionTitle note="가운데 선이 1,000원, 쓴 만큼 얻은 지점이에요">
              카테고리별로 1,000원이 남긴 가치
            </SectionTitle>
            <CategoryChart data={getByCategory(records)} />
          </section>

          <div className="grid gap-12 md:grid-cols-2 md:gap-10 lg:gap-14">
            <TopList
              title="가치 있던 소비 TOP 5"
              records={top.best}
              empty="쓴 돈보다 가치를 높게 매긴 소비가 아직 없어요."
            />
            <TopList
              title="아쉬웠던 소비 TOP 5"
              records={top.worst}
              empty="쓴 돈보다 가치를 낮게 매긴 소비가 아직 없어요."
            />
          </div>
        </>
      )}
    </div>
  )
}

function SectionTitle({
  children,
  note,
}: {
  children: React.ReactNode
  note?: string
}) {
  return (
    <div className="mb-5">
      <h2 className="font-display text-xl font-semibold">{children}</h2>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
    </div>
  )
}

function Stat({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note: string
}) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1.5 text-xl font-semibold sm:text-2xl">{value}</dd>
      <dd className="mt-1 text-xs text-muted-foreground">{note}</dd>
    </div>
  )
}

function ReadyPanel({
  ready,
  waiting,
  now,
}: {
  ready: Consumption[]
  waiting: Consumption[]
  now: number
}) {
  const { openEvaluate } = useRecordDialogs()

  if (!ready.length) {
    return (
      <section className="rounded-lg border bg-card p-6">
        <h2 className="font-display text-xl font-semibold">
          지금 평가할 소비는 없어요
        </h2>
        <p className="mt-2 text-muted-foreground">
          {waiting.length
            ? `다음 평가는 ${formatRemaining(evaluationDueAt(waiting[0]) - now)}, ‘${waiting[0].title}’입니다.`
            : '새로 기록하면 48시간 뒤 이 자리에 나타나요.'}
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-lg bg-primary p-6 text-primary-foreground sm:p-7">
      <h2 className="font-display text-xl font-semibold">
        이틀이 지난 소비 {ready.length}건
      </h2>
      <p className="mt-1.5 text-sm text-primary-foreground/75">
        지금 평가할 수 있어요.
      </p>
      <ul className="mt-5 divide-y divide-primary-foreground/15 border-t border-primary-foreground/15">
        {ready.slice(0, 4).map((r) => (
          <li key={r.id} className="flex items-center gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{r.title}</p>
              <p className="mt-0.5 text-sm text-primary-foreground/75">
                {won(r.amount)}, {formatDate(r.spentOn)}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => openEvaluate(r.id)}
              aria-label={`${r.title} 평가하기`}
            >
              평가하기
            </Button>
          </li>
        ))}
      </ul>
      {ready.length > 4 && (
        <Link
          to="/records"
          search={{ status: 'ready' }}
          className="mt-2 inline-block text-sm underline underline-offset-4"
        >
          {ready.length - 4}건 더 보기
        </Link>
      )}
    </section>
  )
}

const rowClass =
  'flex w-full items-center gap-4 rounded-sm py-4 text-left transition-colors outline-none hover:bg-foreground/[0.03] focus-visible:ring-[3px] focus-visible:ring-ring/50'

function WaitingRow({ record, now }: { record: Consumption; now: number }) {
  const { openDetail } = useRecordDialogs()
  const dueAt = evaluationDueAt(record)
  return (
    <li>
      <button
        type="button"
        onClick={() => openDetail(record.id)}
        className={rowClass}
      >
        <ValueLens price={record.amount} value={null} pending />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{record.title}</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {formatDateTime(dueAt)}부터 평가
          </span>
        </span>
        <span className="shrink-0 text-sm">{formatRemaining(dueAt - now)}</span>
      </button>
    </li>
  )
}

function RecentRow({ record }: { record: EvaluatedConsumption }) {
  const { openDetail } = useRecordDialogs()
  return (
    <li>
      <button
        type="button"
        onClick={() => openDetail(record.id)}
        className={rowClass}
      >
        <ValueLens
          price={record.amount}
          value={record.evaluation.value}
          className="size-14"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{record.title}</span>
          <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
            {record.evaluation.comment}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-semibold">
            {signedWon(valueGap(record))}
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            만족도 {record.evaluation.satisfaction}
          </span>
        </span>
      </button>
    </li>
  )
}

function TopList({
  title,
  records,
  empty,
}: {
  title: string
  records: EvaluatedConsumption[]
  empty: string
}) {
  const { openDetail } = useRecordDialogs()
  return (
    <section>
      <SectionTitle note="쓴 돈과 매긴 가치의 차이가 큰 순서">
        {title}
      </SectionTitle>
      {records.length ? (
        <ol className="divide-y border-t">
          {records.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => openDetail(r.id)}
                className={rowClass}
              >
                <ValueLens price={r.amount} value={r.evaluation.value} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{r.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {won(r.amount)} → {won(r.evaluation.value)}
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">
                  {signedWon(valueGap(r))}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="border-t py-5 text-muted-foreground">{empty}</p>
      )}
    </section>
  )
}
