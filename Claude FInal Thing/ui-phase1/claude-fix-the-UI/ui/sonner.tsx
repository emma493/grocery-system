import { Toaster, toast } from 'sonner'

export function SonnerToaster() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'rounded-xl border border-gray-200 shadow-soft font-sans text-sm',
          title: 'font-semibold text-ink',
          description: 'text-muted',
          actionButton: '!bg-brand-600 !text-white hover:!bg-brand-700',
          cancelButton: '!bg-gray-100 !text-ink hover:!bg-gray-200',
        },
      }}
    />
  )
}

export const toaster = {
  success: (message: string, opts?: any) => toast.success(message, opts),
  error: (message: string, opts?: any) => toast.error(message, opts),
}
