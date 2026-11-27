import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

/**
 * Shared page shell used by every role layout.
 * Navbar + centred content column + consistent footer.
 * Role layouts (Admin/Manager/Worker/Layout) stay thin wrappers around this.
 */
export function AppShell() {
  return (
    <div className="app-container flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <main className="app-main flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-gray-200 bg-white/60 px-4 py-4 text-center text-xs text-faint sm:px-6 lg:px-8 print:hidden">
        © {new Date().getFullYear()} Sell<span className="text-brand-600">Pilot</span> · Grocery Management System
      </footer>
    </div>
  )
}
