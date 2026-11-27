import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function Modal({ open, onClose, title, children, footer, size = 'md' }: ModalProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = original }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement as HTMLElement
    const el = containerRef.current
    if (!el) return
    const first = el.querySelector<HTMLElement>(FOCUSABLE)
    first?.focus()
    return () => { previousFocusRef.current?.focus() }
  }, [open])

  useEffect(() => {
    if (!open) return
    const el = containerRef.current
    if (!el) return
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const list = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter((x) => x.offsetParent !== null)
      if (list.length === 0) return
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-[fadeIn_150ms_ease-out]"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        ref={containerRef}
        className={`bg-neutral-900 border border-neutral-800 rounded-lg w-full ${sizeClasses[size]} shadow-2xl shadow-black/60 animate-[scaleIn_200ms_cubic-bezier(0.16,1,0.3,1)]`}
      >
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800">
            <h2 className="text-sm font-semibold text-neutral-100">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-neutral-500 hover:text-neutral-200 transition-colors duration-150 p-1 rounded hover:bg-neutral-800"
              aria-label="بستن"
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
        {footer && (
          <div className="px-5 py-3 border-t border-neutral-800 flex justify-end gap-2 bg-neutral-900/40 rounded-b-lg">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}