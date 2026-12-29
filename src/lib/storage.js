const BOOKINGS_KEY = 'shootlog.bookings.v1'
const TOMBSTONE_KEY = 'shootlog.deleted.v1'
const SYNC_KEY = 'shootlog.sync.v1'
const PREFS_KEY = 'shootlog.prefs.v1'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed === null || parsed === undefined ? fallback : parsed
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadBookings() {
  const list = readJson(BOOKINGS_KEY, [])
  if (!Array.isArray(list)) return []
  const now = new Date().toISOString()
  return list.map((booking) => {
    const fixed = booking.updatedAt ? booking : { ...booking, updatedAt: now }
    if (Array.isArray(fixed.eventTypes)) return fixed
    return { ...fixed, eventTypes: fixed.eventType ? [fixed.eventType] : [] }
  })
}

export function saveBookings(bookings) {
  return writeJson(BOOKINGS_KEY, bookings)
}

export function loadTombstones() {
  const list = readJson(TOMBSTONE_KEY, [])
  return Array.isArray(list) ? list : []
}

export function saveTombstones(tombstones) {
  return writeJson(TOMBSTONE_KEY, tombstones)
}

export function loadSyncMeta() {
  const meta = readJson(SYNC_KEY, {})
  return meta && typeof meta === 'object' ? meta : {}
}

export function saveSyncMeta(meta) {
  return writeJson(SYNC_KEY, meta)
}

export function loadPrefs() {
  const prefs = readJson(PREFS_KEY, {})
  const safe = prefs && typeof prefs === 'object' ? prefs : {}
  return { hideMoney: false, ...safe }
}

export function savePrefs(prefs) {
  return writeJson(PREFS_KEY, prefs)
}
