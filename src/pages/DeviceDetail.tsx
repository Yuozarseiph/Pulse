import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowRight, Pause, Play, RefreshCw, Thermometer, Droplets, MapPin, Clock } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import Card from '../components/Card'
import Badge from '../components/Badge'
import StatusDot from '../components/StatusDot'
import Button from '../components/Button'
import { api } from '../lib/api'
import type { Device, TelemetryRecord, Alert } from '../lib/types'
import { faNum } from '../lib/utils'

function formatTime(ts: string): string {
  const d = new Date(ts.replace(' ', 'T'))
  if (isNaN(d.getTime())) return '—'
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

export default function DeviceDetail() {
  const { id } = useParams<{ id: string }>()
  const deviceId = Number(id)

  const [device, setDevice] = useState<Device | null>(null)
  const [telemetry, setTelemetry] = useState<TelemetryRecord[]>([])
  const [deviceAlerts, setDeviceAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [paused, setPaused] = useState(false)

  const loadData = useCallback(async () => {
    if (!deviceId) return
    try {
      const [devs, tel, alrts] = await Promise.all([
        api.devices.list(),
        api.telemetry.list(deviceId, 50),
        api.alerts.list(), // گرفتن همه هشدارهای باز
      ])
      const found = devs.find((d) => d.id === deviceId)
      if (found) setDevice(found)
      setTelemetry(tel)

      // فیلتر کردن هشدارهای مربوط به همین دستگاه
      setDeviceAlerts(alrts.filter(a => a.deviceId === deviceId))

    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [deviceId])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (paused) return
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [paused, loadData])

  if (loading) {
    return <div className="text-center py-20 text-neutral-500">در حال بارگذاری اطلاعات دستگاه...</div>
  }

  if (!device) {
    return (
      <div className="text-center py-20 text-neutral-500">
        دستگاه پیدا نشد.
        <Link to="/devices" className="block mt-4 text-emerald-400 hover:underline">بازگشت به لیست دستگاه‌ها</Link>
      </div>
    )
  }

  const chartData = telemetry.map((t) => ({
    time: formatTime(t.recorded_at),
    temperature: Number(t.temperature),
    humidity: Number(t.humidity),
  }))

  return (
    <div className="space-y-4">
      {/* هدر صفحه و دکمه بازگشت */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Link
            to="/devices"
            className="p-1.5 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 rounded-md transition-colors"
          >
            <ArrowRight size={18} />
          </Link>
          <div>
            <h2 className="text-lg font-semibold text-neutral-100 flex items-center gap-2">
              {device.name}
              <StatusDot status={device.status} />
            </h2>
            <div className="text-xs text-neutral-500 mt-1 flex items-center gap-2">
              <MapPin size={12} />
              {device.location || 'بدون موقعیت'}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" icon={<RefreshCw size={14} />} onClick={loadData}>
            بروزرسانی
          </Button>
          <Button
            variant={paused ? 'primary' : 'secondary'}
            icon={paused ? <Play size={14} /> : <Pause size={14} />}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? 'ادامه پایش' : 'توقف پایش'}
          </Button>
        </div>
      </div>

      {/* کارت‌های خلاصه دستگاه */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
            <Thermometer size={20} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">دمای فعلی</div>
            <div className="text-xl font-semibold text-neutral-100">
              {device.currentTemperature !== null ? `${faNum(device.currentTemperature.toFixed(1))}°C` : '—'}
            </div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center shrink-0">
            <Droplets size={20} className="text-sky-400" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">رطوبت فعلی</div>
            <div className="text-xl font-semibold text-neutral-100">
              {device.currentHumidity !== null ? `${faNum(device.currentHumidity.toFixed(1))}٪` : '—'}
            </div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center shrink-0">
            <Clock size={20} className="text-neutral-400" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">آخرین ارتباط</div>
            <div className="text-sm font-semibold text-neutral-200 mt-1">
              {device.lastSeen ? new Date(device.lastSeen.replace(' ', 'T')).toLocaleTimeString('fa-IR') : 'نامشخص'}
            </div>
          </div>
        </Card>
      </div>

      {/* نمودار اختصاصی دستگاه */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium">تاریخچه اخیر (۵۰ رکورد آخر)</h2>
          <span className="text-xs text-neutral-500">{paused ? 'متوقف شده' : 'در حال پایش زنده'}</span>
        </div>
        <div dir="ltr" className="h-72">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-neutral-500 text-sm">
              هنوز داده‌ای برای این دستگاه ثبت نشده
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="time" stroke="#737373" tick={{ fontSize: 11 }} minTickGap={20} />
                <YAxis yAxisId="left" stroke="#737373" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" stroke="#737373" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: 4, fontSize: 12 }}
                  labelStyle={{ color: '#a3a3a3' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line yAxisId="left" type="monotone" dataKey="temperature" name="دما (°C)" stroke="#34d399" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="humidity" name="رطوبت (%)" stroke="#38bdf8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* هشدارهای اختصاصی دستگاه */}
      <Card>
        <div className="p-4 border-b border-neutral-800">
          <h2 className="text-sm font-medium">هشدارهای این دستگاه</h2>
        </div>
        <div className="divide-y divide-neutral-800">
          {deviceAlerts.length === 0 ? (
            <div className="p-6 text-center text-neutral-500 text-sm">هیچ هشداری برای این دستگاه ثبت نشده است.</div>
          ) : (
            deviceAlerts.map((a) => (
              <div key={a.id} className="p-3 flex items-start gap-3 hover:bg-neutral-800/30 transition-colors">
                <Badge variant={a.severity === 'critical' ? 'red' : a.severity === 'warning' ? 'orange' : 'sky'}>
                  {a.severity === 'critical' ? 'بحرانی' : a.severity === 'warning' ? 'هشدار' : 'اطلاع'}
                </Badge>
                <div className="flex-1">
                  <div className="text-sm text-neutral-200">{a.message}</div>
                  <div className="text-xs text-neutral-500 mt-1">{new Date(a.createdAt).toLocaleTimeString('fa-IR')}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}