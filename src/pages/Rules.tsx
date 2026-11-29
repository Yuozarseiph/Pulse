import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Save, X, ShieldAlert } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import Select, { type SelectOption } from '../components/Select'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import type { AlertRule, Device } from '../lib/types'
import { toast } from '../lib/toast'
import { faNum } from '../lib/utils'

const metricOptions: SelectOption[] = [{ value: 'temperature', label: 'دما' }, { value: 'humidity', label: 'رطوبت' }, { value: 'offline', label: 'قطع ارتباط' }]
const operatorOptions: SelectOption[] = [{ value: '>', label: 'بیشتر از (>)' }, { value: '<', label: 'کمتر از (<)' }]
const severityOptions: SelectOption[] = [{ value: 'critical', label: 'بحرانی' }, { value: 'warning', label: 'هشدار' }]

export default function Rules() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [rules, setRules] = useState<AlertRule[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<AlertRule | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AlertRule | null>(null)

  const [form, setForm] = useState({ device_id: 0, metric: 'temperature', operator: '>', threshold: 30, severity: 'warning', cooldown_seconds: 300, enabled: 1 })

  async function load() {
    setLoading(true)
    try {
      const [r, d] = await Promise.all([api.rules.list(), api.devices.list()])
      setRules(r); setDevices(d)
    } catch { toast('خطا در بارگذاری اطلاعات', 'error') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function openCreate() { if (!isAdmin) return; setEditing(null); setForm({ device_id: devices[0]?.id || 0, metric: 'temperature', operator: '>', threshold: 30, severity: 'warning', cooldown_seconds: 300, enabled: 1 }); setShowForm(true) }
  function openEdit(r: AlertRule) { if (!isAdmin) return; setEditing(r); setForm({ device_id: r.device_id, metric: r.metric, operator: r.operator, threshold: r.threshold, severity: r.severity, cooldown_seconds: r.cooldown_seconds, enabled: r.enabled ? 1 : 0 }); setShowForm(true) }

  async function save() {
    if (!isAdmin) return
    try {
      if (editing) { await api.rules.update(editing.id, form as any); toast('قانون ویرایش شد', 'success') }
      else { await api.rules.create(form as any); toast('قانون ایجاد شد', 'success') }
      setShowForm(false); load()
    } catch { toast('خطا در ذخیره قانون', 'error') }
  }

  async function doDelete() {
    if (!isAdmin || !deleteTarget) return
    try { await api.rules.remove(deleteTarget.id); toast('قانون حذف شد', 'success'); setDeleteTarget(null); load() }
    catch { toast('خطا در حذف', 'error') }
  }

  const deviceOptions = devices.map(d => ({ value: String(d.id), label: d.name }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-neutral-200">قوانین هشدار ({loading ? '...' : faNum(rules.length)})</h2>
        {isAdmin && <Button variant="primary" icon={<Plus size={14} />} onClick={openCreate}>قانون جدید</Button>}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="text-right py-3 px-4">دستگاه</th><th className="text-right py-3 px-4">شاخص</th><th className="text-right py-3 px-4">شرط</th><th className="text-right py-3 px-4">شدت</th><th className="text-right py-3 px-4">Cooldown</th>{isAdmin && <th className="text-left py-3 px-4">عملیات</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-neutral-800/60">
                    <td className="py-3 px-4"><Skeleton className="h-4 w-32" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-16" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-5 w-12" /></td>
                    <td className="py-3 px-4"><Skeleton className="h-4 w-16" /></td>
                    {isAdmin && <td className="py-3 px-4"><Skeleton className="h-6 w-24" /></td>}
                  </tr>
                ))
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>
                    <EmptyState
                      icon={ShieldAlert}
                      title="قانونی ثبت نشده است"
                      description="برای پایش خودکار، اولین قانون هشدار را ایجاد کنید."
                      action={isAdmin ? <Button variant="primary" icon={<Plus size={14} />} onClick={openCreate}>افزودن قانون</Button> : undefined}
                    />
                  </td>
                </tr>
              ) : (
                rules.map((r) => (
                  <tr key={r.id} className="border-b border-neutral-800/60 hover:bg-neutral-800/40">
                    <td className="py-3 px-4 text-neutral-200">{r.device_name}</td>
                    <td className="py-3 px-4 text-neutral-300">{metricOptions.find(m => m.value === r.metric)?.label}</td>
                    <td className="py-3 px-4 text-neutral-300">{r.operator} {faNum(r.threshold)}</td>
                    <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded text-xs border ${r.severity === 'critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' : r.severity === 'warning' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-sky-500/10 text-sky-400 border-sky-500/20'}`}>{severityOptions.find(s => s.value === r.severity)?.label}</span></td>
                    <td className="py-3 px-4 text-neutral-400">{faNum(r.cooldown_seconds)} ثانیه</td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-left">
                        <Button variant="ghost-sky" size="xs" onClick={() => openEdit(r)}><Pencil size={12} /> ویرایش</Button>
                        <Button variant="ghost-red" size="xs" onClick={() => setDeleteTarget(r)} className="mr-1"><Trash2 size={12} /> حذف</Button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'ویرایش قانون' : 'قانون جدید'} footer={<><Button variant="secondary" onClick={() => setShowForm(false)} icon={<X size={12} />}>انصراف</Button><Button variant="primary" onClick={save} icon={<Save size={12} />}>ذخیره</Button></>}>
        <div className="space-y-4">
          <div><label className="text-xs text-neutral-400 block mb-1">دستگاه</label><Select value={String(form.device_id)} onChange={(v) => setForm({ ...form, device_id: Number(v) })} options={deviceOptions} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs text-neutral-400 block mb-1">شاخص</label><Select value={form.metric} onChange={(v) => setForm({ ...form, metric: v as any })} options={metricOptions} /></div>
            <div><label className="text-xs text-neutral-400 block mb-1">شرط</label><Select value={form.operator} onChange={(v) => setForm({ ...form, operator: v as any })} options={operatorOptions} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs text-neutral-400 block mb-1">مقدار آستانه</label><input type="number" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: Number(e.target.value) })} className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-sm" /></div>
            <div><label className="text-xs text-neutral-400 block mb-1">شدت</label><Select value={form.severity} onChange={(v) => setForm({ ...form, severity: v as any })} options={severityOptions} /></div>
          </div>
          <div><label className="text-xs text-neutral-400 block mb-1">مدت Cooldown (ثانیه)</label><input type="number" value={form.cooldown_seconds} onChange={(e) => setForm({ ...form, cooldown_seconds: Number(e.target.value) })} className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-sm" /></div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={doDelete} title="حذف قانون" variant="danger" description={`آیا از حذف این قانون برای «${deleteTarget?.device_name}» مطمئن هستید؟`} />
    </div>
  )
}