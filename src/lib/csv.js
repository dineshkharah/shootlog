import { CHECKLIST, balanceOf, eventLabel, totalOf } from './booking.js'

const COLUMNS = [
  ['Bride', (b) => b.brideName],
  ['Artist', (b) => b.artist],
  ['Event', (b) => eventLabel(b)],
  ['Date', (b) => b.date],
  ['Call time', (b) => b.callTime],
  ['Venue', (b) => b.venueName],
  ['Area', (b) => b.area],
  ['Status', (b) => b.status],
  ['Fee', (b) => b.fee],
  ['Travel', (b) => b.travel],
  ['Food', (b) => b.food],
  ['Total', (b) => totalOf(b)],
  ['Payment status', (b) => b.payStatus],
  ['Received', (b) => b.received],
  ['Balance', (b) => balanceOf(b)],
  ['Paid on', (b) => b.paidOn],
  ['Paid via', (b) => b.paidVia],
  ['Prep done', (b) => `${CHECKLIST.filter((i) => b.checklist?.[i.key]).length} of ${CHECKLIST.length}`],
  ['Footage note', (b) => b.footageNote],
  ['What worked', (b) => b.whatWorked],
  ['Do differently', (b) => b.doDifferently],
]

function cell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  if (/[",\r\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"'
  return text
}

export function bookingsToCsv(bookings) {
  const header = COLUMNS.map(([name]) => cell(name)).join(',')
  const rows = bookings.map((booking) =>
    COLUMNS.map(([, read]) => cell(read(booking))).join(','),
  )
  return [header, ...rows].join('\r\n') + '\r\n'
}
