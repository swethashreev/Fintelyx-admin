import { AlertCircle, Check } from 'lucide-react'

const baseInputClasses =
  'w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-brand placeholder:text-muted/70 transition-colors focus:outline-none focus:ring-2'

function getBorderClasses(error) {
  return error
    ? 'border-danger/60 focus:border-danger focus:ring-danger/15'
    : 'border-border-strong hover:border-brand/35 focus:border-accent focus:ring-accent/20'
}

export default function FormField({ field, value, error, onChange, disabled = false }) {
  const inputId = `field-${field.name}`
  const isFullWidth =
    field.fullWidth ||
    field.type === 'textarea' ||
    field.type === 'radio-cards' ||
    field.type === 'checkbox'

  if (field.type === 'checkbox') {
    const checked = Boolean(value)
    return (
      <div className={isFullWidth ? 'sm:col-span-2' : ''}>
        <label
          htmlFor={inputId}
          className={`flex items-start gap-3.5 rounded-xl border p-4 transition-colors cursor-pointer ${
            checked
              ? 'border-accent/60 bg-brand-soft/50'
              : error
              ? 'border-danger/50 bg-danger-soft/40'
              : 'border-border bg-workspace/40 hover:bg-workspace'
          }`}
        >
          <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
            <input
              id={inputId}
              name={field.name}
              type="checkbox"
              checked={checked}
              disabled={disabled}
              onChange={(e) => onChange(field.name, e.target.checked)}
              className="peer sr-only"
            />
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                checked
                  ? 'border-brand bg-brand text-white'
                  : 'border-border-strong bg-surface'
              }`}
            >
              {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
            </span>
          </span>
          <span className="text-sm leading-relaxed text-body">
            {field.label}
            {field.required && <span className="ml-1 font-semibold text-brand">*</span>}
          </span>
        </label>
        {error && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger" role="alert">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    )
  }

  if (field.type === 'radio-cards') {
    const colClass =
      field.options.length >= 5
        ? 'sm:grid-cols-3 lg:grid-cols-5'
        : field.options.length === 3
        ? 'sm:grid-cols-3'
        : 'sm:grid-cols-2 lg:grid-cols-4'

    return (
      <div className="sm:col-span-2">
        <fieldset disabled={disabled}>
          <legend className="mb-2.5 text-sm font-medium text-brand">
            {field.label}
            {field.required && <span className="ml-1 text-brand">*</span>}
          </legend>
          <div className={`grid grid-cols-1 gap-2.5 ${colClass}`}>
            {field.options.map((opt) => {
              const isSelected = value === opt.value
              return (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-brand-soft/50'
                      : 'border-border bg-surface hover:border-border-strong hover:bg-workspace/50'
                  }`}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={opt.value}
                    checked={isSelected}
                    onChange={(e) => onChange(field.name, e.target.value)}
                    className="h-4 w-4 shrink-0 accent-navy"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-brand leading-snug">
                      {opt.label}
                    </span>
                    {opt.hint && (
                      <span className="mt-0.5 block text-xs text-muted">{opt.hint}</span>
                    )}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
        {error && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger" role="alert">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className={isFullWidth ? 'sm:col-span-2' : ''}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-brand">
        {field.label}
        {field.required && <span className="ml-1 text-brand">*</span>}
      </label>

      {field.type === 'select' ? (
        <select
          id={inputId}
          name={field.name}
          value={value ?? ''}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={`${baseInputClasses} ${getBorderClasses(error)} pr-9`}
        >
          <option value="">Select an option…</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea
          id={inputId}
          name={field.name}
          rows={3}
          value={value ?? ''}
          disabled={disabled}
          placeholder={field.placeholder || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={`${baseInputClasses} ${getBorderClasses(error)} resize-y leading-relaxed`}
        />
      ) : field.type === 'currency' ? (
        <div className="relative">
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-medium text-muted"
            aria-hidden="true"
          >
            ₹
          </span>
          <input
            id={inputId}
            name={field.name}
            type="number"
            min={field.allowNegative ? undefined : '0'}
            step="any"
            value={value ?? ''}
            disabled={disabled}
            placeholder={field.placeholder || '0'}
            onChange={(e) => onChange(field.name, e.target.value)}
            className={`${baseInputClasses} ${getBorderClasses(error)} pl-8 tabular-nums`}
          />
        </div>
      ) : field.type === 'percentage' ? (
        <div className="relative">
          <input
            id={inputId}
            name={field.name}
            type="number"
            min="0"
            max="100"
            step="any"
            value={value ?? ''}
            disabled={disabled}
            placeholder={field.placeholder || '0'}
            onChange={(e) => onChange(field.name, e.target.value)}
            className={`${baseInputClasses} ${getBorderClasses(error)} pr-8 tabular-nums`}
          />
          <span
            className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-sm font-medium text-muted"
            aria-hidden="true"
          >
            %
          </span>
        </div>
      ) : (
        <input
          id={inputId}
          name={field.name}
          type={field.type || 'text'}
          min={field.min}
          max={field.max}
          value={value ?? ''}
          disabled={disabled}
          placeholder={field.placeholder || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={`${baseInputClasses} ${getBorderClasses(error)} ${
            field.type === 'number' ? 'tabular-nums' : ''
          }`}
        />
      )}

      {field.helper && !error && (
        <p className="mt-1.5 text-xs text-muted">{field.helper}</p>
      )}
      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}
