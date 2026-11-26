import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { db } from '@/db/database'
import { Product } from '@/types/index'
import { money, cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { Input } from '@/components/ui/Input'
import { Search, Plus, Edit2, Trash2, Package } from 'lucide-react'
import { toaster } from '@/components/ui/sonner'

export function Products() {
  const { isManager } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = useCallback(async () => {
    const all = await db.products.orderBy('name').toArray()
    setProducts(all)
    setLoading(false)
  }, [])

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this product?')) return
    await db.products.delete(id)
    await loadProducts()
    toaster.success('Product deleted')
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-ink">Products</h1>
          <p className="text-sm text-faint">Manage your product catalog</p>
        </div>
        {isManager && (
          <Link to="/products/new" className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
            <Plus size={16} /> Add Product
          </Link>
        )}
      </div>

      <Card padded>
        <CardContent className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-faint" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card padded>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-faint">
                <tr>
                  <TableHeader className="w-20">Product</TableHeader>
                  <TableHeader>Brand</TableHeader>
                  <TableHeader className="text-center">Price</TableHeader>
                  <TableHeader className="text-center">Stock</TableHeader>
                  <TableHeader className="text-center">Category</TableHeader>
                  {isManager && <TableHeader className="text-center">Actions</TableHeader>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <TableCell colSpan={isManager ? 6 : 5} className="text-center py-8 text-faint">
                      No products found
                    </TableCell>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-faint">
                            <Package size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-ink">{p.name}</p>
                            <p className="text-xs text-faint">
                              {p.model} · {p.color || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-ink">{p.brand}</TableCell>
                      <TableCell className="text-center">
                        <span className="text-sm font-medium text-ink">{money(p.price)}</span>
                        {p.original_price > p.price && (
                          <div className="text-[10px] text-faint line-through">
                            {money(p.original_price)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={cn(
                            'text-xs font-medium px-2 py-1 rounded',
                            (p.stock_qty || 0) <= 5
                              ? 'bg-red-50 text-red-700'
                              : 'bg-green-50 text-green-700'
                          )}
                        >
                          {p.stock_qty}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-ink">{p.category}</TableCell>
                      {isManager && (
                        <TableCell className="text-center">
                          <Link
                            to={`/products/${p.id}/edit`}
                            className="text-sm text-brand-600 hover:text-brand-700 mr-3"
                          >
                            <Edit2 size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="text-sm text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={16} />
                          </button>
                        </TableCell>
                      )}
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
