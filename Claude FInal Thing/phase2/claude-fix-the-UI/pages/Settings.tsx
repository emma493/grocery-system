import { useState, useEffect } from 'react'
import { db } from '@/db/database'
import { useAuth } from '@/hooks/useAuth'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card'
import { Settings, AlertCircle } from 'lucide-react'
import { toaster } from '@/components/ui/sonner'
import { PageHeader } from '@/layout/PageHeader'

export function SettingsPage() {
  const { isManager } = useAuth()
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    const all = await db.settings.toArray()
    const map: Record<string, string> = {}
    all.forEach((s) => {
      map[s.setting_key] = s.setting_value
    })
    setSettings(map)
    setLoading(false)
  }

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      for (const [key, value] of Object.entries(settings)) {
        await db.settings.where('setting_key').equals(key).modify({ setting_value: value })
      }
      toaster.success('Settings saved')
    } catch {
      toaster.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (!isManager) {
    return (
      <Card padded className="text-center py-20">
        <AlertCircle size={32} className="mx-auto mb-4 text-faint opacity-50" />
        <h2 className="text-[20px] font-bold text-ink">Manager access required</h2>
        <p className="text-faint">Only managers can change system settings.</p>
      </Card>
    )
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]">Loading...</div>
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your shop preferences"
        icon={<Settings size={20} />}
      />

      <Card padded>
        <form onSubmit={saveSettings} className="space-y-6">
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink">Promo Discount (%)</label>
              <p className="text-xs text-faint">Default discount applied to sales</p>
              <Input
                type="number"
                value={settings.promo_pct || '12'}
                onChange={(e) => setSettings({ ...settings, promo_pct: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-ink">Default Tax (%)</label>
              <p className="text-xs text-faint">Default tax rate for sales</p>
              <Input
                type="number"
                value={settings.default_tax_pct || '0'}
                onChange={(e) => setSettings({ ...settings, default_tax_pct: e.target.value })}
              />
            </div>
          </CardContent>
          <CardFooter className="pt-4 border-t border-gray-100">
            <Button type="submit" variant="brand" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
