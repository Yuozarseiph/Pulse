import { useEffect, useState, useCallback } from 'react'
import { BellOff } from 'lucide-react'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import type { Alert } from '../lib/types'
import { toast } from '../lib/toast'

type Filter = 'open' | 'resolved' | 'all'

export default function Alerts() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [alerts, setAlerts] = useState<Alert[]>([])
  const [filter, setFilter] = useState<Filter>('open')
  const [loading, setLoading] = useState(true)

  const loadAlerts = useCallback(async () => {
    setLoading(true)
    try {
      const isResolved = filter === 'open' ? false : filter === 'resolved' ? true : undefined
      const data = await api.alerts.list(isResolved)
      setAlerts(data)
    } catch {
      toast('خطا در دریافت هشدارها', 'error')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { loadAlerts() }, [loadAlerts])

  async function handleResolve(id: number) {
    if (!isAdmin) return
    try {
      await api.alerts.resolve(id)
      toast('هشدار با موفقیت حل شد', 'success')
      setAlerts((prev) => prev.filter((a) => a.id !== id))
    } catch {
      toast('خطا در حل هشدار', 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {([{ key: 'open', label: 'باز' }, { key: 'resolved', label: 'حل‌شده' }, { key: 'all', label: 'همه' }] as const).map((f) => (
          <Button key={f.key} variant={filter === f.key ? 'secondary' : 'ghost'} onClick={() => setFilter(f.key)}>{f.label}</Button>
        ))}
      </div>

      <Card>
        <div className="divide-y divide-neutral-800">
          {loading ? (
            // حالت اسکلتون (Skeleton)
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="p-4 flex items-start gap-3">
                <Skeleton className="h-6 w-16 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))
          ) : alerts.length === 0 ? (
            // حالت خالی (Empty State)
            <EmptyState
              icon={BellOff}
              title="هشداری وجود ندارد"
              description="در حال حاضر هیچ هشدار فعالی در سیستم ثبت نشده است. همه چیز آرام است!"
            />
          ) : (
            alerts.map((a) => (
              <div key={a.id} className="p-4 flex items-start gap-3 hover:bg-neutral-800/30 transition-colors duration-150">
                <Badge variant={a.severity === 'critical' ? 'red' : a.severity === 'warning' ? 'orange' : 'sky'}>{a.severity === 'critical' ? 'بحرانی' : a.severity === 'warning' ? 'هشدار' : 'اطلاع'}</Badge>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-neutral-200">{a.message}</div>
                  <div className="text-xs text-neutral-500 mt-1">{a.deviceName} — {new Date(a.createdAt).toLocaleTimeString('fa-IR')}</div>
                </div>
                {a.resolved ? <Badge variant="emerald">حل شد</Badge> : isAdmin ? (
                  <Button variant="ghost-sky" size="xs" onClick={() => handleResolve(a.id)}>حل کردن</Button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}