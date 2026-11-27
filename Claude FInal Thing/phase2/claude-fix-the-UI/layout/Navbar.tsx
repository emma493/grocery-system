import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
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
  Folder,
  Menu,
  X,
  Image,
  AlertTriangle,
  Receipt,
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
  { path: 'orders', label: 'Orders', icon: Receipt },
  { path: 'customers', label: 'Customers', icon: Users },
  { path: 'analytics', label: 'Analytics', icon: BarChart3 },
  { path: 'image-audit', label: 'Image Audit', icon: Image },
  { path: 'low-stock', label: 'Low Stock', icon: AlertTriangle },
  { path: 'settings', label: 'Settings', icon: Settings },
]

const NAV_WORKER: NavItem[] = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'pos', label: 'POS', icon: CreditCard },
]

export function Navbar() {
  const { user, logout, isAdmin, isManager, isWorker } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  // Determine which nav items to show based on role
  let navItems: NavItem[] = []

  if (isAdmin) {
    navItems = NAV_ADMIN
  } else if (isManager) {
    navItems = NAV_MANAGER
  } else if (isWorker) {
    navItems = NAV_WORKER
  }

  // Many items (manager) -> icon-only until xl so the bar never overflows on tablets/small laptops
  const compact = navItems.length > 5

  // Close the mobile menu on navigation
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  // Close on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileMenuOpen])

  const desktopLink = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-faint hover:bg-brand-50 hover:text-brand-600'
    )

  const mobileLink = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-brand-50 hover:text-brand-600'
    )

  return (
    <>
      <header className="app-header fixed left-0 right-0 top-0 z-50 h-16 border-b border-gray-200 bg-white shadow-soft print:hidden">
        <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              S
            </div>
            <span className="font-bold tracking-tight text-ink">
              Sell<span className="text-brand-600">Pilot</span>
            </span>
          </div>

          {/* Desktop navigation */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex" aria-label="Main">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink key={item.path} to={item.path} className={desktopLink} title={item.label}>
                  <Icon size={16} className="shrink-0" />
                  <span className={cn(compact && 'hidden xl:inline')}>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              className="icon-btn hidden p-2 text-faint transition-colors hover:text-brand-600 sm:block"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
            <button
              className="icon-btn hidden p-2 text-faint transition-colors hover:text-brand-600 sm:block"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart size={18} />
            </button>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-3">
              <div className="hidden text-right md:block">
                <p className="text-xs font-medium text-ink">{user?.full_name}</p>
                <p className="text-xs capitalize text-faint">{user?.role}</p>
              </div>
              <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {user?.full_name?.charAt(0)?.toUpperCase()}
              </div>
              <button
                onClick={logout}
                className="icon-btn hidden p-2 text-faint transition-colors hover:text-red-500 lg:block"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={18} />
              </button>
              {/* Mobile / tablet menu toggle */}
              <button
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="icon-btn p-2 text-ink transition-colors hover:bg-brand-50 hover:text-brand-600 lg:hidden"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
              >
                <span className="relative block h-5 w-5">
                  <Menu
                    size={20}
                    className={cn(
                      'absolute inset-0 transition-all duration-200',
                      mobileMenuOpen ? 'rotate-90 opacity-0' : 'rotate-0 opacity-100'
                    )}
                  />
                  <X
                    size={20}
                    className={cn(
                      'absolute inset-0 transition-all duration-200',
                      mobileMenuOpen ? 'rotate-0 opacity-100' : '-rotate-90 opacity-0'
                    )}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Backdrop (mobile / tablet) */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
        className={cn(
          'fixed inset-0 top-16 z-40 bg-black/20 transition-opacity duration-300 lg:hidden',
          mobileMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      />

      {/* Mobile / tablet menu: height animates via grid-rows */}
      <div
        id="mobile-menu"
        className={cn(
          'fixed left-0 right-0 top-16 z-40 grid border-b border-gray-200 bg-white shadow-soft transition-[grid-template-rows,opacity] duration-300 ease-out lg:hidden',
          mobileMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
        )}
        aria-hidden={!mobileMenuOpen}
      >
        <nav className="overflow-hidden" aria-label="Mobile">
          <div className="max-h-[calc(100vh-4rem)] space-y-1 overflow-y-auto px-4 py-3 sm:px-6">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className={mobileLink}
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              )
            })}
            <div className="my-2 border-t border-gray-100" />
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {user?.full_name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{user?.full_name}</p>
                <p className="text-xs capitalize text-faint">{user?.role}</p>
              </div>
            </div>
            <button
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => {
                setMobileMenuOpen(false)
                logout()
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <LogOut size={18} /> Sign out
            </button>
          </div>
        </nav>
      </div>
    </>
  )
}
