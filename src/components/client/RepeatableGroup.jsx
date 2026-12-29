import { Plus, Trash2 } from 'lucide-react'
import Button from './Button'

export default function RepeatableGroup({ group, items = [], onChange, disabled = false }) {
  const safeItems = Array.isArray(items) ? items : []

  const handleAdd = () => {
    const newRow = {
      id: `${group.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    }
    group.fields.forEach((f) => {
      newRow[f.name] = ''
    })
    onChange([...safeItems, newRow])
  }

  const handleRemove = (id) => {
    onChange(safeItems.filter((item) => item.id !== id))
  }

  const handleItemFieldChange = (id, fieldName, value) => {
    onChange(
      safeItems.map((item) =>
        item.id === id ? { ...item, [fieldName]: value } : item
      )
    )
  }

  return (
    <div className="mt-8 rounded-2xl border border-border bg-workspace/60 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-brand">{group.title}</h3>
          <p className="mt-0.5 text-xs text-muted">{group.description}</p>
        </div>
        {!disabled && (
          <Button variant="secondary" size="sm" onClick={handleAdd}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {group.addLabel}
          </Button>
        )}
      </div>

      {safeItems.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border-strong bg-white/70 px-4 py-6 text-center text-xs text-muted">
          {group.emptyText}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {safeItems.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-border bg-surface p-4 shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between border-b border-border/70 pb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                  {group.itemLabel} {idx + 1}
                </span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-danger/90 transition-colors hover:bg-danger-soft cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {group.fields.map((field) => {
                  const rowInputId = `${item.id}-${field.name}`
                  return (
                    <div key={field.name}>
                      <label
                        htmlFor={rowInputId}
                        className="mb-1 block text-xs font-medium text-body"
                      >
                        {field.label}
                      </label>
                      {field.type === 'select' ? (
                        <select
                          id={rowInputId}
                          value={item[field.name] ?? ''}
                          disabled={disabled}
                          onChange={(e) =>
                            handleItemFieldChange(item.id, field.name, e.target.value)
                          }
                          className="w-full rounded-lg border border-border-strong bg-surface px-2.5 py-2 text-xs text-brand focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        >
                          <option value="">Select…</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : field.type === 'currency' ? (
                        <div className="relative">
                          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-xs text-muted">
                            ₹
                          </span>
                          <input
                            id={rowInputId}
                            type="number"
                            min="0"
                            step="any"
                            value={item[field.name] ?? ''}
                            disabled={disabled}
                            placeholder={field.placeholder || '0'}
                            onChange={(e) =>
                              handleItemFieldChange(item.id, field.name, e.target.value)
                            }
                            className="w-full rounded-lg border border-border-strong bg-surface py-2 pr-2.5 pl-6 text-xs text-brand tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                          />
                        </div>
                      ) : (
                        <input
                          id={rowInputId}
                          type={field.type || 'text'}
                          value={item[field.name] ?? ''}
                          disabled={disabled}
                          placeholder={field.placeholder || ''}
                          onChange={(e) =>
                            handleItemFieldChange(item.id, field.name, e.target.value)
                          }
                          className={`w-full rounded-lg border border-border-strong bg-surface px-2.5 py-2 text-xs text-brand focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 ${
                            field.type === 'number' ? 'tabular-nums' : ''
                          }`}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
