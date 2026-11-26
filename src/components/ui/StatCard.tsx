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
    <Card padded className={cn('stat-card', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted">{title}</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-faint">{subtitle}</p>}
        </div>
        {icon && <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-600">{icon}</div>}
      </div>
    </Card>
  )
}
