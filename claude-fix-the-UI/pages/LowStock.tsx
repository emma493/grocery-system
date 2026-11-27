import { useEffect, useState } from 'react'
import { db } from '@/db/database'
import { Card, CardContent } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { AlertTriangle, Truck } from 'lucide-react'

export function LowStock() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLowStock()
  }, [])

  async function loadLowStock() {
    const all = await db.products
      .where('stock_qty')
      .belowOrEqual(5)
      .toArray()
    setProducts(all.sort((a, b) => (a.stock_qty || 0) - (b.stock_qty || 0)))
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <AlertTriangle size={20} className="text-amber-600" />
        <h1 className="text-[20px] font-bold text-ink">Low Stock Alerts</h1>
      </div>
      <p className="text-sm text-faint">Products with stock quantity of 5 or less</p>

      <Card padded>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-faint">
                <tr>
                  <TableHeader className="w-1/3">Product</TableHeader>
                  <TableHeader className="w-24">Brand</TableHeader>
                  <TableHeader className="w-24">SKU / Model</TableHeader>
                  <TableHeader className="w-20 text-center">Stock</TableHeader>
                  <TableHeader className="w-20 text-right">Value @ Price</TableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <TableCell colSpan={5} className="text-center py-8 text-faint">
                      <Truck size={24} className="mx-auto mb-2 animate-spin opacity-50" />
                      <p>Loading...</p>
                    </TableCell>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <TableCell colSpan={5} className="text-center py-8 text-faint">
                      <Truck size={32} className="mx-auto mb-2 opacity-50" />
                      <p>No low stock items. All products are well stocked.</p>
                    </TableCell>
                  </tr>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-sm font-medium text-ink">{p.name}</TableCell>
                      <TableCell className="text-sm text-ink">{p.brand}</TableCell>
                      <TableCell className="text-sm text-faint">{p.model || '—'}</TableCell>
                      <TableCell className="text-center">
                        <span className="text-sm font-bold text-red-600">{p.stock_qty}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-medium text-ink">
                          {(p.stock_qty || 0) * p.price > 0
                            ? '₵' + ((p.stock_qty || 0) * p.price).toLocaleString()
                            : '₵0'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
