import { formatStatusLabel } from '../lib/formatters'

function getBadgeStyle(status) {
  switch (status) {
    case 'complete':
    case 'submitted':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    case 'in_progress':
    case 'draft':
      return 'bg-amber-50 text-amber-700 border border-amber-200'
    case 'pending':
      return 'bg-slate-100 text-slate-600 border border-slate-200'
    case 'admin':
      return 'bg-teal-50 text-teal-800 border border-teal-200'
    case 'adviser':
      return 'bg-sky-50 text-sky-700 border border-sky-200'
    default:
      return 'bg-slate-100 text-slate-600 border border-slate-200'
  }
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium leading-4 ${getBadgeStyle(
        status
      )}`}
    >
      {formatStatusLabel(status)}
    </span>
  )
}
