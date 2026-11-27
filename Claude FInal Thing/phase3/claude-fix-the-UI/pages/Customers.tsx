import { useState, useEffect } from 'react'
import { db } from '@/db/database'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { money, formatDateTime } from '@/lib/utils'
import { Users, Search, Plus } from 'lucide-react'
import { toaster } from '@/components/ui/sonner'
import type { Customer } from '@/types/index'
import { PageHeader } from '@/layout/PageHeader'
import { PageLoader } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    loadCustomers()
  }, [])

  async function loadCustomers() {
    const all = await db.customers.orderBy('total_spend').reverse().toArray()
    setCustomers(all)
    setLoading(false)
  }

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').toLowerCase().includes(search.toLowerCase())
  )

  const createCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await db.customers.add({
      name: name.trim(),
      phone: phone.trim() || null,
      email: null,
      total_spend: 0,
      order_count: 0,
      last_purchase: null,
      created_at: new Date().toISOString(),
    } as any)
    setName('')
    setPhone('')
    setOpen(false)
    await loadCustomers()
    toaster.success('Customer created')
  }

  if (loading) {
    return <PageLoader />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Manage your customer list"
        actions={
          <>
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Add Customer
          </Button>
          </>
        }
      />

      <Card padded>
        <CardContent className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-faint" />
            <Input
              placeholder="Search customers..."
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
                  <TableHeader className="w-1/3">Customer</TableHeader>
                  <TableHeader className="w-24">Phone</TableHeader>
                  <TableHeader className="w-24 text-right">Total Spend</TableHeader>
                  <TableHeader className="w-20 text-center">Orders</TableHeader>
                  <TableHeader className="w-24 text-center">Last Purchase</TableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <TableCell colSpan={5}>
                      <EmptyState compact icon={<Users size={22} />} title="No customers found" description="Try a different search, or add your first customer." />
                    </TableCell>
                  </tr>
                ) : (
                  filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center">
                            <Users size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-ink">{c.name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-ink">{c.phone || '—'}</TableCell>
                      <TableCell className="text-right">
                        <span className="font-medium text-ink">{money(c.total_spend)}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-sm font-medium text-ink">{c.order_count}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-xs text-faint">
                          {c.last_purchase ? formatDateTime(c.last_purchase) : '—'}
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

      {/* Create Customer Dialog */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center ${open ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black opacity-50 backdrop-blur-sm" onClick={() => setOpen(false)} />
        <Card padded className="w-full max-w-md relative z-10 bg-white shadow-shell">
          <CardHeader>
            <CardTitle>Add Customer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={createCustomer}>
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />
              <Input
                label="Phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+233 XX XXX XXXX"
              />
              <CardFooter className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="brand">
                  Create Customer
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
