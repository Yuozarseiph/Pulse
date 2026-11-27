import { useState, useRef, useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu, X, LogOut, User as UserIcon, ShieldAlert,
  LayoutDashboard, Cpu, Bell, FileText, Settings,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { toast } from '../lib/toast'

const navItems = [
  { label: 'داشبورد', icon: LayoutDashboard, to: '/', adminOnly: false },
  { label: 'دستگاه‌ها', icon: Cpu, to: '/devices', adminOnly: false },
  { label: 'هشدارها', icon: Bell, to: '/alerts', adminOnly: false },
  { label: 'قوانین هشدار', icon: ShieldAlert, to: '/rules', adminOnly: true },
  { label: 'گزارش‌ها', icon: FileText, to: '/reports', adminOnly: false },
  { label: 'تنظیمات', icon: Settings, to: '/settings', adminOnly: true },
]

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const isAdmin = user?.role === 'admin'
  const current = navItems.find((n) => n.to === location.pathname)?.label ?? 'داشبورد'
  const visibleNavItems = navItems.filter(item => !item.adminOnly || isAdmin)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleLogout() {
    await logout()
    toast('با موفقیت خارج شدید', 'success')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden animate-[fadeIn_150ms_ease-out] print:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed inset-y-0 right-0 z-50 w-60 bg-neutral-900 border-l border-neutral-800 transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] md:translate-x-0 print:hidden ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-14 flex items-center justify-between px-4 border-b border-neutral-800">
          <span className="font-bold text-lg tracking-wide text-emerald-400">Pulse</span>
          <button className="md:hidden text-neutral-400 hover:text-neutral-100 transition-colors duration-150" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="p-2 space-y-1">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150 ease-out active:scale-[0.98] ${isActive ? 'bg-neutral-800 text-neutral-100 shadow-sm' : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/70'
                }`
              }
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="md:mr-60 print:!mr-0">
        <header className="h-14 bg-neutral-900 border-b border-neutral-800 flex items-center gap-3 px-4 sticky top-0 z-30 print:hidden">
          <button className="md:hidden text-neutral-400 hover:text-neutral-100 transition-colors duration-150" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>

          <h1 className="text-sm font-medium text-neutral-200">{current}</h1>

          {!isAdmin && user && (
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20">
              فقط خواندنی
            </span>
          )}

          <div className="mr-auto flex items-center gap-4">
            <span className="hidden sm:flex items-center gap-2 text-xs text-neutral-400">
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] ring-2 ring-emerald-500/30">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-[softPulse_1.8s_ease-in-out_infinite]" />
              </span>
              آنلاین
            </span>

            <div className="relative" ref={userMenuRef}>
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-md hover:bg-neutral-800 transition-colors">
                <span className="text-xs text-neutral-300 hidden sm:block">{user?.username}</span>
                <div className="w-7 h-7 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <UserIcon size={14} className="text-emerald-400" />
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute left-0 mt-2 w-48 bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl py-1 animate-[slideDown_140ms_ease-out]">
                  <div className="px-4 py-2 border-b border-neutral-800 mb-1">
                    <p className="text-sm text-neutral-200 font-medium">{user?.username}</p>
                    <p className="text-[10px] text-neutral-500">{isAdmin ? 'مدیر سیستم' : 'بیننده'}</p>
                  </div>
                  <button onClick={handleLogout} className="w-full text-right px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors">
                    <LogOut size={14} /> خروج از حساب
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 md:p-6 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}