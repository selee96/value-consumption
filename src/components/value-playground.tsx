import { useState } from 'react'
import { ValueLens } from '@/components/value-lens'
import { signedWon, won } from '@/lib/format'

const PRICE = 5_000

const STORIES = [
  {
    value: 8_000,
    label: '친구와 나눈 대화',
    comment: '좋은 대화를 나눴다. 단순한 커피값 이상의 가치가 있었다.',
  },
  {
    value: 1_000,
    label: '습관처럼 산 한 잔',
    comment: '별다른 필요 없이 샀다. 집에서 내려 마셨어도 충분했다.',
  },
]

/** Landing demo: one coffee, and the visitor decides what it was worth. */
export function ValuePlayground() {
  const [value, setValue] = useState(STORIES[0].value)
  const story = STORIES.find((s) => s.value === value)

  return (
    <div className="grid justify-items-center gap-6">
      <ValueLens
        price={PRICE}
        value={value}
        className="-my-4 size-80 sm:size-[26rem]"
      />
      <div className="w-full max-w-sm">
        <dl className="flex items-end justify-between gap-6">
          <div>
            <dt className="text-sm text-muted-foreground">커피 한 잔, 쓴 돈</dt>
            <dd className="mt-1 text-xl font-semibold">{won(PRICE)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-sm text-muted-foreground">
              이틀 뒤, 얻은 가치
            </dt>
            <dd className="mt-1 text-xl font-semibold">{won(value)}</dd>
          </div>
        </dl>
        <input
          type="range"
          aria-label="커피 한 잔의 가치 매겨 보기"
          aria-valuetext={won(value)}
          min={0}
          max={15_000}
          step={500}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="mt-4 h-6 w-full"
        />
        <p aria-live="polite" className="mt-2 min-h-12 text-sm">
          {story
            ? `“${story.comment}”`
            : value === PRICE
              ? '쓴 만큼의 가치였어요.'
              : `당신에게는 쓴 돈보다 ${signedWon(value - PRICE)}.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {STORIES.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={s.value === value}
              onClick={() => setValue(s.value)}
              className="h-9 rounded-md border border-input px-3 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
