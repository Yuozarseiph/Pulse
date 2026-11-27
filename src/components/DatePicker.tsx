import { useState, useEffect, useRef } from 'react'
import { Calendar as CalendarIcon, ChevronRight, ChevronLeft } from 'lucide-react'
import { toJalaali, toGregorian, jalaaliMonthLength } from 'jalaali-js'
import { faNum } from '../lib/utils'

interface DatePickerProps {
  value: string // فرمت میلادی YYYY-MM-DD
  onChange: (value: string) => void
  placeholder?: string
}

const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

export default function DatePicker({ value, onChange, placeholder = 'انتخاب تاریخ' }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // تاریخ انتخاب شده به شمسی
  const selectedParts = value ? toJalaali(new Date(value)) : null

  // وضعیت نمایش تقویم (سال و ماه جاری)
  const [viewYear, setViewYear] = useState(selectedParts ? selectedParts.jy : toJalaali(new Date()).jy)
  const [viewMonth, setViewMonth] = useState(selectedParts ? selectedParts.jm : toJalaali(new Date()).jm)

  // بستن تقویم با کلیک بیرون
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // تولید روزهای ماه
  const daysInMonth = jalaaliMonthLength(viewYear, viewMonth)

  // پیدا کردن روز هفته برای اول ماه
  const firstDayGregorian = toGregorian(viewYear, viewMonth, 1)
  const firstDayDate = new Date(firstDayGregorian.gy, firstDayGregorian.gm - 1, firstDayGregorian.gd)
  const startDayOfWeek = (firstDayDate.getDay() + 1) % 7

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const blanks = Array.from({ length: startDayOfWeek }, () => null)
  const allDays = [...blanks, ...daysArray]

  function handleSelectDay(day: number) {
    const g = toGregorian(viewYear, viewMonth, day)
    const m = String(g.gm).padStart(2, '0')
    const d = String(g.gd).padStart(2, '0')
    onChange(`${g.gy}-${m}-${d}`)
    setOpen(false)
  }

  function changeMonth(dir: number) {
    let newMonth = viewMonth + dir
    let newYear = viewYear
    if (newMonth > 12) { newMonth = 1; newYear++ }
    if (newMonth < 1) { newMonth = 12; newYear-- }
    setViewMonth(newMonth)
    setViewYear(newYear)
  }

  function goToToday() {
    const today = new Date()
    const j = toJalaali(today)
    setViewYear(j.jy)
    setViewMonth(j.jm)
    if (j.jy === viewYear && j.jm === viewMonth) {
      const m = String(today.getMonth() + 1).padStart(2, '0')
      const d = String(today.getDate()).padStart(2, '0')
      onChange(`${today.getFullYear()}-${m}-${d}`)
      setOpen(false)
    }
  }

  // فرمت نمایشی روی دکمه
  const displayValue = selectedParts
    ? `${faNum(selectedParts.jy)}/${faNum(String(selectedParts.jm).padStart(2, '0'))}/${faNum(String(selectedParts.jd).padStart(2, '0'))}`
    : null

  const todayJ = toJalaali(new Date())
  const isToday = (day: number) => todayJ.jy === viewYear && todayJ.jm === viewMonth && todayJ.jd === day

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between gap-2 bg-neutral-950 border rounded-md px-3 py-2 text-sm text-right transition-all duration-150 focus:outline-none ${open ? 'border-emerald-600 ring-2 ring-emerald-600/20' : 'border-neutral-800 hover:border-neutral-700'
          }`}
      >
        <span className={displayValue ? 'text-neutral-100' : 'text-neutral-500'}>
          {displayValue || placeholder}
        </span>
        <CalendarIcon size={14} className="text-neutral-500 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-64 bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl shadow-black/50 p-3 animate-[slideDown_140ms_cubic-bezier(0.16,1,0.3,1)]">
          {/* هدر تقویم */}
          <div className="flex items-center justify-between mb-3">
            <button type="button" onClick={() => changeMonth(-1)} className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-neutral-100 transition-colors">
              <ChevronRight size={16} />
            </button>
            <span className="text-sm font-medium text-neutral-200">
              {MONTHS[viewMonth - 1]} {faNum(viewYear)}
            </span>
            <button type="button" onClick={() => changeMonth(1)} className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-neutral-100 transition-colors">
              <ChevronLeft size={16} />
            </button>
          </div>

          {/* روزهای هفته */}
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-[10px] text-neutral-500">
            {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
          </div>

          {/* روزهای ماه */}
          <div className="grid grid-cols-7 gap-1">
            {allDays.map((day, idx) => {
              if (day === null) return <div key={`blank-${idx}`} />

              const isSelected = selectedParts?.jy === viewYear && selectedParts?.jm === viewMonth && selectedParts?.jd === day

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-7 flex items-center justify-center rounded-md text-xs transition-colors ${isSelected
                      ? 'bg-emerald-600 text-white shadow-sm font-bold'
                      : isToday(day)
                        ? 'bg-neutral-800 text-emerald-400 font-bold border border-emerald-500/30'
                        : 'text-neutral-300 hover:bg-neutral-800'
                    }`}
                >
                  {faNum(day)}
                </button>
              )
            })}
          </div>

          {/* فوتر تقویم */}
          <div className="mt-3 pt-2 border-t border-neutral-800 flex justify-end">
            <button
              type="button"
              onClick={goToToday}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              برو به امروز
            </button>
          </div>
        </div>
      )}
    </div>
  )
}