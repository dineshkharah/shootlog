import { supabase, syncReady } from './supabase.js'

export function mergeStates(localBookings, localTombstones, remoteRows) {
  const best = new Map()

  function offer(id, entry) {
    const held = best.get(id)
    if (!held || entry.at >= held.at) best.set(id, entry)
  }

  for (const booking of localBookings) {
    offer(booking.id, { at: booking.updatedAt || '', deleted: false, data: booking, from: 'local' })
  }
  for (const stone of localTombstones) {
    offer(stone.id, { at: stone.deletedAt || '', deleted: true, data: null, from: 'local' })
  }
  for (const row of remoteRows) {
    const at = row.updated_at ? new Date(row.updated_at).toISOString() : ''
    offer(row.id, { at, deleted: Boolean(row.deleted), data: row.data, from: 'remote' })
  }

  const bookings = []
  const tombstones = []
  const toPush = []

  for (const [id, entry] of best) {
    if (entry.deleted) {
      tombstones.push({ id, deletedAt: entry.at })
    } else {
      bookings.push({ ...entry.data, id, updatedAt: entry.at })
    }
    if (entry.from === 'local') {
      toPush.push({
        id,
        deleted: entry.deleted,
        updated_at: entry.at || new Date().toISOString(),
        data: entry.deleted ? {} : entry.data,
      })
    }
  }

  bookings.sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  return { bookings, tombstones, toPush }
}

function sameList(a, b) {
  const tidy = (list) => JSON.stringify([...list].sort((x, y) => x.id.localeCompare(y.id)))
  return tidy(a) === tidy(b)
}

export async function syncNow(store) {
  if (!syncReady) throw new Error('Sync is not set up on this device')

  const { data: held } = await supabase.auth.getSession()
  const session = held?.session
  if (!session) throw new Error('Sign in first')

  const { data: rows, error } = await supabase
    .from('bookings')
    .select('id,data,deleted,updated_at')
  if (error) throw error

  const merged = mergeStates(store.bookings, store.tombstones, rows || [])

  if (merged.toPush.length > 0) {
    const payload = merged.toPush.map((row) => ({ ...row, user_id: session.user.id }))
    const { error: pushError } = await supabase.from('bookings').upsert(payload)
    if (pushError) throw pushError
  }

  const changed =
    !sameList(merged.bookings, store.bookings) || !sameList(merged.tombstones, store.tombstones)
  if (changed) store.applyMerge(merged.bookings, merged.tombstones)

  return { pulled: (rows || []).length, pushed: merged.toPush.length, changed }
}
