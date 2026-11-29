import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, User as UserIcon, Activity, Eye, EyeOff } from 'lucide-react'
import Button from '../components/Button'
import { useAuth } from '../contexts/AuthContext'
import { toast } from '../lib/toast'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!username || !password) return toast('لطفاً نام کاربری و رمز عبور را وارد کنید', 'error')

    setLoading(true)
    try {
      await login(username, password)
      toast('خوش آمدید', 'success')
      navigate('/')
    } catch (err: any) {
      toast(err.message || 'خطا در ورود', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-4 ring-1 ring-emerald-500/20">
            <Activity size={24} className="text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-100 tracking-wide">Pulse</h1>
          <p className="text-sm text-neutral-500 mt-2">ورود به سیستم پایش</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 shadow-2xl">
          <div>
            {/* htmlFor برای اتصال لیبل به اینپوت */}
            <label htmlFor="username" className="text-xs text-neutral-400 block mb-1.5">نام کاربری</label>
            <div className="relative">
              <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                id="username" // id برای پیدا کردن با Playwright
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                dir="ltr"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-left text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 transition-all font-mono"
              />
            </div>
          </div>
          <div>
            {/* htmlFor برای اتصال لیبل به اینپوت */}
            <label htmlFor="password" className="text-xs text-neutral-400 block mb-1.5">رمز عبور</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                id="password" // id برای پیدا کردن با Playwright
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-10 pr-10 py-2.5 text-sm text-left text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? 'مخفی کردن رمز' : 'نمایش رمز'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <Button type="submit" size="md" variant="primary" className="w-full mt-2" loading={loading}>
            ورود
          </Button>
        </form>
      </div>
    </div>
  )
}