import { eventLabel } from './booking.js'

function pad(n) {
  return String(n).padStart(2, '0')
}

function stampFromParts(y, m, d, hh, mm) {
  return `${y}${pad(m)}${pad(d)}T${pad(hh)}${pad(mm)}00`
}

function utcStamp(date) {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  )
}

function escapeText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

function fold(line) {
  if (line.length <= 73) return line
  const parts = []
  let rest = line
  parts.push(rest.slice(0, 73))
  rest = rest.slice(73)
  while (rest.length > 72) {
    parts.push(' ' + rest.slice(0, 72))
    rest = rest.slice(72)
  }
  if (rest.length) parts.push(' ' + rest)
  return parts.join('\r\n')
}

export function bookingToIcs(booking) {
  const [y, m, d] = (booking.date || '').split('-').map(Number)
  if (!y || !m || !d) return null

  const [startH, startM] = (booking.callTime || '09:00').split(':').map(Number)
  const start = new Date(y, m - 1, d, startH || 0, startM || 0)
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000)

  const title = `Shoot \u2014 ${booking.brideName || 'Booking'} (${eventLabel(booking)})`
  const place = [booking.venueName, booking.area].filter(Boolean).join(', ')
  const notes = [
    booking.artist ? `Artist: ${booking.artist}` : '',
    booking.callTime ? `Call time: ${booking.callTime}` : '',
    booking.footageNote ? `Footage: ${booking.footageNote}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ShootLog//Shoot bookings//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@shootlog`,
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART:${stampFromParts(y, m, d, start.getHours(), start.getMinutes())}`,
    `DTEND:${stampFromParts(end.getFullYear(), end.getMonth() + 1, end.getDate(), end.getHours(), end.getMinutes())}`,
    `SUMMARY:${escapeText(title)}`,
    place ? `LOCATION:${escapeText(place)}` : '',
    notes ? `DESCRIPTION:${escapeText(notes)}` : '',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(title)} is tomorrow`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(title)} in 2 hours`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean)

  return lines.map(fold).join('\r\n') + '\r\n'
}
