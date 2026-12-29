import { useEffect, useRef } from 'react'
import { useBookings } from '../store.jsx'
import { supabase, syncReady } from '../lib/supabase.js'
import { syncNow } from '../lib/sync.js'

export default function SyncAgent() {
  const store = useBookings()
  const latest = useRef(store)
  latest.current = store

  const run = useRef(null)
  run.current = async () => {
    if (!syncReady) return
    const { data } = await supabase.auth.getSession()
    if (!data?.session) return
    const current = latest.current
    current.setSyncState((prev) => ({ ...prev, status: 'syncing', error: null }))
    try {
      await syncNow(latest.current)
      current.setSyncState({ status: 'idle', lastSyncedAt: new Date().toISOString(), error: null })
    } catch (error) {
      current.setSyncState((prev) => ({
        ...prev,
        status: 'idle',
        error: error?.message || 'Could not sync',
      }))
    }
  }

  useEffect(() => {
    if (!syncReady) return undefined
    run.current()
    const wake = () => run.current()
    window.addEventListener('online', wake)
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      run.current()
    })
    return () => {
      window.removeEventListener('online', wake)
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
