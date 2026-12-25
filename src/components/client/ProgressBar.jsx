export default function ProgressBar({
  value = 0,
  height = 'h-2',
  tone = 'gold',
  className = '',
  label = 'Completion progress',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const fillColor = tone === 'navy' ? 'bg-navy' : tone === 'emerald' ? 'bg-emerald-deep' : 'bg-gold'

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-ivory-dark ${height} ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ease-out ${fillColor}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
