import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/Card'

interface StatCardProps {
  title: string
  value: React.ReactNode
  subtitle?: string
  icon?: React.ReactNode
  className?: string
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card padded hoverable className={cn('stat-card', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
          <p className="mt-2 truncate text-2xl font-bold leading-none tracking-tight text-ink tabular-nums">{value}</p>
          {subtitle && <p className="mt-2 text-xs leading-snug text-faint">{subtitle}</p>}
        </div>
        {icon && (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            {icon}
          </div>
        )}
      </div>
    </Card>
  )
}
