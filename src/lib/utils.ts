import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Product } from '@/types/index'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function money(n: number): string {
  return '₵' + Math.round(n).toLocaleString()
}

export function formatMoney(n: number): string {
  return money(n)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-GH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-GH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function discountPct(product: Product): number {
  if (!product.original_price || product.original_price <= product.price) {
    return 0
  }
  return Math.round(((product.original_price - product.price) / product.original_price) * 100)
}
