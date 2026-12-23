import { createContext, use, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ConsumptionDetail } from '@/components/consumption-detail'
import { ConsumptionForm } from '@/components/consumption-form'
import { EvaluationForm } from '@/components/evaluation-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useConsumptions } from '@/lib/consumption-store'
import { formatDate, formatDateTime } from '@/lib/format'
import { EVALUATION_DELAY_MS } from '@/lib/types'

type View = 'create' | 'edit' | 'evaluate' | 'detail'

interface RecordDialogs {
  openCreate: () => void
  openEvaluate: (id: string) => void
  openDetail: (id: string) => void
}

const DialogsContext = createContext<RecordDialogs | null>(null)

/** Mounts the create, edit, evaluate and detail overlays once for all screens. */
export function RecordDialogsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { records, now, add, update, remove, evaluate } = useConsumptions()
  const [open, setOpen] = useState(false)
  // The last view is kept while closing so content stays put during the exit.
  const [view, setView] = useState<View>('create')
  const [recordId, setRecordId] = useState<string | null>(null)
  const record = records.find((r) => r.id === recordId)

  const dialogs = useMemo<RecordDialogs>(() => {
    const show = (nextView: View, id: string | null) => {
      setView(nextView)
      setRecordId(id)
      setOpen(true)
    }
    return {
      openCreate: () => show('create', null),
      openEvaluate: (id) => show('evaluate', id),
      openDetail: (id) => show('detail', id),
    }
  }, [])

  const close = () => setOpen(false)

  return (
    <DialogsContext value={dialogs}>
      {children}

      <Dialog open={open && view !== 'detail'} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto bg-card sm:max-w-xl sm:p-8">
          {view === 'create' && (
            <>
              <DialogHeader className="mb-2 text-left">
                <DialogTitle className="font-display text-2xl">
                  새 소비 기록
                </DialogTitle>
                <DialogDescription>
                  돌아보고 싶은 소비만 남기면 됩니다. 48시간 뒤에 평가할 수
                  있어요.
                </DialogDescription>
              </DialogHeader>
              <ConsumptionForm
                now={now}
                onCancel={close}
                onSubmit={(input) => {
                  add(input)
                  close()
                  toast.success('기록했어요', {
                    description: `${formatDateTime(Date.now() + EVALUATION_DELAY_MS)}부터 평가할 수 있어요.`,
                  })
                }}
              />
            </>
          )}

          {view === 'edit' && record && (
            <>
              <DialogHeader className="mb-2 text-left">
                <DialogTitle className="font-display text-2xl">
                  기록 수정
                </DialogTitle>
                <DialogDescription>
                  내용을 고쳐도 평가 예정 시각은 바뀌지 않아요.
                </DialogDescription>
              </DialogHeader>
              <ConsumptionForm
                key={record.id}
                record={record}
                now={now}
                onCancel={close}
                onSubmit={(input) => {
                  update(record.id, input)
                  close()
                  toast.success('수정했어요')
                }}
              />
            </>
          )}

          {view === 'evaluate' && record && (
            <>
              <DialogHeader className="mb-2 text-left">
                <DialogTitle className="pr-6 font-display text-2xl leading-snug">
                  {record.title}
                </DialogTitle>
                <DialogDescription>
                  {formatDate(record.spentOn)}의 소비
                  {record.note && ` · “${record.note}”`}
                </DialogDescription>
              </DialogHeader>
              <EvaluationForm
                key={record.id}
                record={record}
                onCancel={close}
                onSubmit={(input) => {
                  if (evaluate(record.id, input)) {
                    close()
                    toast.success('평가를 저장했어요')
                  } else {
                    toast.error('아직 48시간이 지나지 않은 소비예요')
                  }
                }}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={open && view === 'detail'} onOpenChange={setOpen}>
        <SheetContent className="w-full bg-card sm:max-w-md">
          {record && (
            <>
              <SheetHeader className="p-6 pb-0">
                <SheetTitle className="pr-8 font-display text-2xl leading-snug">
                  {record.title}
                </SheetTitle>
                <SheetDescription>소비 기록 상세</SheetDescription>
              </SheetHeader>
              <ConsumptionDetail
                key={record.id}
                record={record}
                now={now}
                onEdit={() => setView('edit')}
                onEvaluate={() => setView('evaluate')}
                onDelete={() => {
                  close()
                  remove(record.id)
                  toast.success('삭제했어요')
                }}
              />
            </>
          )}
        </SheetContent>
      </Sheet>
    </DialogsContext>
  )
}

export function useRecordDialogs() {
  const dialogs = use(DialogsContext)
  if (!dialogs) {
    throw new Error(
      'useRecordDialogs must be used inside RecordDialogsProvider',
    )
  }
  return dialogs
}
