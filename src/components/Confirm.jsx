import { useEffect } from 'react'

export default function Confirm({
  open,
  title,
  body,
  confirmLabel = 'Yes',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined
    const held = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = held
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="sheet-back" onClick={onCancel}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-grip" />
        <h3 className="sheet-title">{title}</h3>
        {body && <div className="sheet-body">{body}</div>}
        <div className="btn-row" style={{ marginTop: 20 }}>
          <button type="button" className="btn btn-block" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={'btn btn-block ' + (danger ? 'btn-danger' : 'btn-primary')}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
