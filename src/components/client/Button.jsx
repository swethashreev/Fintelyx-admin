const VARIANTS = {
  primary:
    'bg-brand text-white hover:bg-brand-dark active:bg-brand border border-brand shadow-xs',
  gold:
    'bg-accent text-white hover:bg-brand active:bg-brand border border-accent shadow-xs',
  secondary:
    'bg-surface text-brand hover:bg-workspace border border-border-strong shadow-xs',
  subtle:
    'bg-surface-alt text-brand hover:bg-border/70 border border-transparent',
  ghost:
    'bg-transparent text-body hover:bg-surface-alt hover:text-brand border border-transparent',
  danger:
    'bg-surface text-danger hover:bg-danger-soft border border-danger/25',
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
