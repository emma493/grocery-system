import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Optional icon shown beside the title. */
  icon?: React.ReactNode
  /** Optional right-aligned actions (buttons, filters). */
  actions?: React.ReactNode
  /** Optional element shown above the title (e.g. a back link). */
  back?: React.ReactNode
  className?: string
}

/** Consistent page heading used by every page. */
export function PageHeader({ title, description, icon, actions, back, className }: PageHeaderProps) {
  return (
    <div className={cn('border-b border-gray-200 pb-5', className)}>
      {back && <div className="mb-3">{back}</div>}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h1>
            {description && <p className="mt-0.5 text-sm text-faint">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
