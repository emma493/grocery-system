import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { toaster } from '@/components/ui/sonner'
import { ChevronRight } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const success = await login(email, password)
      if (success) {
        toaster.success('Welcome back!')
        navigate('/dashboard')
      } else {
        toaster.error('Invalid email or password')
      }
    } catch {
      toaster.error('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Card padded className="w-full max-w-md">
        <div className="mx-auto mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <ChevronRight size={24} />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-ink">Welcome back</h2>
        <p className="mb-8 text-sm text-faint">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="peprahe893@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mb-0"
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="mb-6"
          />
          <Button type="submit" variant="brand" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-faint">Default credentials:</p>
          <p className="text-xs text-muted">
            Email: peprahe893@gmail.com / Password: Emma7233
          </p>
        </div>
      </Card>
    </div>
  )
}
