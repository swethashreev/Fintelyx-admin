export default function BrandLogo({ variant = 'dark', showSubtext = true, compact = false }) {
  const isLightText = variant === 'light'

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`flex items-center justify-center rounded-xl border ${
          compact ? 'h-9 w-9' : 'h-10 w-10'
        } ${
          isLightText
            ? 'border-accent/50 bg-brand-dark text-accent-light'
            : 'border-accent/40 bg-brand text-accent-light'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={compact ? 'h-5 w-5' : 'h-5.5 w-5.5'} fill="none">
          <path
            d="M5 18.5V6.5C5 5.67 5.67 5 6.5 5H18"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M9 18.5V11.5C9 10.67 9.67 10 10.5 10H16"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.9"
          />
          <circle cx="17.5" cy="17.5" r="1.75" fill="currentColor" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-sans font-semibold tracking-tight ${
            compact ? 'text-lg' : 'text-xl'
          } ${isLightText ? 'text-white' : 'text-brand'}`}
        >
          Fintelyx
        </span>
        {showSubtext && (
          <span
            className={`mt-1 text-[10px] font-medium uppercase tracking-[0.2em] ${
              isLightText ? 'text-accent-light/90' : 'text-brand'
            }`}
          >
            Client Portal
          </span>
        )}
      </div>
    </div>
  )
}
