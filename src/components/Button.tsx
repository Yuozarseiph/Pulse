import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ghost-sky' | 'ghost-red'
type Size = 'xs' | 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  loading?: boolean
}

const BASE =
  'inline-flex items-center justify-center font-medium rounded-md select-none ' +
  'transition-all duration-150 ease-out will-change-transform ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 ' +
  'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:active:translate-y-0'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-emerald-600 text-white shadow-md shadow-emerald-500/25 ' +
    'hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/40 ' +
    'active:bg-emerald-700 active:shadow-sm active:scale-[0.97] ' +
    'focus-visible:ring-emerald-500/60',
  secondary:
    'bg-neutral-800 text-neutral-100 border border-neutral-700 shadow-sm shadow-black/20 ' +
    'hover:bg-neutral-700 hover:border-neutral-600 hover:shadow-md ' +
    'active:bg-neutral-700 active:scale-[0.97] active:shadow-sm ' +
    'focus-visible:ring-neutral-500/60',
  danger:
    'bg-red-600 text-white shadow-md shadow-red-500/25 ' +
    'hover:bg-red-500 hover:shadow-lg hover:shadow-red-500/40 ' +
    'active:bg-red-700 active:shadow-sm active:scale-[0.97] ' +
    'focus-visible:ring-red-500/60',
  ghost:
    'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 ' +
    'active:bg-neutral-700 active:scale-[0.95] ' +
    'focus-visible:ring-neutral-500/60',
  'ghost-sky':
    'text-sky-400 hover:text-sky-300 hover:bg-sky-500/10 ' +
    'active:bg-sky-500/20 active:scale-[0.95] ' +
    'focus-visible:ring-sky-500/60',
  'ghost-red':
    'text-red-400 hover:text-red-300 hover:bg-red-500/10 ' +
    'active:bg-red-500/20 active:scale-[0.95] ' +
    'focus-visible:ring-red-500/60',
}

const SIZES: Record<Size, string> = {
  xs: 'px-2 py-1 text-[11px] gap-1',
  sm: 'px-2.5 py-1.5 text-xs gap-1.5',
  md: 'px-3.5 py-2 text-sm gap-2',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'sm', icon, loading, className = '', children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <svg width="12" height="12" viewBox="0 0 12 12" className="animate-spin shrink-0">
          <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" opacity="0.25" fill="none" />
          <path d="M10 6a4 4 0 0 0-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      ) : icon}
      {children}
    </button>
  )
})

export default Button