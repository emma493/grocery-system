import { cn } from '@/lib/utils'

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode
}

interface TableHeaderProps extends React.ThHTMLAttributes<HTMLTableHeaderCellElement> {
  children?: React.ReactNode
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children?: React.ReactNode
}

interface TableProps {
  children: React.ReactNode
  className?: string
}

export function Table({ children, className }: TableProps) {
  return (
    <div className={cn('overflow-hidden rounded-xl border border-gray-200 bg-white shadow-soft', className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-faint">
            <tr>{children}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">{children}</tbody>
        </table>
      </div>
    </div>
  )
}

export function TableHeader({ className, children, ...props }: TableHeaderProps) {
  return (
    <th
      className={cn('px-4 py-3 text-xs font-semibold uppercase tracking-wide text-faint whitespace-nowrap', className)}
      {...props}
    >
      {children}
    </th>
  )
}

export function TableCell({ className, children, ...props }: TableCellProps) {
  return (
    <td className={cn('px-4 py-3 align-middle text-ink', className)} {...props}>
      {children}
    </td>
  )
}

export function TableRow({ className, children, ...props }: TableRowProps) {
  return (
    <tr className={cn('transition-colors hover:bg-brand-50/50', className)} {...props}>
      {children}
    </tr>
  )
}
