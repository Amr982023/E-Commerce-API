import { orderStatusLabels, orderStatusTone, type StatusTone } from '../../lib/orders'

const tones: Record<StatusTone, string> = {
  neutral: 'border-line-strong bg-transparent text-muted',
  progress: 'border-[#c9d3c6] bg-[#eef1ea] text-sage',
  good: 'border-[#c3d6c6] bg-[#e9f1e9] text-ok',
  warn: 'border-[#e0d2ac] bg-[#f6efdc] text-warn',
  bad: 'border-[#e3c3bd] bg-[#f7e9e6] text-danger',
}

export function StatusPill({ statusId, label }: { statusId: number; label?: string }) {
  const tone = orderStatusTone[statusId] ?? 'neutral'
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-[3px] text-[10px] font-medium uppercase tracking-[0.1em] ${tones[tone]}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {label ?? orderStatusLabels[statusId] ?? `Status ${statusId}`}
    </span>
  )
}

export function Pill({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center border border-line-strong px-2 py-[3px] text-[10px] font-medium uppercase tracking-[0.1em] text-muted ${className}`}
    >
      {children}
    </span>
  )
}
