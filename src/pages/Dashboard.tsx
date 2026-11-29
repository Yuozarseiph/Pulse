import { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Cpu, WifiOff, Bell, Activity, RefreshCw, Pause, Play, LineChart as ChartIcon } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import Card from '../components/Card'
import Badge from '../components/Badge'
import StatusDot from '../components/StatusDot'
import Button from '../components/Button'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import { api } from '../lib/api'
import type { Device, DashboardStats, TelemetryRecord, Alert } from '../lib/types'
import { faNum } from '../lib/utils'
import { toast } from '../lib/toast'

function formatTime(ts: string): string {
  const d = new Date(ts.replace(' ', 'T'))
  if (isNaN(d.getTime())) return '—'
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Dashboard() {
  const [devices, setDevices] = useState<Device[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [telemetry, setTelemetry] = useState<TelemetryRecord[]>([])
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [paused, setPaused] = useState(false)

  const lastAlertIdRef = useRef<number>(0)

  const loadAll = useCallback(async () => {
    try {
      const [devs, st, tel, alrts] = await Promise.all([
        api.devices.list(),
        api.stats(),
        api.telemetry.list(),
        api.alerts.list(false),
      ])

      setDevices(devs)
      setStats(st)
      setTelemetry(tel)

      const sortedAlerts = [...alrts].sort((a, b) => b.id - a.id)
      setRecentAlerts(sortedAlerts.slice(0, 5))

      if (sortedAlerts.length > 0) {
        const maxId = sortedAlerts[0].id
        if (lastAlertIdRef.current !== 0 && maxId > lastAlertIdRef.current) {
          toast(`هشدار جدید: ${sortedAlerts[0].message}`, 'error')
        }
        lastAlertIdRef.current = maxId
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  useEffect(() => {
    if (paused) return
    const interval = setInterval(loadAll, 5000)
    return () => clearInterval(interval)
  }, [paused, loadAll])

  function manualRefresh() {
    loadAll()
    toast('داده‌ها بروز شد', 'success')
  }

  const kpis = [
    { label: 'دستگاه‌های فعال', value: faNum(stats?.active ?? 0), icon: Cpu, color: 'text-emerald-400' },
    { label: 'آفلاین', value: faNum(stats?.offline ?? 0), icon: WifiOff, color: 'text-neutral-400' },
    { label: 'هشدارهای باز', value: faNum(stats?.open_alerts ?? 0), icon: Bell, color: 'text-red-400' },
    { label: 'نرخ پیام', value: faNum(stats?.message_rate ?? 0), icon: Activity, color: 'text-sky-400' },
  ]

  const chartData = telemetry.map((t) => ({
    time: formatTime(t.recorded_at),
    temperature: Number(t.temperature),
    humidity: Number(t.humidity),
  }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-neutral-200">داشبورد زنده</h2>
          {!paused && !loading && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
              <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-emerald-500">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-[softPulse_1.4s_ease-in-out_infinite]" />
              </span>
              live
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="xs" icon={<RefreshCw size={12} />} onClick={manualRefresh}>بروزرسانی</Button>
          <Button variant={paused ? 'primary' : 'secondary'} size="xs" icon={paused ? <Play size={12} /> : <Pause size={12} />} onClick={() => setPaused((p) => !p)}>
            {paused ? 'ادامه' : 'توقف'}
          </Button>
        </div>
      </div>

      {/* کارت‌های KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-4 h-[88px]">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </div>
              <Skeleton className="h-8 w-12 mt-3" />
            </Card>
          ))
        ) : (
          kpis.map((kpi) => (
            <Card key={kpi.label} className="p-4 transition-colors duration-150 hover:border-neutral-700">
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400">{kpi.label}</span>
                <kpi.icon size={16} className={kpi.color} />
              </div>
              <div className="text-2xl font-semibold mt-2 text-neutral-100">{kpi.value}</div>
            </Card>
          ))
        )}
      </div>

      {/* نمودار */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium">دما و رطوبت ۲۴ ساعت گذشته (میانگین)</h2>
          {!loading && <span className="text-xs text-neutral-500">{faNum(telemetry.length)} نقطه</span>}
        </div>
        <div dir="ltr" className="h-64">
          {loading ? (
            <div className="h-full flex flex-col justify-end gap-2 p-4">
              <Skeleton className="h-full w-full opacity-20" />
            </div>
          ) : chartData.length === 0 ? (
            <EmptyState
              icon={ChartIcon}
              title="داده‌ای برای نمایش وجود ندارد"
              description="شبیه‌ساز هنوز داده‌ای تولید نکرده است. لطفاً چند لحظه دیگر دوباره بررسی کنید."
            />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="time" stroke="#737373" tick={{ fontSize: 11 }} minTickGap={20} />
                <YAxis yAxisId="left" stroke="#737373" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" stroke="#737373" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: 4, fontSize: 12 }} labelStyle={{ color: '#a3a3a3' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line yAxisId="left" type="monotone" dataKey="temperature" name="دما (°C)" stroke="#34d399" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="humidity" name="رطوبت (%)" stroke="#38bdf8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* دستگاه‌ها */}
        <Card>
          <div className="flex items-center justify-between p-4 border-b border-neutral-800">
            <h2 className="text-sm font-medium">دستگاه‌ها</h2>
            <Link to="/devices" className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors duration-150">مشاهده همه</Link>
          </div>
          <div className="divide-y divide-neutral-800">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-3 flex items-center justify-between gap-3">
                  <div className="space-y-2 w-full">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))
            ) : devices.length === 0 ? (
              <EmptyState icon={Cpu} title="دستگاهی یافت نشد" description="دستگاه جدیدی ثبت نشده است." />
            ) : (
              devices.slice(0, 5).map((d) => (
                <div key={d.id} className="p-3 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-neutral-800/30">
                  <div className="min-w-0">
                    <div className="text-sm text-neutral-200 truncate">{d.name}</div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      {d.location || '—'}
                      {d.currentTemperature !== null && (
                        <span className="mr-2 text-neutral-400">· {faNum(d.currentTemperature.toFixed(1))}°</span>
                      )}
                    </div>
                  </div>
                  <StatusDot status={d.status} />
                </div>
              ))
            )}
          </div>
        </Card>

        {/* هشدارها */}
        <Card>
          <div className="flex items-center justify-between p-4 border-b border-neutral-800">
            <h2 className="text-sm font-medium">هشدارهای اخیر</h2>
            <Link to="/alerts" className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors duration-150">مشاهده همه</Link>
          </div>
          <div className="divide-y divide-neutral-800">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-3 flex items-start gap-3">
                  <Skeleton className="h-5 w-12 shrink-0" />
                  <div className="space-y-2 w-full">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))
            ) : recentAlerts.length === 0 ? (
              <EmptyState icon={Bell} title="هشدار فعالی وجود ندارد" description="همه چیز در وضعیت عادی است." />
            ) : (
              recentAlerts.map((a) => (
                <div key={a.id} className="p-3 flex items-start gap-3 transition-colors duration-150 hover:bg-neutral-800/30">
                  <Badge variant={a.severity === 'critical' ? 'red' : a.severity === 'warning' ? 'orange' : 'sky'}>
                    {a.severity === 'critical' ? 'بحرانی' : a.severity === 'warning' ? 'هشدار' : 'اطلاع'}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-neutral-200 truncate">{a.message}</div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      {a.deviceName} — {new Date(a.createdAt).toLocaleTimeString('fa-IR')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}