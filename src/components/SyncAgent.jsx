import { useEffect, useRef } from 'react'
import { useBookings } from '../store.jsx'
import { supabase, syncReady } from '../lib/supabase.js'
import { syncNow } from '../lib/sync.js'
import { authMessage } from '../lib/authText.js'

const QUIET_MS = 8000

export default function SyncAgent() {
  const store = useBookings()
  const latest = useRef(store)
  latest.current = store

  const ranAt = useRef(0)
  const run = useRef(null)
  run.current = async () => {
    if (!syncReady) return
    const { data } = await supabase.auth.getSession()
    if (!data?.session) return
    ranAt.current = Date.now()
    const current = latest.current
    current.setSyncState((prev) => ({ ...prev, status: 'syncing', error: null }))
    try {
      await syncNow(latest.current)
      current.setSyncState({ status: 'idle', lastSyncedAt: new Date().toISOString(), error: null })
    } catch (error) {
      current.setSyncState((prev) => ({ ...prev, status: 'idle', error: authMessage(error) }))
    }
  }

  useEffect(() => {
    if (!syncReady) return undefined
    run.current()
    const wake = () => {
      if (Date.now() - ranAt.current < QUIET_MS) return
      run.current()
    }
    const onShow = () => {
      if (document.visibilityState === 'visible') wake()
    }
    window.addEventListener('online', wake)
    window.addEventListener('focus', onShow)
    document.addEventListener('visibilitychange', onShow)
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      run.current()
    })
    return () => {
      window.removeEventListener('online', wake)
      window.removeEventListener('focus', onShow)
      document.removeEventListener('visibilitychange', onShow)
      listener?.subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!syncReady) return undefined
    const timer = setTimeout(() => run.current(), 4000)
    return () => clearTimeout(timer)
  }, [store.bookings, store.tombstones])

  return null
}
