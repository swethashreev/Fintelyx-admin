import { Plus, Trash2 } from 'lucide-react'
import { formatCurrencyINR, sumTableColumn } from '../../data/client/questionnaireSchema'
import Button from './Button'

const cellBaseClass =
  'w-full rounded-lg border bg-white px-2.5 py-2 text-xs text-navy placeholder:text-slate-muted/65 transition-colors focus:outline-none focus:ring-2'

function getCellBorder(hasError) {
  return hasError
    ? 'border-crimson-deep/70 focus:border-crimson-deep focus:ring-crimson-deep/15'
    : 'border-warm-border-strong/80 hover:border-navy/35 focus:border-gold focus:ring-gold/20'
}

export default function ExcelMatrixTable({
  table,
  rows = [],
  errors = {},
  disabled = false,
  onCellChange,
  onAddRow,
  onRemoveRow,
}) {
  const safeRows = Array.isArray(rows) ? rows : []
  const canAddRow = table.allowAddRow !== false

  const renderCellInput = (row, col, hasError) => {
    const value = row[col.key] ?? ''
    const effectiveType = col.type === 'dynamic' ? row.cellType || 'text' : col.type
    const effectiveOptions = col.type === 'dynamic' ? row.cellOptions || [] : col.options || []
    const effectivePlaceholder =
      col.type === 'dynamic' ? row.cellPlaceholder || col.placeholder || '' : col.placeholder || ''

    // Fixed category label column stays locked; custom added rows are editable
    if (col.type === 'label') {
      if (row.isFixed) {
        return (
          <span className="block py-1 text-xs font-medium leading-snug text-navy">
            {value}
          </span>
        )
      }
      return (
        <input
          type="text"
          value={value}
          disabled={disabled}
          aria-label={col.label}
          placeholder={effectivePlaceholder || 'Custom category'}
          onChange={(e) => onCellChange(row.id, col.key, e.target.value)}
          className={`${cellBaseClass} ${getCellBorder(hasError)} font-medium`}
        />
      )
    }

    if (effectiveType === 'select') {
      return (
        <select
          value={value}
          disabled={disabled}
          aria-label={`${col.label} for row`}
          onChange={(e) => onCellChange(row.id, col.key, e.target.value)}
          className={`${cellBaseClass} ${getCellBorder(hasError)} pr-7`}
        >
          <option value="">Select…</option>
          {effectiveOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }

    if (effectiveType === 'currency') {
      return (
        <div className="relative">
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-xs text-slate-muted"
            aria-hidden="true"
          >
            ₹
          </span>
          <input
            type="number"
            min="0"
            step="any"
            value={value}
            disabled={disabled}
            aria-label={col.label}
            placeholder={effectivePlaceholder || '0'}
            onChange={(e) => onCellChange(row.id, col.key, e.target.value)}
            className={`${cellBaseClass} ${getCellBorder(hasError)} pl-5.5 text-right tabular-nums`}
          />
        </div>
      )
    }

    if (effectiveType === 'percentage') {
      return (
        <div className="relative">
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={value}
            disabled={disabled}
            aria-label={col.label}
            placeholder={effectivePlaceholder || '0'}
            onChange={(e) => onCellChange(row.id, col.key, e.target.value)}
            className={`${cellBaseClass} ${getCellBorder(hasError)} pr-6 text-right tabular-nums`}
          />
          <span
            className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-xs text-slate-muted"
            aria-hidden="true"
          >
            %
          </span>
        </div>
      )
    }

    return (
      <input
        type={effectiveType || 'text'}
        step={effectiveType === 'number' ? 'any' : undefined}
        value={value}
        disabled={disabled}
        aria-label={col.label}
        placeholder={effectivePlaceholder}
        onChange={(e) => onCellChange(row.id, col.key, e.target.value)}
        className={`${cellBaseClass} ${getCellBorder(hasError)} ${
          effectiveType === 'number' ? 'text-right tabular-nums' : ''
        }`}
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-2xl border border-warm-border bg-white shadow-xs">
        <table className="min-w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-warm-border bg-ivory">
              {table.columns.map((col, idx) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-3 py-3 align-bottom text-[11px] font-semibold uppercase tracking-wider text-navy ${
                    col.minWidth || 'min-w-[130px]'
                  } ${
                    idx === 0
                      ? 'md:sticky md:left-0 md:z-10 md:bg-ivory md:border-r md:border-warm-border/70'
                      : ''
                  }`}
                >
                  <span className="block leading-tight">{col.label}</span>
                  {col.helper && (
                    <span className="mt-0.5 block text-[10px] font-normal normal-case tracking-normal text-gold-dark">
                      {col.helper}
                    </span>
                  )}
                </th>
              ))}
              {canAddRow && !disabled && (
                <th
                  scope="col"
                  className="w-10 px-2 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-muted"
                  aria-label="Row action"
                />
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-warm-border/70">
            {safeRows.map((row, rowIndex) => {
              const isCustom = row.isFixed === false
              return (
                <tr
                  key={row.id}
                  className={`transition-colors hover:bg-ivory/35 ${
                    isCustom ? 'bg-gold-soft/15' : rowIndex % 2 === 1 ? 'bg-ivory/20' : 'bg-white'
                  }`}
                >
                  {table.columns.map((col, colIndex) => {
                    const errorKey = `${row.id}.${col.key}`
                    const cellError = errors[errorKey]
                    return (
                      <td
                        key={col.key}
                        className={`px-3 py-2.5 align-top ${
                          colIndex === 0
                            ? `md:sticky md:left-0 md:z-10 md:border-r md:border-warm-border/70 ${
                                isCustom
                                  ? 'md:bg-[#fcf9f2]'
                                  : rowIndex % 2 === 1
                                  ? 'md:bg-[#fcfbf8]'
                                  : 'md:bg-white'
                              }`
                            : ''
                        }`}
                      >
                        {renderCellInput(row, col, Boolean(cellError))}
                        {cellError && (
                          <p className="mt-1 text-[10px] leading-tight text-crimson-deep">
                            {cellError}
                          </p>
                        )}
                      </td>
                    )
                  })}

                  {canAddRow && !disabled && (
                    <td className="px-2 py-2.5 align-middle text-center">
                      {isCustom ? (
                        <button
                          type="button"
                          onClick={() => onRemoveRow(row.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-crimson-deep/80 transition-colors hover:bg-crimson-soft hover:text-crimson-deep cursor-pointer"
                          title="Remove custom row"
                          aria-label="Remove custom row"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="inline-block w-7" aria-hidden="true" />
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>

          {table.totalRow && (
            <tfoot>
              <tr className="border-t-2 border-navy/20 bg-navy text-white">
                {table.columns.map((col, idx) => {
                  const isSumCol = table.totalRow.sumColumns.includes(col.key)
                  const totalValue = isSumCol ? sumTableColumn(safeRows, col.key) : null
                  return (
                    <td
                      key={col.key}
                      className={`px-3 py-3 text-xs font-semibold ${
                        idx === 0
                          ? 'uppercase tracking-wider text-gold-light md:sticky md:left-0 md:z-10 md:bg-navy md:border-r md:border-white/10'
                          : isSumCol
                          ? 'text-right tabular-nums text-white'
                          : 'text-white/40'
                      }`}
                    >
                      {idx === 0
                        ? table.totalRow.label
                        : isSumCol
                        ? formatCurrencyINR(totalValue)
                        : ''}
                    </td>
                  )
                })}
                {canAddRow && !disabled && <td className="px-2 py-3" />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-slate-muted">
          Scroll horizontally on smaller screens to view all {table.columns.length} columns.
          {table.mode === 'fixed'
            ? ' Predefined Excel rows are locked to preserve template structure.'
            : ' Default template rows are preserved; added rows can be removed.'}
        </p>

        {canAddRow && !disabled && (
          <Button variant="secondary" size="sm" onClick={onAddRow} className="self-start sm:self-auto">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {table.addLabel || 'Add Row'}
          </Button>
        )}
      </div>
    </div>
  )
}
