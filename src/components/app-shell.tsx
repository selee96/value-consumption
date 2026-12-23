import { Link } from '@tanstack/react-router'
import { LayoutDashboard, NotebookPen, Plus } from 'lucide-react'
import { Brand } from '@/components/brand'
import { useRecordDialogs } from '@/components/record-dialogs'
import { Button } from '@/components/ui/button'

const NAV = [
  { to: '/dashboard', label: '대시보드', icon: LayoutDashboard },
  { to: '/records', label: '소비 기록', icon: NotebookPen },
] as const

export function AppShell({ children }: { children: React.ReactNode }) {
  const { openCreate } = useRecordDialogs()

  return (
    <div className="flex min-h-svh flex-col">
      <p className="bg-primary px-4 py-2 text-center text-xs text-primary-foreground sm:text-sm">
        샘플 데이터로 둘러보는 중이에요. 여기서 남긴 기록은 새로고침하면
        사라집니다.
      </p>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-content items-center gap-8 px-4 sm:px-6">
          <Brand />
          <nav aria-label="주요 화면" className="hidden gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button className="ml-auto" onClick={openCreate}>
            <Plus /> 소비 기록하기
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-content flex-1 px-4 pt-10 pb-28 sm:px-6 sm:pt-14 md:pb-20">
        {children}
      </main>

      <nav
        aria-label="주요 화면"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex h-14 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-none focus-visible:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
          >
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
