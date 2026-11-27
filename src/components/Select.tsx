import { useEffect, useRef, useState, useMemo } from 'react'
import { ChevronDown, Check, Search } from 'lucide-react'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

interface SelectProps<T extends string = string> {
  value: T
  onChange: (value: T) => void
  options: SelectOption<T>[]
  placeholder?: string
  disabled?: boolean
}

export default function Select<T extends string = string>({
  value, onChange, options, placeholder, disabled,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState<number>(-1)

  // استیت‌های جدید برای جستجو و لود تدریجی
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(10)

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const selected = options.find((o) => o.value === value)

  // ۱. فیلتر کردن بر اساس جستجو
  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options
    const q = search.toLowerCase()
    return options.filter(o => o.label.toLowerCase().includes(q))
  }, [options, search])

  // ۲. برش دادن لیست برای نمایش تدریجی (Infinite Scroll)
  const visibleOptions = useMemo(() => {
    return filteredOptions.slice(0, visibleCount)
  }, [filteredOptions, visibleCount])

  // بستن با کلیک بیرون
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

  // فوکوس خودکار روی اینپوت جستجو هنگام باز شدن
  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
    } else {
      // ریست کردن جستجو و تعداد نمایش هنگام بسته شدن
      setSearch('')
      setVisibleCount(10)
      setHighlighted(-1)
    }
  }, [open])

  // مدیریت اسکرول برای لود کردن آیتم‌های بیشتر
  function handleScroll(e: React.UIEvent<HTMLUListElement>) {
    const target = e.currentTarget
    // اگر تا ۲۰ پیکسل آخر لیست اسکرول شد
    if (target.scrollHeight - target.scrollTop - target.clientHeight < 20) {
      if (visibleCount < filteredOptions.length) {
        setVisibleCount(prev => prev + 10)
      }
    }
  }

  // باز کردن لیست
  function openWithHighlight() {
    if (disabled) return
    const idx = options.findIndex((o) => o.value === value)
    setHighlighted(idx >= 0 ? idx : 0)
    setOpen(true)
  }

  // مدیریت کیبورد روی اینپوت جستجو
  function onSearchKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlighted((h) => Math.min(h + 1, visibleOptions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlighted((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const opt = visibleOptions[highlighted]
      if (opt) {
        onChange(opt.value)
        setOpen(false)
        triggerRef.current?.focus()
      }
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  // مدیریت کیبورد روی خود لیست (در صورت کلیک روی آن)
  function onListKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlighted((h) => Math.min(h + 1, visibleOptions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlighted((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const opt = visibleOptions[highlighted]
      if (opt) {
        onChange(opt.value)
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {/* دکمه اصلی */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openWithHighlight())}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 bg-neutral-950 border rounded-md px-3 py-2 text-sm text-right transition-all duration-150 focus:outline-none ${open
            ? 'border-emerald-600 ring-2 ring-emerald-600/20'
            : 'border-neutral-800 hover:border-neutral-700 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span className={`truncate ${selected ? 'text-neutral-100' : 'text-neutral-500'}`}>
          {selected?.label ?? placeholder ?? 'انتخاب کنید'}
        </span>
        <ChevronDown
          size={14}
          className={`text-neutral-500 transition-transform duration-200 shrink-0 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* منوی دراپ‌داون */}
      {open && (
        <div className="absolute z-50 mt-1 right-0 left-0 bg-neutral-900 border border-neutral-800 rounded-md shadow-xl shadow-black/50 overflow-hidden flex flex-col animate-[slideDown_140ms_cubic-bezier(0.16,1,0.3,1)]">

          {/* کادر جستجو */}
          <div className="relative border-b border-neutral-800 bg-neutral-900 p-2">
            <Search size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setVisibleCount(10) // با هر جستجو، لیست دوباره از ۱۰ شروع شود
                setHighlighted(0)
              }}
              onKeyDown={onSearchKeyDown}
              placeholder="جستجو..."
              className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-1.5 pr-8 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-emerald-600 transition-colors"
            />
          </div>

          {/* لیست آیتم‌ها */}
          <ul
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            onKeyDown={onListKeyDown}
            onScroll={handleScroll}
            className="max-h-56 overflow-auto py-1 focus:outline-none"
          >
            {visibleOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-neutral-500">
                موردی یافت نشد
              </li>
            ) : (
              visibleOptions.map((opt, i) => {
                const isSelected = opt.value === value
                const isHighlighted = i === highlighted
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlighted(i)}
                    onClick={() => {
                      onChange(opt.value)
                      setOpen(false)
                      triggerRef.current?.focus()
                    }}
                    className={`px-3 py-2 text-sm cursor-pointer flex items-center justify-between gap-2 transition-colors duration-100 ${isHighlighted ? 'bg-neutral-800 text-neutral-100' : 'text-neutral-300'
                      }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check size={14} className="text-emerald-400 shrink-0" />}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}