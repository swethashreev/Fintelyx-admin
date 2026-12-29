import { useEffect, useRef } from 'react'
import { AlertCircle, X } from 'lucide-react'

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  description,
  recordLabel,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null)

  useEffect(() => {
    if (!open) return
    cancelBtnRef.current?.focus()

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        e.preventDefault()
        onCancel?.()
      } else if (e.key === 'Enter' && !loading && document.activeElement !== cancelBtnRef.current) {
        e.preventDefault()
        onConfirm?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, loading, onCancel, onConfirm])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => !loading && onCancel?.()}
    >
      <div
        className="w-full max-w-md rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="confirm-dialog-title" className="text-sm font-semibold text-body">
              {title}
            </h2>
            {recordLabel && (
              <p className="mt-1 text-xs font-medium text-brand break-words">{recordLabel}</p>
            )}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded p-1 text-muted hover:bg-surface-alt hover:text-body disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {description && <p className="mt-2.5 text-xs leading-relaxed text-muted">{description}</p>}

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2 border-t border-border pt-3.5">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-md border border-border px-3.5 py-1.5 text-xs font-medium text-body hover:bg-surface-alt disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="rounded-md bg-danger px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
