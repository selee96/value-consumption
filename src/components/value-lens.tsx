import { cn } from '@/lib/utils'

const PRICE_RADIUS = 27
const MAX_RATIO = 3.1

/**
 * The product's signature mark. The ring is the price paid and the filled disc
 * is the value the user assigned, compared by area. The disc spills over the
 * ring when a purchase was worth more than it cost.
 */
export function ValueLens({
  price,
  value,
  pending = false,
  className,
}: {
  price: number
  /** null while the purchase has no evaluation. */
  value: number | null
  /** Dashed ring: the 48 hours have not passed yet. */
  pending?: boolean
  className?: string
}) {
  const ratio = value === null || price <= 0 ? 0 : value / price
  const over = ratio >= 1

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn('size-11 shrink-0', className)}
    >
      <g className="lens-settle">
        <circle
          cx="50"
          cy="50"
          r={PRICE_RADIUS}
          className={cn(
            'origin-center transition-[transform,fill] duration-300 ease-out motion-reduce:transition-none',
            over ? 'fill-gain' : 'fill-loss',
          )}
          style={{
            transform: `scale(${Math.sqrt(Math.min(ratio, MAX_RATIO))})`,
          }}
        />
      </g>
      <circle
        cx="50"
        cy="50"
        r={PRICE_RADIUS}
        fill="none"
        strokeWidth="1.5"
        strokeDasharray={pending ? '3 4' : undefined}
        vectorEffect="non-scaling-stroke"
        className={cn(
          'transition-[stroke] duration-300',
          over ? 'stroke-card' : 'stroke-foreground',
          pending && 'stroke-spent',
        )}
      />
    </svg>
  )
}
