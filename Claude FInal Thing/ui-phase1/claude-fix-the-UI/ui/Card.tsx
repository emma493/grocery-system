import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean
  /** Optional: subtle lift on hover (for clickable / interactive cards). */
  hoverable?: boolean
}

export function Card({ className, padded = false, hoverable = false, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[20px] bg-white border border-gray-200 shadow-soft',
        padded && 'p-5',
        hoverable &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-[0_12px_36px_rgb(0,0,0,0.08)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-row items-center justify-between gap-3 space-y-0 pb-3', className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-[15px] font-bold leading-tight tracking-tight text-ink', className)} {...props}>
      {children}
    </h3>
  )
}

export function CardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('pb-1 text-sm text-ink', className)} {...props}>{children}</div>
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center gap-2 pt-3', className)} {...props}>
      {children}
    </div>
  )
}
