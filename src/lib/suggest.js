function when(booking) {
  return booking.updatedAt || booking.createdAt || ''
}

function newestFirst(entries) {
  return [...entries].sort((a, b) => b.at.localeCompare(a.at)).map((entry) => entry.value)
}

export function artistNames(bookings) {
  const seen = new Map()
  for (const booking of bookings) {
    const name = (booking.artist || '').trim()
    if (!name) continue
    const key = name.toLowerCase()
    const at = when(booking)
    const held = seen.get(key)
    if (!held || at > held.at) seen.set(key, { value: name, at })
  }
  return newestFirst([...seen.values()])
}

export function venueNames(bookings) {
  const seen = new Map()
  for (const booking of bookings) {
    const name = (booking.venueName || '').trim()
    if (!name) continue
    const key = name.toLowerCase()
    const at = when(booking)
    const held = seen.get(key)
    if (!held || at > held.at) seen.set(key, { value: name, at })
  }
  return newestFirst([...seen.values()])
}

export function areaNames(bookings) {
  const seen = new Map()
  for (const booking of bookings) {
    const name = (booking.area || '').trim()
    if (!name) continue
    const key = name.toLowerCase()
    const at = when(booking)
    const held = seen.get(key)
    if (!held || at > held.at) seen.set(key, { value: name, at })
  }
  return newestFirst([...seen.values()])
}

export function areaForVenue(bookings, venueName) {
  const key = (venueName || '').trim().toLowerCase()
  if (!key) return ''
  let best = null
  for (const booking of bookings) {
    if ((booking.venueName || '').trim().toLowerCase() !== key) continue
    const area = (booking.area || '').trim()
    if (!area) continue
    const at = when(booking)
    if (!best || at > best.at) best = { area, at }
  }
  return best ? best.area : ''
}
