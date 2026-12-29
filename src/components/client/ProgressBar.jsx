export default function ProgressBar({
  value = 0,
  height = 'h-2',
  tone = 'gold',
  className = '',
  label = 'Completion progress',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const fillColor = tone === 'navy' ? 'bg-brand' : tone === 'emerald' ? 'bg-success' : 'bg-accent'

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-surface-alt ${height} ${className}`}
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
