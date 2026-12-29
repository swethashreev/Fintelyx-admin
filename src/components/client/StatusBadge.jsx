import { CheckCircle2, Clock3, CircleDashed, FileCheck } from 'lucide-react'

const STATUS_MAP = {
  completed: {
    label: 'Complete',
    className: 'bg-success-soft text-success border-success/20',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-warning-soft text-warning border-warning/20',
    Icon: Clock3,
  },
  pending: {
    label: 'Pending',
    className: 'bg-workspace text-muted border-border',
    Icon: CircleDashed,
  },
  submitted: {
    label: 'Submitted',
    className: 'bg-brand-soft text-brand border-accent/30',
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
