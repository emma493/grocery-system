import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { db } from '@/db/database'
import { Product } from '@/types/index'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card'
import { toaster } from '@/components/ui/sonner'
import { ArrowLeft, Save } from 'lucide-react'
import { PageHeader } from '@/layout/PageHeader'
import { PageLoader } from '@/components/ui/Skeleton'

interface ProductFormProps {
  isManager: boolean
}

export function ProductForm({ isManager }: ProductFormProps) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [isEdit, setIsEdit] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState<Omit<Product, 'id' | 'created_at'>>({
    name: '',
    brand: 'Apple',
    model: '',
    specs: '',
    color: '',
    price: 0,
    original_price: 0,
    category: 'Mobile',
    stock_qty: 0,
    image_url: '',
    is_popular: 0,
    ram_gb: 0,
    storage_gb: 0,
    rating: 0,
    review_count: 0,
    image_flag: 0,
  })

  useEffect(() => {
    if (id) {
      setIsEdit(true)
      loadProduct(Number(id))
    } else {
      setLoading(false)
    }
  }, [id])

  const loadProduct = async (productId: number) => {
    const product = await db.products.get(productId)
    if (product) {
      setForm({
        name: product.name,
        brand: product.brand,
        model: product.model ?? '',
        specs: product.specs ?? '',
        color: product.color ?? '',
        price: product.price,
        original_price: product.original_price,
        category: product.category,
        stock_qty: product.stock_qty,
        image_url: product.image_url ?? '',
        is_popular: product.is_popular,
        ram_gb: product.ram_gb,
        storage_gb: product.storage_gb,
        rating: product.rating,
        review_count: product.review_count,
        image_flag: product.image_flag,
      })
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = { ...form, created_at: new Date().toISOString() }
      if (isEdit && id) {
        await db.products.update(Number(id), data)
        toaster.success('Product updated')
      } else {
        await db.products.add(data as any)
        toaster.success('Product created')
      }
      navigate('/products')
    } catch {
      toaster.error('Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  if (!isManager) {
    return (
      <Card padded className="text-center py-20">
        <p className="text-faint">You do not have permission to manage products.</p>
      </Card>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        className="mb-6"
        back={
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-faint transition-colors hover:text-brand-600"
          >
            <ArrowLeft size={16} /> Back to Products
          </Link>
        }
        title={isEdit ? 'Edit Product' : 'Add Product'}
        description={isEdit ? 'Update product details and pricing' : 'Add a new item to your catalog'}
      />

      <Card padded>
        <form onSubmit={handleSubmit} className="space-y-4">
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Brand"
                value={form.brand || ''}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                required
              />
              <Input
                label="Model"
                value={form.model || ''}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
              />
              <Input
                label="Specs (e.g. 8/256)"
                value={form.specs || ''}
                onChange={(e) => setForm({ ...form, specs: e.target.value })}
              />
              <Input
                label="Color"
                value={form.color || ''}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
              <Input
                label="Category"
                value={form.category || ''}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Input
                label="Price (₵)"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                required
              />
              <Input
                label="Original Price (₵)"
                type="number"
                value={form.original_price}
                onChange={(e) => setForm({ ...form, original_price: Number(e.target.value) || 0 })}
              />
              <Input
                label="Stock Qty"
                type="number"
                value={form.stock_qty}
                onChange={(e) => setForm({ ...form, stock_qty: Number(e.target.value) || 0 })}
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="RAM (GB)"
                type="number"
                value={form.ram_gb}
                onChange={(e) => setForm({ ...form, ram_gb: Number(e.target.value) || 0 })}
              />
              <Input
                label="Storage (GB)"
                type="number"
                value={form.storage_gb}
                onChange={(e) => setForm({ ...form, storage_gb: Number(e.target.value) || 0 })}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_popular === 1}
                onChange={(e) =>
                  setForm({ ...form, is_popular: e.target.checked ? 1 : 0 })
                }
                className="rounded-md border-gray-300 text-brand-600 focus:ring-2 focus:ring-brand-600/30"
              />
              <label className="text-sm text-ink">Mark as popular</label>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate('/products')}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="brand"
              disabled={saving}
            >
              <Save size={16} />
              {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
