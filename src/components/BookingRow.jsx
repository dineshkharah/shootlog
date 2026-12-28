import { Link } from 'react-router-dom'
import { balanceOf, dotState, totalOf } from '../lib/booking.js'
import { countdown, formatDate, formatTime, rupees } from '../lib/format.js'

export default function BookingRow({ booking, today, show = 'date' }) {
  const state = dotState(booking, today)
  const balance = balanceOf(booking)
  const isToday = booking.date === today
  const place = [booking.venueName, booking.area].filter(Boolean).join(', ')

  const meta = [
    show === 'date' ? formatDate(booking.date) : null,
    booking.eventType,
    formatTime(booking.callTime),
    place,
  ]
    .filter(Boolean)
    .join('  ·  ')

  let tag = booking.status
  let tagClass = 'tag'
  if (show === 'countdown') {
    tag = isToday ? 'Today' : countdown(booking.date, today)
    tagClass = 'tag accent'
  } else if (balance > 0 && booking.status !== 'Cancelled' && booking.date < today) {
    tag = rupees(balance) + ' due'
    tagClass = 'tag red'
  }

  return (
    <Link
      to={`/booking/${booking.id}`}
      className={'booking-row' + (isToday && show === 'countdown' ? ' today' : '')}
    >
      <span className={'dot ' + state} />
      <span className="main">
        <span className="name">
          <span>{booking.brideName || 'Untitled'}</span>
        </span>
        <div className="meta">{meta || 'No details yet'}</div>
      </span>
      <span className="side">
        <div className="amount">{rupees(totalOf(booking))}</div>
        <div className={tagClass}>{tag}</div>
      </span>
    </Link>
  )
}
