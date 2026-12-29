import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { reminderText, whatsappLink } from '../lib/reminder.js'

export default function RemindSheet({ open, booking, onClose }) {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open && booking) {
      setText(reminderText(booking))
      setCopied(false)
    }
  }, [open, booking])

  useEffect(() => {
    if (!open) return undefined
    const held = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = held
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const box = document.getElementById('remind-text')
      if (box) {
        box.select()
        document.execCommand('copy')
      }
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <h3 className="sheet-title">Nudge about the balance</h3>
        <p className="sheet-body" style={{ marginBottom: 12 }}>
          Change the wording if you like, then copy it or open WhatsApp.
        </p>
        <textarea
          id="remind-text"
          className="input"
          style={{ minHeight: 120 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn-block" onClick={copy}>
            <Icon name={copied ? 'check' : 'notes'} size={18} />
            {copied ? 'Copied' : 'Copy'}
          </button>
          <a
            className="btn btn-block btn-primary"
            href={whatsappLink(text)}
            target="_blank"
            rel="noreferrer"
          >
            Open WhatsApp
          </a>
        </div>
        <button type="button" className="btn btn-block" style={{ marginTop: 10 }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
