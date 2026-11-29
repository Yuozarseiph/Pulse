import { useEffect, useState } from 'react'
import { FileDown, Printer, Search, FileText } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Select from '../components/Select'
import DatePicker from '../components/DatePicker'
import EmptyState from '../components/EmptyState'
import { api } from '../lib/api'
import type { Device, ReportSummary } from '../lib/types'
import { faNum } from '../lib/utils'
import { toast } from '../lib/toast'
import { toJalaali } from 'jalaali-js'

export default function Reports() {
  const [from, setFrom] = useState(new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0])
  const [to, setTo] = useState(new Date().toISOString().split('T')[0])
  const [deviceId, setDeviceId] = useState<string>('all')

  const [devices, setDevices] = useState<Device[]>([])
  const [data, setData] = useState<ReportSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [printedAt, setPrintedAt] = useState('')

  useEffect(() => {
    api.devices.list().then(setDevices).catch(() => { })
  }, [])

  async function fetchReport() {
    setLoading(true)
    setHasSearched(true)
    try {
      const res = await api.reports.get(from, to, deviceId === 'all' ? undefined : Number(deviceId))
      setData(res)
    } catch {
      toast('خطا در دریافت گزارش', 'error')
    } finally {
      setLoading(false)
    }
  }

  function handlePrint() {
    const now = new Date()
    const j = toJalaali(now)
    const timeStr = `${faNum(j.jy)}/${faNum(String(j.jm).padStart(2, '0'))}/${faNum(String(j.jd).padStart(2, '0'))} - ${now.toLocaleTimeString('fa-IR')}`
    setPrintedAt(timeStr)
    setTimeout(() => { window.print() }, 100)
  }

  function exportCSV() {
    if (data.length === 0) return toast('داده‌ای برای خروجی وجود ندارد', 'error')
    const headers = ['دستگاه', 'تعداد داده', 'میانگین دما', 'بیشینه دما', 'کمینه دما', 'میانگین رطوبت', 'تعداد هشدار']
    const rows = data.map(d => [d.device_name, d.telemetry_count, d.avg_temp ?? '-', d.max_temp ?? '-', d.min_temp ?? '-', d.avg_hum ?? '-', d.alerts_count])
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `report-${from}-to-${to}.csv`
    link.click()
  }

  const deviceOptions = [{ value: 'all', label: 'همه دستگاه‌ها' }, ...devices.map(d => ({ value: String(d.id), label: d.name }))]

  const fromJ = toJalaali(new Date(from))
  const toJ = toJalaali(new Date(to))
  const fromStr = `${faNum(fromJ.jy)}/${faNum(String(fromJ.jm).padStart(2, '0'))}/${faNum(String(fromJ.jd).padStart(2, '0'))}`
  const toStr = `${faNum(toJ.jy)}/${faNum(String(toJ.jm).padStart(2, '0'))}/${faNum(String(toJ.jd).padStart(2, '0'))}`

  return (
    <div className="space-y-4">
      {/* هدر اختصاصی چاپ */}
      <div className="hidden print:block mb-6 border-b-2 border-black pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-black mb-1">گزارش عملکرد دستگاه‌ها</h1>
            <p className="text-sm text-black">سیستم پایش Pulse</p>
          </div>
          <div className="text-left text-sm text-black space-y-1">
            <p><strong>بازه زمانی:</strong> از {fromStr} تا {toStr}</p>
            <p><strong>تاریخ چاپ:</strong> {printedAt}</p>
            <p><strong>تعداد دستگاه‌ها:</strong> {faNum(data.length)}</p>
          </div>
        </div>
      </div>

      {/* فیلترها */}
      <Card className="p-4 flex flex-wrap items-end gap-3 print:hidden">
        <div className="w-40">
          <label className="text-xs text-neutral-400 block mb-1.5">از تاریخ</label>
          <DatePicker value={from} onChange={setFrom} />
        </div>
        <div className="w-40">
          <label className="text-xs text-neutral-400 block mb-1.5">تا تاریخ</label>
          <DatePicker value={to} onChange={setTo} />
        </div>
        <div className="w-48">
          <label className="text-xs text-neutral-400 block mb-1.5">دستگاه</label>
          <Select value={deviceId} onChange={setDeviceId} options={deviceOptions} />
        </div>

        <Button size="md" variant="primary" icon={<Search size={16} />} onClick={fetchReport} loading={loading}>
          دریافت گزارش
        </Button>

        <div className="mr-auto flex gap-2">
          <Button size="md" variant="secondary" icon={<FileDown size={16} />} onClick={exportCSV}>خروجی CSV</Button>
          <Button size="md" variant="secondary" icon={<Printer size={16} />} onClick={handlePrint}>چاپ / PDF</Button>
        </div>
      </Card>

      {/* جدول گزارش */}
      <Card className="print:shadow-none print:border-none">
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800 print:border-black">
                <th className="text-right py-3 px-4 print:text-black">دستگاه</th>
                <th className="text-right py-3 px-4 print:text-black">تعداد رکورد</th>
                <th className="text-right py-3 px-4 print:text-black">میانگین دما</th>
                <th className="text-right py-3 px-4 print:text-black">بیشینه دما</th>
                <th className="text-right py-3 px-4 print:text-black">کمینه دما</th>
                <th className="text-right py-3 px-4 print:text-black">میانگین رطوبت</th>
                <th className="text-right py-3 px-4 print:text-black">هشدارها</th>
              </tr>
            </thead>
            <tbody>
              {!hasSearched ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={FileText}
                      title="آماده تولید گزارش"
                      description="بازه تاریخ و دستگاه مورد نظر را انتخاب کنید و دکمه دریافت گزارش را بزنید."
                    />
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={FileText}
                      title="گزارشی یافت نشد"
                      description="برای بازه زمانی انتخاب شده، هیچ داده‌ای ثبت نشده است. بازه دیگری را امتحان کنید."
                    />
                  </td>
                </tr>
              ) : (
                data.map((d) => (
                  <tr key={d.device_id} className="border-b border-neutral-800/60 print:border-gray-300">
                    <td className="py-3 px-4 text-neutral-200 print:text-black">{d.device_name}</td>
                    <td className="py-3 px-4 text-neutral-400 print:text-black">{faNum(d.telemetry_count)}</td>
                    <td className="py-3 px-4 text-emerald-400 print:text-black">{d.avg_temp ? `${faNum(d.avg_temp)}°C` : '—'}</td>
                    <td className="py-3 px-4 text-red-400 print:text-black">{d.max_temp ? `${faNum(d.max_temp)}°C` : '—'}</td>
                    <td className="py-3 px-4 text-sky-400 print:text-black">{d.min_temp ? `${faNum(d.min_temp)}°C` : '—'}</td>
                    <td className="py-3 px-4 text-neutral-300 print:text-black">{d.avg_hum ? `${faNum(d.avg_hum)}٪` : '—'}</td>
                    <td className="py-3 px-4 text-orange-400 print:text-black">{faNum(d.alerts_count)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* فوتر اختصاصی چاپ */}
      <div className="hidden print:block mt-8 pt-4 border-t border-gray-300 text-center text-xs text-gray-500">
        این گزارش به صورت خودکار توسط سیستم پایش Pulse تولید شده است.
      </div>
    </div>
  )
}