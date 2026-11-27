import { cn } from '@/lib/utils'

interface EmptyStateProps {
  /** Icon element, e.g. <Package size={24} /> */
  icon?: React.ReactNode
  title: string
  description?: string
  /** Optional call-to-action (button / link). */
  action?: React.ReactNode
  /** Tighter padding, for use inside cards and table cells. */
  compact?: boolean
  className?: string
}

/** Friendly message + soft illustration shown when a list, table or chart has no data. */
export function EmptyState({ icon, title, description, action, compact, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center animate-fade-in',
        compact ? 'px-4 py-8' : 'px-6 py-14',
        className
      )}
    >
      <div className="relative mb-4 grid h-20 w-20 place-items-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-brand-50" />
        <span className="absolute inset-2 rounded-full border-2 border-dashed border-brand-200" />
        <span className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-brand-600 shadow-soft ring-1 ring-brand-100">
          {icon}
        </span>
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-xs text-sm text-faint">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
