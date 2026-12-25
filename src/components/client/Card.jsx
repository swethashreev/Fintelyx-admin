export default function Card({
  children,
  className = '',
  padding = 'p-6',
  hover = false,
}) {
  return (
    <div
      className={`bg-white border border-warm-border rounded-2xl shadow-card ${
        hover ? 'transition-shadow duration-200 hover:shadow-card-hover' : ''
      } ${padding} ${className}`}
    >
      {children}
    </div>
  )
}
