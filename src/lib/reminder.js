import { balanceOf, eventLabel } from './booking.js'
import { formatDate, rupees } from './format.js'

export function reminderText(booking) {
  const who = (booking.artist || '').trim()
  const bride = (booking.brideName || '').trim()
  const events = eventLabel(booking).toLowerCase()
  const when = booking.date ? formatDate(booking.date) : ''
  const amount = rupees(balanceOf(booking))

  const hello = who ? `Hi ${who},` : 'Hi,'
  const shoot = bride ? `${bride}'s ${events}` : `the ${events}`
  const day = when ? ` on ${when}` : ''

  return `${hello} just a reminder about the balance for ${shoot}${day}. ${amount} is still pending. Thanks!`
}

export function whatsappLink(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
