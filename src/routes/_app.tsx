import { Outlet, createFileRoute } from '@tanstack/react-router'
import { AppShell } from '@/components/app-shell'
import { RecordDialogsProvider } from '@/components/record-dialogs'

export const Route = createFileRoute('/_app')({
  component: AppLayout,
})

function AppLayout() {
  return (
    <RecordDialogsProvider>
      <AppShell>
        <Outlet />
      </AppShell>
    </RecordDialogsProvider>
  )
}
