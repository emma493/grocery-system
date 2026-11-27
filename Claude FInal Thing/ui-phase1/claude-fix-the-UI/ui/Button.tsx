import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'brand' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  leftIcon?: React.ReactNode
  /** Optional: shows a spinner and disables the button. */
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'default', size = 'md', disabled, leftIcon, loading, children, type, ...props },
    ref
  ) => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap select-none ' +
      'transition-all duration-150 active:scale-[0.98] ' +
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ' +
      'disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100'

    const variants = {
      default: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-md active:bg-brand-700',
      brand: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-md active:bg-brand-700',
      secondary: 'bg-white text-ink border border-gray-200 shadow-sm hover:bg-gray-50 hover:border-gray-300 active:bg-gray-100',
      outline: 'border border-brand-600 bg-transparent text-brand-600 hover:bg-brand-50 active:bg-brand-100',
      ghost: 'text-brand-600 hover:bg-brand-100 active:bg-brand-100',
      danger: 'bg-red-500 text-white shadow-sm hover:bg-red-600 active:bg-red-700 focus-visible:ring-red-500',
    }

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
    }

    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        type={type}
        className={cn(base, variants[variant], sizes[size], className)}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
export { Button }
