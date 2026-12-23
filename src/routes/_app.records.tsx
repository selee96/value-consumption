import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { z } from 'zod'
import { useRecordDialogs } from '@/components/record-dialogs'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ValueLens } from '@/components/value-lens'
import { useConsumptions } from '@/lib/consumption-store'
import {
  formatDate,
  formatDateTime,
  formatMonth,
  formatRemaining,
  won,
} from '@/lib/format'
import {
  CATEGORIES,
  evaluationDueAt,
  getStatus,
  type Category,
  type Consumption,
  type ConsumptionStatus,
} from '@/lib/types'

const searchSchema = z.object({
  status: z.enum(['waiting', 'ready', 'done']).optional().catch(undefined),
  category: z.enum(CATEGORIES).optional().catch(undefined),
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional()
    .catch(undefined),
})

interface RecordsSearch {
  status?: ConsumptionStatus
  category?: Category
  /** YYYY-MM */
  month?: string
}

export const Route = createFileRoute('/_app/records')({
  validateSearch: (search: Record<string, unknown>): RecordsSearch =>
    searchSchema.parse(search),
  head: () => ({ meta: [{ title: '소비 기록 | 가치소비' }] }),
  component: Records,
})

const STATUS_TABS: { value: ConsumptionStatus | undefined; label: string }[] = [
  { value: undefined, label: '전체' },
  { value: 'ready', label: '평가 가능' },
  { value: 'waiting', label: '평가 대기' },
  { value: 'done', label: '평가 완료' },
]

function Records() {
  const { records, now } = useConsumptions()
  const { openCreate } = useRecordDialogs()
  const { status, category, month } = Route.useSearch()
  const navigate = Route.useNavigate()

  const months = [...new Set(records.map((r) => r.spentOn.slice(0, 7)))]
    .sort()
    .reverse()
  // Counts on the tabs respect the other two filters.
  const scoped = records.filter(
    (r) =>
      (!category || r.category === category) &&
      (!month || r.spentOn.startsWith(month)),
  )
  const visible = scoped
    .filter((r) => !status || getStatus(r, now) === status)
    .sort(
      (a, b) => b.spentOn.localeCompare(a.spentOn) || b.createdAt - a.createdAt,
    )
  const groups = new Map<string, Consumption[]>()
  for (const r of visible) {
    const key = r.spentOn.slice(0, 7)
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  const filtered = Boolean(status || category || month)

  return (
    <div>
      <h1 className="font-display text-3xl font-medium sm:text-4xl">
        소비 기록
      </h1>
      <p className="mt-3 max-w-reading text-muted-foreground">
        모든 지출을 적을 필요는 없어요. 돌아보고 싶은 소비만 남기고, 이틀 뒤에
        다시 만나세요.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-b pb-4">
        <nav aria-label="평가 상태" className="-mx-1 flex flex-wrap gap-1">
          {STATUS_TABS.map((tab) => {
            const count = tab.value
              ? scoped.filter((r) => getStatus(r, now) === tab.value).length
              : scoped.length
            return (
              <Link
                key={tab.label}
                from={Route.fullPath}
                to="."
                search={(prev) => ({ ...prev, status: tab.value })}
                resetScroll={false}
                activeOptions={{ exact: true, explicitUndefined: true }}
                className={
                  'rounded-md px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ' +
                  (status === tab.value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground')
                }
              >
                {tab.label} {count}
              </Link>
            )
          })}
        </nav>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Select
            value={month ?? 'all'}
            onValueChange={(next) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  month: next === 'all' ? undefined : next,
                }),
                resetScroll: false,
              })
            }
          >
            <SelectTrigger aria-label="월 선택" className="bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">모든 기간</SelectItem>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {formatMonth(m)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={category ?? 'all'}
            onValueChange={(next) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  category: CATEGORIES.find((c) => c === next),
                }),
                resetScroll: false,
              })
            }
          >
            <SelectTrigger aria-label="카테고리 선택" className="bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">모든 카테고리</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-5 py-16">
          <p className="font-display text-xl">
            {filtered
              ? '이 조건에 맞는 기록이 없어요.'
              : '아직 남긴 소비가 없어요.'}
          </p>
          {filtered ? (
            <Button variant="outline" asChild>
              <Link to="/records">필터 지우기</Link>
            </Button>
          ) : (
            <Button onClick={openCreate}>
              <Plus /> 첫 소비 기록하기
            </Button>
          )}
        </div>
      ) : (
        [...groups].map(([key, rows]) => (
          <section
            key={key}
            className="grid gap-x-10 gap-y-2 pt-10 lg:grid-cols-[10rem_1fr]"
          >
            <div>
              <h2 className="font-display text-lg font-semibold">
                {formatMonth(key)}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {rows.length}건, {won(rows.reduce((n, r) => n + r.amount, 0))}
              </p>
            </div>
            <ul className="divide-y border-b lg:border-t">
              {rows.map((r) => (
                <RecordRow key={r.id} record={r} now={now} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}

function RecordRow({ record, now }: { record: Consumption; now: number }) {
  const { openDetail, openEvaluate } = useRecordDialogs()
  const status = getStatus(record, now)
  const dueAt = evaluationDueAt(record)
  const meta = [formatDate(record.spentOn), record.category, record.kind]
    .filter(Boolean)
    .join(' · ')

  return (
    <li className="flex flex-wrap items-center gap-x-4 sm:flex-nowrap">
      <button
        type="button"
        onClick={() => openDetail(record.id)}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-sm py-4 text-left transition-colors outline-none hover:bg-foreground/[0.03] focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <ValueLens
          price={record.amount}
          value={record.evaluation?.value ?? null}
          pending={status === 'waiting'}
          className="size-12"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{record.title}</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {meta}
          </span>
          {status === 'waiting' && (
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {formatDateTime(dueAt)}부터 평가 ({formatRemaining(dueAt - now)})
            </span>
          )}
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-semibold tabular-nums">
            {won(record.amount)}
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground tabular-nums">
            {record.evaluation
              ? `가치 ${won(record.evaluation.value)}`
              : status === 'ready'
                ? '평가 가능'
                : '평가 대기'}
          </span>
        </span>
      </button>
      {status === 'ready' && (
        <Button
          onClick={() => openEvaluate(record.id)}
          aria-label={`${record.title} 평가하기`}
          className="mb-4 w-full sm:mb-0 sm:w-auto"
        >
          평가하기
        </Button>
      )}
    </li>
  )
}
