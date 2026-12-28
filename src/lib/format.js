const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const rupeeFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function rupees(value) {
  const n = Number(value)
  return rupeeFormat.format(Number.isFinite(n) ? n : 0)
}

export function todayStr() {
  return toKey(new Date())
}

export function toKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseKey(key) {
  if (!key) return null
  const [y, m, d] = key.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function formatDate(key) {
  const date = parseKey(key)
  if (!date) return 'No date'
  return `${DAYS_SHORT[date.getDay()]}, ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`
}

export function formatFullDate(key) {
  const date = parseKey(key)
  if (!date) return 'No date set'
  return `${DAYS_LONG[date.getDay()]}, ${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`
}

export function formatMonth(key) {
  const [y, m] = key.split('-').map(Number)
  return `${MONTHS_LONG[m - 1]} ${y}`
}

export function formatMonthShort(key) {
  const [y, m] = key.split('-').map(Number)
  return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`
}

export function monthKey(key) {
  return key ? key.slice(0, 7) : ''
}

export function formatTime(value) {
  if (!value) return ''
  const [h, m] = value.split(':').map(Number)
  if (!Number.isFinite(h)) return value
  const suffix = h < 12 ? 'AM' : 'PM'
  let hour = h % 12
  if (hour === 0) hour = 12
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`
}

export function daysBetween(fromKey, toDateKey) {
  const a = parseKey(fromKey)
  const b = parseKey(toDateKey)
  if (!a || !b) return 0
  return Math.round((b - a) / 86400000)
}

export function countdown(dateKey, today) {
  const days = daysBetween(today, dateKey)
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days < 0) return `${Math.abs(days)} days ago`
  if (days < 14) return `in ${days} days`
  if (days < 60) return `in ${Math.round(days / 7)} weeks`
  return `in ${Math.round(days / 30)} months`
}

export { MONTHS_SHORT, MONTHS_LONG, DAYS_SHORT }
