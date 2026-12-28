import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import { useBookings } from '../store.jsx'
import { formatDate } from '../lib/format.js'

export default function Learnings() {
  const { bookings } = useBookings()

  const notes = useMemo(
    () =>
      bookings
        .filter((b) => (b.whatWorked || '').trim() || (b.doDifferently || '').trim())
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [bookings],
  )

  return (
    <div className="screen">
      <TopBar
        title="Learnings"
        sub={notes.length > 0 ? `From ${notes.length} ${notes.length === 1 ? 'shoot' : 'shoots'}` : null}
      />

      {notes.length === 0 ? (
        <p className="empty">
          Notes you write after a shoot show up here, newest first.
        </p>
      ) : (
        <div className="card-stack">
          {notes.map((booking) => (
            <Link to={`/booking/${booking.id}`} className="card note-card" key={booking.id}>
              <div className="note-head">
                <span className="who">{booking.brideName || 'Untitled'}</span>
                <span className="when">{formatDate(booking.date)}</span>
              </div>
              {(booking.whatWorked || '').trim() && (
                <div className="note-block good">
                  <div className="tagline">What worked</div>
                  <p>{booking.whatWorked.trim()}</p>
                </div>
              )}
              {(booking.doDifferently || '').trim() && (
                <div className="note-block change">
                  <div className="tagline">Do differently</div>
                  <p>{booking.doDifferently.trim()}</p>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
