import { useState } from 'react'
import { useBookings } from '../store.jsx'
import { supabase } from '../lib/supabase.js'
import { authMessage } from '../lib/authText.js'

export default function SignIn() {
  const { prefs, setPref } = useBookings()
  const [mode, setMode] = useState('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState(prefs.lastEmail || '')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)

  const making = mode === 'up'

  function flip() {
    setMode(making ? 'in' : 'up')
    setNote(null)
  }

  async function submit(event) {
    event.preventDefault()
    const clean = email.trim()
    if (!clean || !password || busy) return
    if (making && password.length < 6) {
      setNote({ bad: true, text: 'Pick a password with at least six letters.' })
      return
    }
    setBusy(true)
    setNote(null)
    const { data, error } = making
      ? await supabase.auth.signUp({
          email: clean,
          password,
          options: { data: { name: name.trim() } },
        })
      : await supabase.auth.signInWithPassword({ email: clean, password })
    setBusy(false)
    if (error) {
      setNote({ bad: true, text: authMessage(error) })
      return
    }
    setPref('lastEmail', clean)
    if (making && !data?.session) {
      setMode('in')
      setPassword('')
      setNote({ bad: false, text: 'Account made. Confirm it from your email, then sign in here.' })
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth" onSubmit={submit}>
        <div className="auth-head">
          <h1 className="auth-mark">ShootLog</h1>
          <p className="auth-sub">
            {making
              ? 'Make an account, then sign in with the same one on your phone and they will share the same bookings.'
              : 'Sign in to get your bookings on this device.'}
          </p>
        </div>

        {making && (
          <div className="field">
            <label htmlFor="auth-name">Your name</label>
            <input
              id="auth-name"
              className="input"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="John Doe"
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="john@example.com"
          />
        </div>

        <div className="field">
          <label htmlFor="auth-password">Password</label>
          <div className="input-wrap">
            <input
              id="auth-password"
              className="input has-reveal"
              type={show ? 'text' : 'password'}
              autoComplete={making ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={making ? 'At least six letters' : ''}
            />
            <button
              type="button"
              className="input-reveal"
              onClick={() => setShow(!show)}
              aria-label={show ? 'Hide the password' : 'Show the password'}
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={busy || !email.trim() || !password}
        >
          {busy ? (making ? 'Making it' : 'Signing in') : making ? 'Make account' : 'Sign in'}
        </button>

        {note && (
          <div className={'flash' + (note.bad ? ' bad' : '')} style={{ marginTop: 16 }}>
            {note.text}
          </div>
        )}

        <button type="button" className="auth-switch" onClick={flip}>
          {making ? 'I already have an account' : 'First time here? Make an account'}
        </button>
      </form>
    </div>
  )
}
