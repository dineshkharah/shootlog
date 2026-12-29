import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  loadBookings,
  loadPrefs,
  loadSyncMeta,
  loadTombstones,
  saveBookings,
  savePrefs,
  saveSyncMeta,
  saveTombstones,
} from './lib/storage.js'

const BookingsContext = createContext(null)

function stamp() {
  return new Date().toISOString()
}

export function BookingsProvider({ children }) {
  const [bookings, setBookings] = useState(loadBookings)
  const [tombstones, setTombstones] = useState(loadTombstones)
  const [prefs, setPrefs] = useState(loadPrefs)
  const [syncState, setSyncState] = useState(() => ({
    status: 'idle',
    lastSyncedAt: loadSyncMeta().lastSyncedAt || null,
    error: null,
  }))

  useEffect(() => {
    saveBookings(bookings)
  }, [bookings])

  useEffect(() => {
    saveTombstones(tombstones)
  }, [tombstones])

  useEffect(() => {
    saveSyncMeta({ lastSyncedAt: syncState.lastSyncedAt })
  }, [syncState.lastSyncedAt])

  useEffect(() => {
    savePrefs(prefs)
  }, [prefs])

  const value = useMemo(
    () => ({
      bookings,
      tombstones,
      syncState,
      setSyncState,
      prefs,
      setPref(key, value) {
        setPrefs((prev) => ({ ...prev, [key]: value }))
      },
      addBooking(booking) {
        setBookings((prev) => [...prev, { ...booking, updatedAt: stamp() }])
      },
      updateBooking(id, patch) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, ...patch, updatedAt: stamp() } : b)),
        )
      },
      removeBooking(id) {
        setBookings((prev) => prev.filter((b) => b.id !== id))
        setTombstones((prev) => [...prev.filter((t) => t.id !== id), { id, deletedAt: stamp() }])
      },
      replaceAll(list) {
        const now = stamp()
        const next = Array.isArray(list) ? list : []
        const keptIds = new Set(next.map((b) => b.id))
        const goneNow = bookings
          .filter((b) => !keptIds.has(b.id))
          .map((b) => ({ id: b.id, deletedAt: now }))
        setTombstones((prev) => [
          ...prev.filter((t) => !keptIds.has(t.id) && !goneNow.some((g) => g.id === t.id)),
          ...goneNow,
        ])
        setBookings(next.map((b) => ({ ...b, updatedAt: now })))
      },
      applyMerge(nextBookings, nextTombstones) {
        setBookings(nextBookings)
        setTombstones(nextTombstones)
      },
    }),
    [bookings, tombstones, syncState, prefs],
  )

  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>
}

export function useBookings() {
  const context = useContext(BookingsContext)
  if (!context) throw new Error('useBookings needs a BookingsProvider above it')
  return context
}
