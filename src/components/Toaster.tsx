import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Info } from 'lucide-react'
import { subscribeToast, type ToastMessage } from '../lib/toast'

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

const colors = {
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  error: 'border-red-500/40     bg-red-500/10     text-red-400',
  info: 'border-sky-500/40     bg-sky-500/10     text-sky-400',
}

interface StoredToast extends ToastMessage {
  removed?: boolean
}

export default function Toaster() {
  const [toasts, setToasts] = useState<StoredToast[]>([])

  useEffect(() => {
    return subscribeToast((t) => {
      setToasts((prev) => [...prev, t])
      setTimeout(() => {
        setToasts((prev) => prev.map((x) => (x.id === t.id ? { ...x, removed: true } : x)))
        setTimeout(() => {
          setToasts((prev) => prev.filter((x) => x.id !== t.id))
        }, 220)
      }, 3000)
    })
  }, [])

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map((t) => {
        const Icon = icons[t.variant]
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-lg border backdrop-blur-md shadow-xl shadow-black/50 text-sm ${t.removed
                ? 'opacity-0 translate-y-2 scale-95 transition-all duration-200 ease-in'
                : 'opacity-100 translate-y-0 scale-100 animate-[toastIn_220ms_cubic-bezier(0.16,1,0.3,1)]'
              } ${colors[t.variant]}`}
          >
            <Icon size={16} className="shrink-0" />
            <span className="text-neutral-100">{t.message}</span>
          </div>
        )
      })}
    </div>
  )
}