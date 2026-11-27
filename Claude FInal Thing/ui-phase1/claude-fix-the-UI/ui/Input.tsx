import { useId } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  /** Optional: helper text shown under the field (hidden while an error is shown). */
  hint?: string
}

export function Input({ className, label, error, hint, id, ...props }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        className={cn(
          'block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-ink shadow-sm transition-colors',
          'placeholder:text-faint hover:border-gray-400',
          'focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30',
          'disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-faint disabled:shadow-none disabled:hover:border-gray-300',
          'read-only:bg-gray-50 read-only:text-muted read-only:shadow-none read-only:focus:border-gray-300 read-only:focus:ring-0',
          error && 'border-red-500 hover:border-red-500 focus:border-red-500 focus:ring-red-500/30',
          className
        )}
        {...props}
      />
      {error ? (
        <p id={messageId} role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-faint">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
