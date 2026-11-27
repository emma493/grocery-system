import { useState, useCallback, useEffect } from 'react'
import { db } from '@/db/database'
import type { CartLine, CartTotals } from '@/types/index'

const SESSION_ID = 'grocery-pos-' + crypto.randomUUID()

export function useCart() {
  const [sessionId] = useState(SESSION_ID)
  const [items, setItems] = useState<CartLine[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCart = useCallback(async () => {
    const cartItems = await db.cart
      .where('session_id')
      .equals(sessionId)
      .toArray()

    const lines: CartLine[] = []
    for (const item of cartItems) {
      const product = await db.products.get(item.product_id)
      if (product) {
        lines.push({
          product,
          line: item,
          line_total: item.quantity * product.price * (1 - item.discount_pct / 100),
        })
      }
    }
    setItems(lines)
    setLoading(false)
  }, [sessionId])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addToCart = useCallback(async (productId: number): Promise<boolean> => {
    const product = await db.products.get(productId)
    if (!product || product.stock_qty <= 0) return false

    const existing = await db.cart
      .where('session_id')
      .equals(sessionId)
      .and((c) => c.product_id === productId)
      .first()

    if (existing) {
      const newQty = existing.quantity + 1
      if (newQty > product.stock_qty) return false
      await db.cart.update(existing.id, { quantity: newQty })
    } else {
      await db.cart.add({
        session_id: sessionId,
        product_id: productId,
        quantity: 1,
        selected_specs: product.specs ?? '',
        selected_color: product.color ?? '',
        discount_pct: 0,
        created_at: new Date().toISOString(),
      } as any)
    }

    await fetchCart()
    return true
  }, [sessionId, fetchCart])

  const changeQty = useCallback(async (productId: number, delta: number): Promise<void> => {
    const cartItem = await db.cart
      .where('session_id')
      .equals(sessionId)
      .and((c) => c.product_id === productId)
      .first()

    if (!cartItem) return

    const newQty = cartItem.quantity + delta
    if (newQty <= 0) {
      await db.cart.delete(cartItem.id)
    } else {
      const product = await db.products.get(productId)
      if (product && newQty > product.stock_qty) return
      await db.cart.update(cartItem.id, { quantity: newQty })
    }

    await fetchCart()
  }, [sessionId, fetchCart])

  const removeFromCart = useCallback(async (productId: number): Promise<void> => {
    await db.cart
      .where('session_id')
      .equals(sessionId)
      .and((c) => c.product_id === productId)
      .delete()
    await fetchCart()
  }, [sessionId, fetchCart])

  const clearCart = useCallback(async (): Promise<void> => {
    await db.cart.where('session_id').equals(sessionId).delete()
    setItems([])
  }, [sessionId])

  const setDiscountPct = useCallback(async (productId: number, pct: number): Promise<void> => {
    const cartItem = await db.cart
      .where('session_id')
      .equals(sessionId)
      .and((c) => c.product_id === productId)
      .first()

    if (cartItem) {
      await db.cart.update(cartItem.id, { discount_pct: pct })
      await fetchCart()
    }
  }, [sessionId, fetchCart])

  const getTotals = useCallback(
    (saleDiscountPct = 0, taxPct = 0): CartTotals => {
      let subtotal = 0
      let lineDiscount = 0

      for (const line of items) {
        subtotal += line.line_total
        lineDiscount +=
          line.line.quantity * line.product.price * (line.line.discount_pct / 100)
      }

      const discount = (subtotal * saleDiscountPct) / 100
      const tax = ((subtotal - discount) * taxPct) / 100
      const total = Math.max(0, subtotal - discount + tax)
      const count = items.reduce((sum, l) => sum + l.line.quantity, 0)

      return {
        items,
        subtotal,
        discount,
        tax,
        total,
        count,
      }
    },
    [items]
  )

  return {
    sessionId,
    items,
    loading,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
    setDiscountPct,
    getTotals,
    refresh: fetchCart,
  }
}
