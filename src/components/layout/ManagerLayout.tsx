import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

export function ManagerLayout() {
  return (
    <div className="app-container min-h-screen bg-canvas">
      <Navbar />
      <main className="app-main pt-16 pb-8 px-4 md:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}