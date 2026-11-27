import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useCart } from '@/hooks/useCart'
import { db } from '@/db/database'
import { Product } from '@/types/index'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { money } from '@/lib/utils'
import { Search, Trash2, CreditCard, PlusCircle, MinusCircle } from 'lucide-react'
import { toaster } from '@/components/ui/sonner'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/Skeleton'

export function Pos() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { loading, addToCart, changeQty, removeFromCart, clearCart, getTotals, refresh } = useCart()
  const [search, setSearch] = useState('')
  const [productResults, setProductResults] = useState<Product[]>([])
  const [showResults, setShowResults] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('Cash')

  const [saleDiscountPct, setSaleDiscountPct] = useState(0)
  const [taxPct, setTaxPct] = useState(0)

  const totals = getTotals(saleDiscountPct, taxPct)

  useEffect(() => {
    refresh()
  }, [refresh])

  const searchProducts = useCallback(async (query: string) => {
    if (!query.trim()) {
      setProductResults([])
      setShowResults(false)
      return
    }
    const results = await db.products
      .where('name')
      .startsWithAnyOf(query.split(' '))
      .or('brand')
      .startsWithAnyOf(query.split(' '))
      .limit(10)
      .toArray()
    setProductResults(results)
    setShowResults(true)
  }, [])

  const handleAddToCart = async (productId: number) => {
    const success = await addToCart(productId)
    if (!success) {
      toaster.error('Cannot add to cart (out of stock or limit reached)')
    }
    setSearch('')
    setProductResults([])
    setShowResults(false)
  }

  const confirmSale = async () => {
    const saleItems = totals.items.map((line) => ({
      product_id: line.product.id,
      productName: line.product.name,
      qty: line.line.quantity,
      unitPrice: line.product.price,
      subtotal: line.line_total,
    }))

    const orderNumber = 'SP-' + String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')

    const success = await db.orders.add({
      order_number: orderNumber,
      worker_id: user!.id,
      worker_name: user!.full_name,
      items: JSON.stringify(saleItems),
      subtotal: totals.subtotal,
      discount: totals.discount,
      total_amount: totals.total,
      payment_method: paymentMethod,
      status: 'Completed',
      timestamp: new Date().toISOString(),
    } as any)

    // Deduct stock
    for (const item of saleItems) {
      const product = await db.products.get(item.product_id)
      if (product) {
        await db.products.update(product.id, { stock_qty: product.stock_qty - item.qty })
      }
    }

    // Worker log
    await db.worker_logs.add({
      worker_id: user!.id,
      worker_name: user!.full_name,
      action_type: 'SALE_COMPLETED',
      description: `Processed Order ${orderNumber}`,
      amount: totals.total,
      timestamp: new Date().toISOString(),
    } as any)

    // Clear cart
    await clearCart()
    toaster.success(`Order ${orderNumber} completed`)
    navigate(`/orders/${success}`)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-10rem)]">
      {/* Left: Product Search & Catalog */}
      <div className="flex-1 lg:w-1/3 flex flex-col gap-4">
        <Card padded>
          <CardHeader>
            <CardTitle>Add Product</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-faint" />
              <Input
                placeholder="Scan or search product..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  searchProducts(e.target.value)
                }}
                onFocus={() => setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 150)}
                className="pl-10"
              />
            </div>

            {showResults && productResults.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg max-h-64 overflow-y-auto shadow-soft z-10">
                {productResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleAddToCart(p.id)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-brand-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink truncate">{p.name}</p>
                      <p className="text-xs text-faint truncate">
                        {p.brand} · {p.model} · {p.color}
                      </p>
                    </div>
                    <span className="text-brand-600 font-bold">{money(p.price)}</span>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right: Cart & Checkout */}
      <div className="flex-1 lg:w-2/3 flex flex-col gap-4">
        <Card padded>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Cart</CardTitle>
              <p className="text-xs text-faint">{totals.count} item{s(totals.count)}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => clearCart()}
              disabled={totals.count === 0}
            >
              <Trash2 size={14} /> Clear
            </Button>
          </CardHeader>
          <CardContent className="flex-1 min-h-0">
            {loading ? (
              <PageLoader className="h-full min-h-0" label="Loading cart…" />
            ) : totals.items.length === 0 ? (
              <EmptyState
                className="h-full"
                compact
                icon={<CreditCard size={22} />}
                title="Your cart is empty"
                description="Search or scan a product to add it."
              />
            ) : (
              <div className="overflow-y-auto">
                <table className="w-full text-sm divide-y divide-gray-100">
                  <thead>
                    <tr>
                      <TableHeader className="w-1/3">Product</TableHeader>
                      <TableHeader className="w-16 text-right">Price</TableHeader>
                      <TableHeader className="w-16 text-center">Qty</TableHeader>
                      <TableHeader className="w-1/4 text-right">Total</TableHeader>
                      <TableHeader className="w-12"></TableHeader>
                    </tr>
                  </thead>
                  <tbody>
                    {totals.items.map(({ product, line }) => (
                      <TableRow key={line.id}>
                        <TableCell className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center text-faint">
                              <PlusCircle size={12} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-ink truncate">{product.name}</p>
                              <p className="text-xs text-faint truncate">
                                {product.brand} · {product.color}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {money(product.price)}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => changeQty(product.id, -1)}
                              className="p-1 text-faint hover:text-brand-600"
                            >
                              <MinusCircle size={14} />
                            </button>
                            <span className="font-medium text-ink w-4 text-center">{line.quantity}</span>
                            <button
                              onClick={() => changeQty(product.id, 1)}
                              className="p-1 text-faint hover:text-brand-600"
                            >
                              <PlusCircle size={14} />
                            </button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {money(line.line_total || 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={14} />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
          <CardFooter className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-faint">Subtotal</span>
              <span className="font-medium text-ink">{money(totals.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-faint">Discount</span>
              <span className="font-medium text-ink">-{money(totals.discount)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-faint">Tax</span>
              <span className="font-medium text-ink">{money(totals.tax)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 text-base font-bold text-ink border-t border-gray-100">
              <span>Total</span>
              <span>{money(totals.total)}</span>
            </div>
          </CardFooter>
        </Card>

        {totals.count > 0 && (
          <Card padded>
            <CardHeader>
              <CardTitle>Checkout</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">Payment Method</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPaymentMethod('Cash')}
                    className={cn('flex-1 py-2 rounded-lg border text-sm font-medium transition-colors', paymentMethod === 'Cash' ? 'bg-brand-50 border-brand-600 text-brand-600' : 'border-gray-200 text-faint hover:border-brand-600')}
                  >
                    Cash
                  </button>
                  <button
                    onClick={() => setPaymentMethod('Mobile Money')}
                    className={cn('flex-1 py-2 rounded-lg border text-sm font-medium transition-colors', paymentMethod === 'Mobile Money' ? 'bg-brand-50 border-brand-600 text-brand-600' : 'border-gray-200 text-faint hover:border-brand-600')}
                  >
                    MoMo
                  </button>
                  <button
                    onClick={() => setPaymentMethod('Card')}
                    className={cn('flex-1 py-2 rounded-lg border text-sm font-medium transition-colors', paymentMethod === 'Card' ? 'bg-brand-50 border-brand-600 text-brand-600' : 'border-gray-200 text-faint hover:border-brand-600')}
                  >
                    Card
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">Sale Discount (%)</label>
                <Input
                  type="number"
                  value={saleDiscountPct}
                  onChange={(e) => setSaleDiscountPct(Number(e.target.value) || 0)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">Tax (%)</label>
                <Input
                  type="number"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Number(e.target.value) || 0)}
                />
              </div>

              <Button
                onClick={confirmSale}
                variant="brand"
                className="w-full py-3 text-lg"
                disabled={totals.count === 0}
              >
                <CreditCard size={20} /> Complete Sale - {money(totals.total)}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function s(count: number) {
  return count === 1 ? '' : 's'
}
