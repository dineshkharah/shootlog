import { Link } from 'react-router-dom'
import { useBookings } from '../store.jsx'
import { balanceOf, dotState, eventLabel, totalOf } from '../lib/booking.js'
import { countdown, formatDate, formatTime, rupees } from '../lib/format.js'

export default function BookingRow({ booking, today, show = 'date' }) {
  const { prefs } = useBookings()
  const hideMoney = prefs.hideMoney
  const state = dotState(booking, today)
  const balance = balanceOf(booking)
  const isToday = booking.date === today
  const place = [booking.venueName, booking.area].filter(Boolean).join(', ')

  const meta = [
    show === 'date' ? formatDate(booking.date) : null,
    eventLabel(booking),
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
  } else if (!hideMoney && balance > 0 && booking.status !== 'Cancelled' && booking.date < today) {
    tag = rupees(balance) + ' due'
    tagClass = 'tag red'
  }

  return (
    <Link
      to={`/booking/${booking.id}`}
      className={'booking-row' + (isToday && show === 'countdown' ? ' today' : '')}
    >
      <span className={'dot ' + state} />
      <div className="main">
        <div className="name">
          <span>{booking.brideName || 'Untitled'}</span>
        </div>
        <div className="meta">{meta || 'No details yet'}</div>
      </div>
      <div className="side">
        {!hideMoney && <div className="amount">{rupees(totalOf(booking))}</div>}
        <div className={tagClass} style={hideMoney ? { marginTop: 0 } : undefined}>
          {tag}
        </div>
      </div>
    </Link>
  )
}
