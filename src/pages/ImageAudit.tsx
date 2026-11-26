import { useEffect, useState } from 'react'
import { db } from '@/db/database'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { Image, RefreshCw } from 'lucide-react'
import { toaster } from '@/components/ui/sonner'

export function ImageAudit() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [])

  async function loadProducts() {
    const all = await db.products.toArray()
    setProducts(all)
    setLoading(false)
  }

  const auditImages = async () => {
    const flagged = products.filter((p) => p.image_flag === 1)
    toaster.success(`${flagged.length} product(s) flagged for image review`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-ink">Image Audit</h1>
          <p className="text-sm text-faint">Review product images and flags</p>
        </div>
        <Button onClick={auditImages}>
          <RefreshCw size={16} /> Run Audit
        </Button>
      </div>

      <Card padded>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Image size={20} className="text-brand-600" />
            <CardTitle>Product Image Status</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-faint">
                <tr>
                  <TableHeader className="w-1/3">Product</TableHeader>
                  <TableHeader className="w-24">Brand</TableHeader>
                  <TableHeader className="w-20 text-center">Image Flag</TableHeader>
                  <TableHeader className="w-24 text-center">Status</TableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <TableCell colSpan={4} className="text-center py-8 text-faint">
                      Loading...
                    </TableCell>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <TableCell colSpan={4} className="text-center py-8 text-faint">
                      No products found
                    </TableCell>
                  </tr>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-sm text-ink">{p.name}</TableCell>
                      <TableCell className="text-sm text-ink">{p.brand}</TableCell>
                      <TableCell className="text-center">
                        <span className="text-xs font-mono text-faint">{p.image_flag}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={p.image_flag === 1 ? 'warning' : 'success'}>
                          {p.image_flag === 1 ? 'Needs Review' : 'OK'}
                        </Badge>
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
