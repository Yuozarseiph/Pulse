import type { ReactNode } from 'react'

type Variant = 'emerald' | 'red' | 'orange' | 'sky' | 'neutral'

const styles: Record<Variant, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  red: 'bg-red-500/10     text-red-400     border-red-500/30',
  orange: 'bg-orange-500/10  text-orange-400  border-orange-500/30',
  sky: 'bg-sky-500/10     text-sky-400     border-sky-500/30',
  neutral: 'bg-neutral-800    text-neutral-400 border-neutral-700',
}

export default function Badge({
  children,
  variant = 'neutral',
}: {
  children: ReactNode
  variant?: Variant
}) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs border whitespace-nowrap ${styles[variant]}`}
    >
      {children}
    </span>
  )
}