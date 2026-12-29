import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { useBookings } from '../store.jsx'
import { supabase, syncReady } from '../lib/supabase.js'
import { syncNow } from '../lib/sync.js'

export default function SyncPanel() {
  const store = useBookings()
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(!syncReady)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)

  useEffect(() => {
    if (!syncReady) return undefined
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null)
      setReady(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next || null)
    })
    return () => listener?.subscription?.unsubscribe()
  }, [])

  if (!syncReady) {
    return (
      <div className="card">
        <div className="card-title">Sync</div>
        <p className="hint" style={{ margin: 0 }}>
          Sync is switched off on this device. To turn it on, add VITE_SUPABASE_URL and
          VITE_SUPABASE_ANON_KEY to a file called .env.local and start the app again.
        </p>
      </div>
    )
  }

  async function signIn() {
    setBusy(true)
    setNote(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setNote({ bad: true, text: error.message })
  }

  async function signUp() {
    setBusy(true)
    setNote(null)
    const { error } = await supabase.auth.signUp({ email: email.trim(), password })
    setBusy(false)
    if (error) setNote({ bad: true, text: error.message })
    else setNote({ bad: false, text: 'Account made. If it asks you to, check your email once.' })
  }

  async function signOut() {
    await supabase.auth.signOut()
    setNote({ bad: false, text: 'Signed out. Your bookings stay on this device.' })
  }

  async function syncClicked() {
    setBusy(true)
    setNote(null)
    store.setSyncState((prev) => ({ ...prev, status: 'syncing', error: null }))
    try {
      const result = await syncNow(store)
      store.setSyncState({ status: 'idle', lastSyncedAt: new Date().toISOString(), error: null })
      setNote({ bad: false, text: `Synced. Sent ${result.pushed}, received ${result.pulled}.` })
    } catch (error) {
      store.setSyncState((prev) => ({ ...prev, status: 'idle', error: error?.message || 'Failed' }))
      setNote({ bad: true, text: error?.message || 'Could not sync' })
    }
    setBusy(false)
  }

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-title">Sync</div>
        {session && (
          <span className={'pill' + (store.syncState.error ? ' bad' : ' good')}>
            {store.syncState.status === 'syncing' ? 'Syncing' : store.syncState.error ? 'Problem' : 'On'}
          </span>
        )}
      </div>

      {!ready ? (
        <p className="hint" style={{ margin: 0 }}>
          Checking.
        </p>
      ) : session ? (
        <>
          <div className="kv">
            <span className="k">Signed in as</span>
            <span className="v">{session.user.email}</span>
          </div>
          <div className="kv">
            <span className="k">Last synced</span>
            <span className={'v' + (store.syncState.lastSyncedAt ? '' : ' muted')}>
              {store.syncState.lastSyncedAt
                ? new Date(store.syncState.lastSyncedAt).toLocaleString()
                : 'Not yet'}
            </span>
          </div>
          {store.syncState.error && (
            <p className="hint" style={{ color: 'var(--danger)' }}>
              {store.syncState.error}
            </p>
          )}
          <div className="btn-row">
            <button className="btn btn-block btn-primary" onClick={syncClicked} disabled={busy}>
              <Icon name="download" size={18} />
              Sync now
            </button>
            <button className="btn btn-block" onClick={signOut} disabled={busy}>
              Sign out
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="hint" style={{ margin: '0 0 14px' }}>
            Sign in with the same account on your phone and your laptop and they will share the
            same bookings. Leave this alone and the app works on this device only, as before.
          </p>
          <div className="field">
            <label htmlFor="sync-email">Email</label>
            <input
              id="sync-email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="sync-password">Password</label>
            <input
              id="sync-password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least six letters"
            />
          </div>
          <div className="btn-row">
            <button className="btn btn-block" onClick={signUp} disabled={busy || !email || !password}>
              Make account
            </button>
            <button
              className="btn btn-block btn-primary"
              onClick={signIn}
              disabled={busy || !email || !password}
            >
              Sign in
            </button>
          </div>
        </>
      )}

      {note && (
        <div className={'flash' + (note.bad ? ' bad' : '')} style={{ marginTop: 14 }}>
          {note.text}
        </div>
      )}
    </div>
  )
}
