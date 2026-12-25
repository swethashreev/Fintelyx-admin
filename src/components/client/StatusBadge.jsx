import { CheckCircle2, Clock3, CircleDashed, FileCheck } from 'lucide-react'

const STATUS_MAP = {
  completed: {
    label: 'Complete',
    className: 'bg-emerald-soft text-emerald-deep border-emerald-deep/20',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-amber-soft text-amber-deep border-amber-deep/20',
    Icon: Clock3,
  },
  pending: {
    label: 'Pending',
    className: 'bg-ivory text-slate-muted border-warm-border',
    Icon: CircleDashed,
  },
  submitted: {
    label: 'Submitted',
    className: 'bg-gold-soft text-gold-dark border-gold/30',
    Icon: FileCheck,
  },
}

export default function StatusBadge({ status = 'pending', className = '' }) {
  const config = STATUS_MAP[status] || STATUS_MAP.pending
  const { Icon } = config

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${config.className} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {config.label}
    </span>
  )
}
