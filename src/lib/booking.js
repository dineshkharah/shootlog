export const EVENT_TYPES = ['Engagement', 'Wedding', 'Reception', 'Haldi', 'Mehendi', 'Other']

export const STATUSES = ['Enquiry', 'Confirmed', 'Shot', 'Delivered', 'Paid', 'Cancelled']

export const PAY_STATUSES = ['Unpaid', 'Partial', 'Paid']

export const PAY_METHODS = ['UPI', 'Cash', 'Bank']

export const CHECKLIST = [
  { key: 'confirmedDate', label: 'Confirmed date' },
  { key: 'confirmedVenue', label: 'Confirmed venue' },
  { key: 'gotBrief', label: 'Got the brief' },
  { key: 'phoneCharged', label: 'Phone charged' },
  { key: 'storageFree', label: 'Storage free' },
  { key: 'travelSorted', label: 'Travel sorted' },
]

export function newId() {
  return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export function emptyChecklist() {
  const out = {}
  for (const item of CHECKLIST) out[item.key] = false
  return out
}

export function makeBooking(values = {}) {
  return {
    id: newId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brideName: '',
    artist: '',
    eventTypes: ['Wedding'],
    date: '',
    callTime: '',
    venueName: '',
    area: '',
    status: 'Enquiry',
    fee: 0,
    travel: 0,
    food: 0,
    payStatus: 'Unpaid',
    received: 0,
    paidOn: '',
    paidVia: '',
    footageNote: '',
    checklist: emptyChecklist(),
    whatWorked: '',
    doDifferently: '',
    ...values,
  }
}

export function eventList(booking) {
  if (Array.isArray(booking.eventTypes)) return booking.eventTypes
  return booking.eventType ? [booking.eventType] : []
}

export function eventLabel(booking) {
  const list = eventList(booking)
  return list.length > 0 ? list.join(' + ') : 'No event'
}

export function toggleEvent(booking, type) {
  const list = eventList(booking)
  const next = list.includes(type) ? list.filter((t) => t !== type) : [...list, type]
  return next.sort((a, b) => EVENT_TYPES.indexOf(a) - EVENT_TYPES.indexOf(b))
}

export function totalOf(b) {
  return num(b.fee) + num(b.travel) + num(b.food)
}

export function balanceOf(b) {
  return totalOf(b) - num(b.received)
}

export function isFullyPaid(b) {
  const total = totalOf(b)
  if (b.payStatus === 'Paid') return true
  return total > 0 && num(b.received) >= total
}

export function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export function dotState(b, today) {
  if (b.status === 'Cancelled') return 'cancelled'
  if (isFullyPaid(b)) return 'paid'
  const isPast = b.date && b.date < today
  const isFuture = b.date && b.date >= today
  if (isPast && (b.status === 'Shot' || b.status === 'Delivered') && balanceOf(b) > 0) return 'unpaid'
  if (isFuture && b.status === 'Confirmed') return 'upcoming'
  if (isFuture) return 'enquiry'
  return 'enquiry'
}

export function needsPayment(b, today) {
  if (b.status === 'Cancelled') return false
  if (!b.date || b.date >= today) return false
  return balanceOf(b) > 0
}

export function payStatusFor(b) {
  const total = totalOf(b)
  const got = num(b.received)
  if (total > 0 && got >= total) return 'Paid'
  if (got > 0) return 'Partial'
  return 'Unpaid'
}
