import { useEffect, useRef, useState } from 'react'
import { useBookings } from '../store.jsx'
import { supabase, syncReady } from '../lib/supabase.js'
import { syncNow } from '../lib/sync.js'
import { authMessage } from '../lib/authText.js'

const QUIET_MS = 8000
const LIVE_WAIT_MS = 1200

export default function SyncAgent() {
  const store = useBookings()
  const latest = useRef(store)
  latest.current = store

  const [userId, setUserId] = useState(null)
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
    let alive = true
    const take = (session) => {
      if (alive) setUserId(session?.user?.id || null)
    }
    supabase.auth
      .getSession()
      .then(({ data }) => take(data?.session || null))
      .catch(() => take(null))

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
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      take(next || null)
      run.current()
    })
    return () => {
      alive = false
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

  useEffect(() => {
    if (!syncReady || !userId) return undefined
    let timer = null

    const isOurOwn = (row) => {
      if (!row || !row.id) return false
      if (row.deleted) return latest.current.tombstones.some((stone) => stone.id === row.id)
      const held = latest.current.bookings.find((booking) => booking.id === row.id)
      return Boolean(held && row.data && held.updatedAt === row.data.updatedAt)
    }

    const heard = (message) => {
      if (isOurOwn(message?.new)) return
      clearTimeout(timer)
      timer = setTimeout(() => run.current(), LIVE_WAIT_MS)
    }

    const channel = supabase
      .channel('bookings-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings', filter: `user_id=eq.${userId}` },
        heard,
      )
      .subscribe()

    return () => {
      clearTimeout(timer)
      supabase.removeChannel(channel)
    }
  }, [userId])

  return null
}
