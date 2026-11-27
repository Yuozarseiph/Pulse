type Status = 'online' | 'offline' | 'warning' | 'error'

const config: Record<Status, {
  dot: string
  ring: string
  label: string
  text: string
  pulse: boolean
}> = {
  online: {
    dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]',
    ring: 'ring-emerald-500/30',
    label: 'آنلاین',
    text: 'text-emerald-400',
    pulse: true,
  },
  offline: {
    dot: 'bg-neutral-600',
    ring: 'ring-neutral-600/30',
    label: 'آفلاین',
    text: 'text-neutral-400',
    pulse: false,
  },
  warning: {
    dot: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]',
    ring: 'ring-orange-500/30',
    label: 'هشدار',
    text: 'text-orange-400',
    pulse: true,
  },
  error: {
    dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]',
    ring: 'ring-red-500/30',
    label: 'خطا',
    text: 'text-red-400',
    pulse: true,
  },
}

export default function StatusDot({ status }: { status: Status }) {
  const c = config[status]
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <span className={`relative inline-flex w-2 h-2 rounded-full ring-2 ${c.dot} ${c.ring}`}>
        {c.pulse && (
          <span
            className={`absolute inset-0 rounded-full ${c.dot.split(' ')[0]} animate-[softPulse_1.8s_ease-in-out_infinite]`}
          />
        )}
      </span>
      <span className={c.text}>{c.label}</span>
    </span>
  )
}