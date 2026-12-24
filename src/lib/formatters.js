export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatStatusLabel(status) {
  if (!status) return 'Unknown'
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function statusBadgeClasses(status) {
  switch (status) {
    case 'complete':
    case 'submitted':
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
    case 'in_progress':
    case 'draft':
      return 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
    case 'pending':
      return 'bg-slate-100 text-slate-700 ring-1 ring-slate-500/20'
    case 'admin':
      return 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20'
    case 'adviser':
      return 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20'
    default:
      return 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/20'
  }
}

export function shortId(id) {
  if (!id) return '—'
  return String(id).slice(0, 8)
}
