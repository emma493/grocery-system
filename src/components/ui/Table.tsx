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

export function Table({ children }: TableProps) {
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden shadow-soft">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-faint">
          <tr>{children}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
    </div>
  )
}

export function TableHeader({ className, children, ...props }: TableHeaderProps) {
  return <th className={cn('px-4 py-3 font-medium text-faint', className)} {...props}>{children}</th>
}

export function TableCell({ className, children, ...props }: TableCellProps) {
  return <td className={cn('px-4 py-3 text-ink', className)} {...props}>{children}</td>
}

export function TableRow({ className, children, ...props }: TableRowProps) {
  return <tr className={cn('hover:bg-gray-50', className)} {...props}>{children}</tr>
}
