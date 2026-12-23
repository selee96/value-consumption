import { Link } from '@tanstack/react-router'

export function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <svg viewBox="0 0 34 24" aria-hidden="true" className="h-5 w-auto">
        <circle cx="21" cy="12" r="11" className="fill-gain" />
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="none"
          strokeWidth="2"
          className="stroke-foreground"
        />
      </svg>
      <span className="font-display text-lg font-semibold">가치소비</span>
    </Link>
  )
}
