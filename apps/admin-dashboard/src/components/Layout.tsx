import { useAuthStore } from '../stores/authStore'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, Utensils, List, ClipboardList, QrCode, LogOut } from 'lucide-react'

const navItems = [
  { path: '/dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { path: '/dishes', label: 'الأطباق', icon: Utensils },
  { path: '/categories', label: 'الفئات', icon: List },
  { path: '/orders', label: 'الطلبات', icon: ClipboardList },
  { path: '/qr', label: 'QR Codes', icon: QrCode },
]

export default function Layout() {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-secondary text-white fixed h-full hidden md:flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-bold">🍽️ تجلبري</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${active ? 'bg-primary' : 'hover:bg-white/10'}`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition text-red-300">
            <LogOut size={20} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-secondary text-white p-4 z-50 flex items-center justify-between">
        <h1 className="font-bold">🍽️ تجلبري</h1>
        <button onClick={logout} className="text-red-300"><LogOut size={20} /></button>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:mr-64 p-6 pt-20 md:pt-6">
        <Outlet />
      </main>
    </div>
  )
}
