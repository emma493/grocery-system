import { Toaster, toast } from 'sonner'

export function SonnerToaster() {
  return <Toaster position="top-right" richColors />
}

export const toaster = {
  success: (message: string, opts?: any) => toast.success(message, opts),
  error: (message: string, opts?: any) => toast.error(message, opts),
}
