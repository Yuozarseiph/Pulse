import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, Plus, RefreshCw, Save, X, ServerOff } from 'lucide-react'
import Card from '../components/Card'
import StatusDot from '../components/StatusDot'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import Select, { type SelectOption } from '../components/Select'
import Button from '../components/Button'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import { api } from '../lib/api'
import { toast } from '../lib/toast'
import { useAuth } from '../contexts/AuthContext'
import type { Device } from '../lib/types'
import { faNum } from '../lib/utils'

const statusOptions: SelectOption<Device['status']>[] = [
  { value: 'online', label: 'آنلاین' },
  { value: 'offline', label: 'آفلاین' },
  { value: 'warning', label: 'هشدار' },
  { value: 'error', label: 'خطا' },
]

function formatLastSeen(ts: string | null): string {
  if (!ts) return '—'
  const d = new Date(ts.replace(' ', 'T'))
  const diff = Math.floor((Date.now() - d.getTime()) / 1000)
  if (diff < 60) return 'همین الان'
  if (diff < 3600) return `${faNum(Math.floor(diff / 60))} دقیقه پیش`
  if (diff < 86400) return `${faNum(Math.floor(diff / 3600))} ساعت پیش`
  return `${faNum(Math.floor(diff / 86400))} روز پیش`
}

export default function Devices() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Device | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Device | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ name: '', location: '', status: 'offline' as Device['status'] })

  async function load() {
    setLoading(true); setError(null)
    try { setDevices(await api.devices.list()) }
    catch (e) {
      const msg = e instanceof Error ? e.message : 'خطای ناشناخته'
      setError(msg); toast('خطا در بارگذاری دستگاه‌ها', 'error')
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function openCreate() { if (!isAdmin) return; setEditing(null); setForm({ name: '', location: '', status: 'offline' }); setShowForm(true) }
  function openEdit(d: Device) { if (!isAdmin) return; setEditing(d); setForm({ name: d.name, location: d.location, status: d.status }); setShowForm(true) }

  async function save() {
    if (!isAdmin || form.name.trim() === '') { if (form.name.trim() === '') toast('نام دستگاه الزامی است', 'error'); return }
    setSaving(true)
    try {
      if (editing) { const u = await api.devices.update(editing.id, form); setDevices((prev) => prev.map((d) => (d.id === u.id ? u : d))); toast('دستگاه ویرایش شد', 'success') }
      else { const c = await api.devices.create(form); setDevices((prev) => [...prev, c]); toast('دستگاه ایجاد شد', 'success') }
      setShowForm(false)
    } catch (e) { toast(e instanceof Error ? e.message : 'خطا در ذخیره', 'error') }
    finally { setSaving(false) }
  }

  async function doDelete() {
    if (!isAdmin || !deleteTarget) return
    setDeleting(true)
    try { await api.devices.remove(deleteTarget.id); setDevices((prev) => prev.filter((x) => x.id !== deleteTarget.id)); toast('دستگاه حذف شد', 'success'); setDeleteTarget(null) }
    catch (e) { toast(e instanceof Error ? e.message : 'خطا در حذف', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-xs text-neutral-500">{loading ? 'در حال دریافت...' : `${faNum(devices.length)} دستگاه`}</div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<RefreshCw size={12} />} onClick={load}>بروزرسانی</Button>
          {isAdmin && <Button variant="primary" icon={<Plus size={12} />} onClick={openCreate}>دستگاه جدید</Button>}
        </div>
      </div>

      {error && <Card className="p-4 border-red-500/40 bg-red-500/5 text-red-400 text-sm">خطا: {error}</Card>}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="text-right py-3 px-4 font-medium">نام</th>
                <th className="text-right py-3 px-4 font-medium">موقعیت</th>
                <th className="text-right py-3 px-4 font-medium">وضعیت</th>
                <th className="text-right py-3 px-4 font-medium">دما</th>
                <th className="text-right py-3 px-4 font-medium">رطوبت</th>
                <th className="text-right py-3 px-4 font-medium">آخرین داده</th>
                <th className="text-left  py-3 px-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                // حالت اسکلتون (Skeleton)
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-neutral-800/60">
                    <td className="py-3 px-4"><Skeleton className="h-4 w-32" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-16" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-12" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-12" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-24" /></td>
                  </tr>
                ))
              ) : devices.length === 0 ? (
                // حالت خالی (Empty State)
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={ServerOff}
                      title="هیچ دستگاهی ثبت نشده است"
                      description="برای شروع پایش، اولین دستگاه خود را به سیستم اضافه کنید."
                      action={isAdmin ? <Button variant="primary" icon={<Plus size={14} />} onClick={openCreate}>افزودن دستگاه</Button> : undefined}
                    />
                  </td>
                </tr>
              ) : (
                devices.map((d) => (
                  <tr key={d.id} className="border-b border-neutral-800/60 hover:bg-neutral-800/40 transition-colors duration-150 group">
                    <td className="py-3 px-4"><Link to={`/devices/${d.id}`} className="text-neutral-200 font-medium group-hover:text-emerald-400 transition-colors">{d.name}</Link></td>
                    <td className="py-3 px-4 text-neutral-400">{d.location || '—'}</td>
                    <td className="py-3 px-4"><StatusDot status={d.status} /></td>
                    <td className="py-3 px-4 text-neutral-300">{d.currentTemperature !== null ? `${faNum(d.currentTemperature.toFixed(1))}°` : '—'}</td>
                    <td className="py-3 px-4 text-neutral-300">{d.currentHumidity !== null ? `${faNum(d.currentHumidity)}٪` : '—'}</td>
                    <td className="py-3 px-4 text-neutral-500 text-xs">{formatLastSeen(d.lastSeen)}</td>
                    <td className="py-3 px-4 text-left whitespace-nowrap">
                      <div className="inline-flex gap-1">
                        <Link to={`/devices/${d.id}`} className="inline-flex items-center justify-center px-2 py-1 text-[11px] text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 rounded-md transition-all duration-150 active:scale-[0.95]">جزئیات</Link>
                        {isAdmin && (
                          <>
                            <Button variant="ghost-sky" size="xs" icon={<Pencil size={12} />} onClick={() => openEdit(d)}>ویرایش</Button>
                            <Button variant="ghost-red" size="xs" icon={<Trash2 size={12} />} onClick={() => setDeleteTarget(d)}>حذف</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showForm} onClose={() => !saving && setShowForm(false)} title={editing ? 'ویرایش دستگاه' : 'دستگاه جدید'} size="md"
        footer={<><Button variant="secondary" icon={<X size={12} />} onClick={() => setShowForm(false)} disabled={saving}>انصراف</Button><Button variant="primary" icon={<Save size={12} />} onClick={save} loading={saving}>ذخیره</Button></>}
      >
        <div className="space-y-4">
          <div><label htmlFor="device-name" className="text-xs text-neutral-400 block mb-1.5">نام دستگاه</label><input id="device-name" autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20" /></div>
          <div><label htmlFor="device-location" className="text-xs text-neutral-400 block mb-1.5">موقعیت</label><input id="device-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20" /></div>
          <div><label className="text-xs text-neutral-400 block mb-1.5">وضعیت</label><Select<Device['status']> value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={statusOptions} /></div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} onConfirm={doDelete} title="حذف دستگاه" variant="danger" confirmLabel="حذف" loading={deleting} description={<>آیا از حذف «<span className="text-neutral-100 font-medium">{deleteTarget?.name}</span>» مطمئن هستید؟</>} />
    </div>
  )
}