import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export function Field({
  id,
  label,
  optional = false,
  error,
  children,
}: {
  id: string
  label: string
  optional?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {optional && (
          <span className="font-normal text-muted-foreground">선택</span>
        )}
      </Label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  )
}

/** Digits-only won input that shows thousands separators while typing. */
export function WonInput({
  id,
  value,
  onChange,
  invalid,
  className,
  placeholder = '0',
}: {
  id: string
  value: number | null
  onChange: (value: number | null) => void
  invalid?: boolean
  className?: string
  placeholder?: string
}) {
  return (
    <div className="relative">
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        value={value === null ? '' : value.toLocaleString('ko-KR')}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, '').slice(0, 10)
          onChange(digits ? Number(digits) : null)
        }}
        className={cn('h-11 pr-9 text-lg md:text-lg', className)}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
        원
      </span>
    </div>
  )
}

/** Single choice as a row of buttons. Optional groups clear on a second press. */
export function ChoiceGroup<T extends string | number>({
  labelledBy,
  options,
  value,
  onChange,
  clearable = false,
  className,
  itemClassName,
}: {
  labelledBy: string
  options: readonly { value: T; label: string }[]
  value: T | null
  onChange: (value: T | null) => void
  clearable?: boolean
  className?: string
  itemClassName?: string
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className={cn('flex flex-wrap gap-1.5', className)}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() =>
              onChange(selected && clearable ? null : option.value)
            }
            className={cn(
              'h-9 rounded-md border border-input px-3 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground',
              itemClassName,
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
