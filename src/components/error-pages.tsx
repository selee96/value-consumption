import {
  Link,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <main className="grid min-h-svh place-items-center px-6 py-16">
      <div className="max-w-md space-y-6 text-center">
        <p className="text-sm font-medium text-muted-foreground">404</p>
        <h1 className="font-display text-3xl font-semibold">
          페이지를 찾을 수 없어요
        </h1>
        <p className="text-muted-foreground">
          주소가 바뀌었거나 없는 페이지예요. 주소를 확인하거나 처음으로 돌아가
          주세요.
        </p>
        <Button asChild>
          <Link to="/">처음으로</Link>
        </Button>
      </div>
    </main>
  )
}

export function RouteErrorPage({ reset }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <main className="grid min-h-svh place-items-center px-6 py-16">
      <div className="max-w-md space-y-6 text-center">
        <h1 className="font-display text-3xl font-semibold">
          화면을 불러오지 못했어요
        </h1>
        <p role="alert" className="text-muted-foreground">
          잠시 후 다시 시도하거나 처음으로 돌아가 주세요.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => {
              void router.invalidate()
              reset()
            }}
          >
            다시 시도
          </Button>
          <Button variant="outline" asChild>
            <a href="/">처음으로</a>
          </Button>
        </div>
      </div>
    </main>
  )
}
