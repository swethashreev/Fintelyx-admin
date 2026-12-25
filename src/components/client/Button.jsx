const VARIANTS = {
  primary:
    'bg-navy text-white hover:bg-navy-light active:bg-navy border border-navy shadow-xs',
  gold:
    'bg-gold text-white hover:bg-gold-dark active:bg-gold-dark border border-gold shadow-xs',
  secondary:
    'bg-white text-navy hover:bg-ivory border border-warm-border-strong shadow-xs',
  subtle:
    'bg-ivory-dark text-navy hover:bg-warm-border/70 border border-transparent',
  ghost:
    'bg-transparent text-slate-body hover:bg-ivory-dark hover:text-navy border border-transparent',
  danger:
    'bg-white text-crimson-deep hover:bg-crimson-soft border border-crimson-deep/25',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-lg',
  md: 'h-10.5 px-4.5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-sm gap-2.5 rounded-xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
