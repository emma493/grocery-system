import { cn } from '@/lib/utils'
import { TableCell } from '@/components/ui/Table'

/** Shimmering placeholder block. Size it with className (e.g. "h-4 w-24"). */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn('skeleton h-4 w-full rounded-lg', className)} {...props} />
}

interface TableSkeletonRowsProps {
  rows?: number
  cols: number
}

/** Placeholder <tr> rows for tables that are loading. Drop inside <tbody>. */
export function TableSkeletonRows({ rows = 5, cols }: TableSkeletonRowsProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((_, c) => (
            <TableCell key={c}>
              <Skeleton className={cn('h-4', c === 0 ? 'w-3/4' : 'w-1/2')} />
            </TableCell>
          ))}
        </tr>
      ))}
    </>
  )
}

/** Centered loading indicator for full-page / section loading states. */
export function PageLoader({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex min-h-[320px] flex-col items-center justify-center gap-3 text-faint animate-fade-in', className)}
    >
      <span className="relative grid h-12 w-12 place-items-center">
        <span className="absolute inset-0 rounded-full border-4 border-brand-100" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand-600" />
      </span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
