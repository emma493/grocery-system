import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import {
  LayoutDashboard,
  Package,
  CreditCard,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Heart,
  ChevronDown,
  Folder,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  path: string
  label: string
  icon: LucideIcon
}

const NAV_ADMIN: NavItem[] = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'create-manager', label: 'Create Manager', icon: Users },
  { path: 'storage-stats', label: 'Storage Stats', icon: Folder },
]

const NAV_MANAGER: NavItem[] = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'products', label: 'Products', icon: Package },
  { path: 'pos', label: 'POS', icon: CreditCard },
  { path: 'orders', label: 'Orders', icon: CreditCard },
  { path: 'customers', label: 'Customers', icon: Users },
  { path: 'analytics', label: 'Analytics', icon: BarChart3 },
  { path: 'settings', label: 'Settings', icon: Settings },
]

const NAV_WORKER: NavItem[] = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'pos', label: 'POS', icon: CreditCard },
]

export function Navbar() {
  const { user, logout, isAdmin, isManager, isWorker } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Determine which nav items to show based on role
  let navItems: NavItem[] = []

  if (isAdmin) {
    navItems = NAV_ADMIN
  } else if (isManager) {
    navItems = NAV_MANAGER
  } else if (isWorker) {
    navItems = NAV_WORKER
  }

  return (
    <>
      <header className="app-header fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 shadow-soft">
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="grid h-6 w-6 place-items-center rounded-lg bg-brand-600 text-white text-xs font-bold">
                S
              </div>
              <span className="font-bold text-ink tracking-tight">
                Sell<span className="text-brand-600">Pilot</span>
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    'text-faint hover:text-brand-600 hover:bg-brand-50'
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button className="icon-btn hidden md:block p-2 text-faint hover:text-brand-600" title="Notifications">
              <Bell size={18} />
            </button>
            <button className="icon-btn hidden md:block p-2 text-faint hover:text-brand-600" title="Wishlist">
              <Heart size={18} />
            </button>
            <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
              <div className="hidden md:block text-right">
                <p className="text-xs font-medium text-ink">{user?.full_name}</p>
                <p className="text-xs text-faint capitalize">{user?.role}</p>
              </div>
              <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-brand-700 font-bold text-xs">
                {user?.full_name?.charAt(0)?.toUpperCase()}
              </div>
              <button
                onClick={logout}
                className="icon-btn p-2 text-faint hover:text-red-500" title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className="md:hidden lg:hidden border-t border-gray-200 bg-white">
        <div className="px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="grid h-5 w-5 place-items-center rounded-lg bg-brand-600 text-white text-[10px] font-bold">
              S
            </div>
            <span className="font-bold text-ink text-sm tracking-tight">
              Sell<span className="text-brand-600">Pilot</span>
            </span>
          </div>
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="text-faint hover:text-brand-600"
          >
            <ChevronDown size={20} />
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="px-4 py-3 space-y-1 border-t border-gray-100">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    'text-faint hover:text-brand-600 hover:bg-brand-50'
                  )}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              )
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                logout()
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-faint hover:text-red-500 hover:bg-red-50"
            >
              <LogOut size={18} /> Sign out
            </button>
          </div>
        )}
      </nav>
    </>
  )
}
