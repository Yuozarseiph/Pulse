import type { ReactNode } from 'react'

export default function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`bg-neutral-900 border border-neutral-800 rounded ${className}`}>
      {children}
    </div>
  )
}