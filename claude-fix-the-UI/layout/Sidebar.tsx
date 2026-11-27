import { NavLink } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import {
  LayoutDashboard,
  Package,
  CreditCard,
  Users,
  BarChart3,
  Image,
  Settings,
  LogOut,
} from 'lucide-react'

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/pos', label: 'POS', icon: CreditCard },
  { path: '/orders', label: 'Orders', icon: CreditCard },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/image-audit', label: 'Image Audit', icon: Image },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const { user, logout, isManager } = useAuth()

  return (
    <aside className="fixed inset-0 z-40 bg-white border-r border-gray-200 transform translate-x-full md:translate-x-0 md:w-64 md:shadow-soft md:translate-x-0">
      <div className="flex h-full flex-col">
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="grid h-6 w-6 place-items-center rounded-lg bg-brand-600 text-white text-xs font-bold">
              S
            </div>
            <span className="font-bold text-ink tracking-tight">
              Sell<span className="text-brand-600">Pilot</span>
            </span>
          </div>
          <button className="md:hidden p-1 text-faint hover:text-brand-600">
            <LogOut size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.filter((item) => isManager || item.path !== '/settings').map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 shadow-soft'
                      : 'text-faint hover:text-brand-600 hover:bg-brand-50'
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-3 border-t border-gray-200">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-brand-700 font-bold text-xs">
              {user?.full_name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-ink truncate">{user?.full_name}</p>
              <p className="text-[10px] text-faint capitalize truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-faint hover:text-red-500 hover:bg-red-50"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </div>
    </aside>
  )
}
