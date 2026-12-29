import { useState } from 'react'
import Icon from './Icon.jsx'
import Confirm from './Confirm.jsx'
import { useAccount } from './AuthGate.jsx'
import { useBookings } from '../store.jsx'
import { supabase, syncReady } from '../lib/supabase.js'
import { syncNow } from '../lib/sync.js'
import { authMessage } from '../lib/authText.js'
import { accountName } from '../lib/account.js'

export default function SyncPanel() {
  const store = useBookings()
  const user = useAccount()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)
  const [confirmOut, setConfirmOut] = useState(false)
  const [draftName, setDraftName] = useState(null)

  if (!syncReady || !user) {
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

  const name = accountName(user)
  const nameShown = draftName === null ? name : draftName
  const nameChanged = draftName !== null && draftName.trim() !== name

  async function saveName() {
    setBusy(true)
    setNote(null)
    const { error } = await supabase.auth.updateUser({ data: { name: (draftName || '').trim() } })
    setBusy(false)
    if (error) {
      setNote({ bad: true, text: authMessage(error) })
      return
    }
    setDraftName(null)
    setNote({ bad: false, text: 'Name saved.' })
  }

  async function signOut() {
    setConfirmOut(false)
    await supabase.auth.signOut()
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
      const text = authMessage(error)
      store.setSyncState((prev) => ({ ...prev, status: 'idle', error: text }))
      setNote({ bad: true, text })
    }
    setBusy(false)
  }

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-title">Sync</div>
        <span className={'pill' + (store.syncState.error ? ' bad' : ' good')}>
          {store.syncState.status === 'syncing'
            ? 'Syncing'
            : store.syncState.error
              ? 'Problem'
              : 'On'}
        </span>
      </div>

      <div className="field" style={{ marginBottom: 14 }}>
        <label htmlFor="sync-name">Name</label>
        <input
          id="sync-name"
          className="input"
          type="text"
          autoComplete="name"
          value={nameShown}
          onChange={(event) => setDraftName(event.target.value)}
          placeholder="John Doe"
        />
        {nameChanged && (
          <button
            type="button"
            className="btn btn-primary btn-block"
            style={{ marginTop: 10 }}
            onClick={saveName}
            disabled={busy}
          >
            Save name
          </button>
        )}
      </div>

      <div className="kv">
        <span className="k">Signed in as</span>
        <span className="v">{user.email}</span>
      </div>
      <div className="kv">
        <span className="k">Keeps itself in step</span>
        <span className="v">On open, on change, on return</span>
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

      {store.syncState.error && (
        <button
          type="button"
          className="btn btn-block btn-primary"
          onClick={syncClicked}
          disabled={busy}
          style={{ marginBottom: 10 }}
        >
          <Icon name="sync" size={18} />
          Try again
        </button>
      )}

      <button
        type="button"
        className="btn btn-block"
        onClick={() => setConfirmOut(true)}
        disabled={busy}
      >
        Sign out
      </button>

      {note && (
        <div className={'flash' + (note.bad ? ' bad' : '')} style={{ marginTop: 14 }}>
          {note.text}
        </div>
      )}

      <Confirm
        open={confirmOut}
        title="Sign out?"
        body={
          <p style={{ margin: 0 }}>
            Your bookings stay on this device. They stop syncing until you sign in again, and the
            app will ask you to sign in next time you open it.
          </p>
        }
        confirmLabel="Sign out"
        onConfirm={signOut}
        onCancel={() => setConfirmOut(false)}
      />
    </div>
  )
}
