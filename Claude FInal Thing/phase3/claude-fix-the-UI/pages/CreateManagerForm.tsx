import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { db } from '@/db/database'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/layout/PageHeader'

export function CreateManagerForm() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  
  if (!isAdmin) {
    navigate('/dashboard')
    return null
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const salt = crypto.randomUUID().replace(/-/g, '').slice(0, 32)
      const encoder = new TextEncoder()
      const data = encoder.encode(salt + ':' + password)
      const hashBuffer = await crypto.subtle.digest('SHA-256', data)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const passwordHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

      await db.users.add({
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        salt,
        role: 'Manager' as const,
        full_name: fullName,
        is_active: 1,
        created_at: new Date().toISOString(),
        last_login: null,
      } as any)

      setError(null)
      navigate('/dashboard')
    } catch (err) {
      console.error('Failed to create manager:', err)
      setError('Failed to create manager account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
    <PageHeader title="Create Manager" description="Add a new manager account to the system" />
    <Card className="w-full max-w-md p-6">
      <h3 className="mb-6 text-lg font-bold tracking-tight text-ink">
        Account details
      </h3>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 ring-1 ring-inset ring-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-faint uppercase mb-2">
            Email
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm text-faint uppercase mb-2">
            Full Name
          </label>
          <Input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm text-faint uppercase mb-2">
            Password
          </label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={cn(
            'w-full px-4 py-2 rounded-lg font-medium transition-colors',
            loading ? 'bg-brand-300 text-brand-900 hover:bg-brand-400' : 'bg-brand-600 text-white hover:bg-brand-500'
          )}
        >
          {loading ? 'Creating…' : 'Create Manager Account'}
        </button>
      </form>
    </Card>
    </div>
  )
}