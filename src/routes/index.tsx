import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { KindChart } from '@/components/charts'
import { Button } from '@/components/ui/button'
import { ValueLens } from '@/components/value-lens'
import { ValuePlayground } from '@/components/value-playground'
import { buildSampleRecords } from '@/lib/fixtures'
import { getByKind } from '@/lib/insights'

export const Route = createFileRoute('/')({
  component: Home,
})

// Kind statistics don't depend on the date, so a fixed clock is enough here.
const sampleKinds = getByKind(buildSampleRecords(0))

function Home() {
  return (
    <div className="min-h-svh">
      <header className="mx-auto flex h-20 max-w-content items-center justify-between px-4 sm:px-6">
        <Brand />
        <Button variant="ghost" asChild>
          <Link to="/dashboard">
            둘러보기 <ArrowRight />
          </Link>
        </Button>
      </header>

      <main>
        <section className="mx-auto grid max-w-content items-center gap-14 px-4 pt-10 pb-24 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:pt-14 lg:pb-32">
          <div>
            <h1 className="font-display text-5xl leading-tight font-medium sm:text-6xl sm:leading-tight">
              같은 5,000원,
              <br />
              다른 가치.
            </h1>
            <p className="mt-7 max-w-md text-lg leading-relaxed text-muted-foreground">
              가치소비는 소비를 이틀 뒤에 다시 만나는 회고 노트입니다. 얼마를
              썼는지 옆에, 그 돈이 나에게 얼마만큼이었는지를 직접 적어 보세요.
            </p>
            <Button size="lg" className="mt-9 h-12 px-6 text-base" asChild>
              <Link to="/dashboard">
                샘플 기록으로 둘러보기 <ArrowRight />
              </Link>
            </Button>
          </div>
          <ValuePlayground />
        </section>

        <section className="border-y bg-card">
          <div className="mx-auto max-w-content px-4 py-20 sm:px-6 sm:py-24">
            <h2 className="max-w-xl font-display text-3xl leading-snug font-medium">
              살 때의 기분이 가라앉을 만큼, 딱 이틀.
            </h2>
            <ol className="mt-14 grid gap-12 md:grid-cols-[4fr_3fr_5fr] md:gap-10">
              <Moment
                time="월요일 14:20"
                title="기록한다"
                lens={<ValueLens price={1} value={null} className="size-20" />}
              >
                돌아보고 싶은 소비만 고릅니다. 이름과 금액, 날짜면 충분하고
                그때의 마음이나 사진은 남기고 싶을 때만.
              </Moment>
              <Moment
                time="48시간"
                title="내버려 둔다"
                lens={
                  <ValueLens
                    price={1}
                    value={null}
                    pending
                    className="size-20"
                  />
                }
              >
                아직은 평가할 수 없어요. 설렘도 후회도 조금 식을 시간입니다.
              </Moment>
              <Moment
                time="수요일 14:20"
                title="다시 값을 매긴다"
                lens={<ValueLens price={1} value={1.9} className="size-20" />}
              >
                지금의 눈으로 가치를 원 단위로 적고, 만족도와 회고를 남깁니다.
                테두리는 쓴 돈, 채워진 원은 얻은 가치예요.
              </Moment>
            </ol>
          </div>
        </section>

        <section className="mx-auto grid max-w-content items-start gap-14 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[3fr_4fr] lg:gap-24">
          <div>
            <h2 className="font-display text-3xl leading-snug font-medium">
              기록이 쌓이면, 내 기준이 보입니다.
            </h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              어떤 마음으로 쓴 돈이 오래 남았는지, 어떤 소비를 되풀이해
              후회했는지. 점수는 모두 내가 매긴 것이라 남과 비교할 필요가
              없습니다.
            </p>
            <Link
              to="/dashboard"
              className="mt-6 inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
            >
              대시보드 보기 <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <figure className="rounded-lg border bg-card p-6 sm:p-9">
            <figcaption className="mb-7 flex items-baseline justify-between gap-4">
              <span className="font-display text-lg font-semibold">
                소비 유형별 만족도
              </span>
              <span className="text-sm text-muted-foreground">샘플 데이터</span>
            </figcaption>
            <KindChart data={sampleKinds} />
          </figure>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto max-w-content px-4 py-24 sm:px-6 sm:py-28">
            <p className="text-sm text-primary-foreground/75">
              준비 중인 공간, 소비 고민
            </p>
            <blockquote className="mt-6 max-w-3xl font-display text-2xl leading-relaxed sm:text-3xl sm:leading-relaxed">
              15만 원짜리 가방을 사고 싶은데, 지금 가방으로도 충분히 생활할 수
              있습니다. 그래도 오래 쓸 좋은 가방을 사는 것이 가치 있는
              소비일까요?
            </blockquote>
            <p className="mt-8 max-w-reading leading-relaxed text-primary-foreground/75">
              아끼라고 다그치는 대신, 각자의 기준과 경험을 나누는 커뮤니티를
              만들고 있습니다.
            </p>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-4 py-12 sm:px-6">
        <Brand />
        <p className="text-sm text-muted-foreground">
          가치와 만족도는 사용자가 직접 입력하는 주관적인 평가입니다.
        </p>
      </footer>
    </div>
  )
}

function Moment({
  time,
  title,
  lens,
  children,
}: {
  time: string
  title: string
  lens: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <li>
      <div className="-ml-4 flex items-center gap-4">
        {lens}
        <span
          aria-hidden="true"
          className="hidden h-px flex-1 bg-border md:block"
        />
      </div>
      <p className="mt-4 text-sm text-muted-foreground tabular-nums">{time}</p>
      <h3 className="mt-1 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-3 max-w-sm leading-relaxed text-muted-foreground">
        {children}
      </p>
    </li>
  )
}
