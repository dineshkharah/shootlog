import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAccount } from '../components/AuthGate.jsx'
import MonthCalendar from '../components/MonthCalendar.jsx'
import BookingRow from '../components/BookingRow.jsx'
import { useBookings } from '../store.jsx'
import { balanceOf, needsPayment, num } from '../lib/booking.js'
import { MONTHS_SHORT, formatDate, monthKey, rupees, todayStr } from '../lib/format.js'
import { firstName } from '../lib/account.js'

export default function Home() {
  const { bookings, prefs } = useBookings()
  const first = firstName(useAccount())
  const navigate = useNavigate()
  const today = todayStr()
  const thisMonth = monthKey(today)
  const [selected, setSelected] = useState('')

  const summary = useMemo(() => {
    let earned = 0
    let pending = 0
    let shoots = 0
    for (const booking of bookings) {
      if (booking.status === 'Cancelled') continue
      const inMonth = monthKey(booking.date) === thisMonth
      if (inMonth) {
        earned += num(booking.received)
        if (['Shot', 'Delivered', 'Paid'].includes(booking.status)) shoots += 1
      }
      const balance = balanceOf(booking)
      if (balance > 0) pending += balance
    }
    return { earned, pending, shoots }
  }, [bookings, thisMonth])

  const upcoming = useMemo(
    () =>
      bookings
        .filter((b) => b.date && b.date >= today && b.status !== 'Cancelled')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [bookings, today],
  )

  const owed = useMemo(
    () =>
      bookings
        .filter((b) => needsPayment(b, today))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [bookings, today],
  )

  const dayBookings = useMemo(
    () => (selected ? bookings.filter((b) => b.date === selected) : []),
    [bookings, selected],
  )

  const owedTotal = owed.reduce((sum, b) => sum + balanceOf(b), 0)
  const monthLabel = MONTHS_SHORT[Number(thisMonth.slice(5, 7)) - 1]

  return (
    <div className="screen">
      <div className="topbar">
        <div style={{ flex: 1 }}>
          <h1>ShootLog</h1>
          <div className="sub">{first ? `Hi ${first} \u00b7 ${formatDate(today)}` : formatDate(today)}</div>
        </div>
        <Link to="/settings" className="icon-btn" aria-label="Settings">
          <Icon name="settings" size={21} />
        </Link>
      </div>

      <div className={'money-strip' + (prefs.hideMoney ? ' alone' : '')}>
        {!prefs.hideMoney && (
          <>
            <div className="cell">
              <div className="value">{rupees(summary.earned)}</div>
              <div className="label">Earned in {monthLabel}</div>
            </div>
            <div className="cell">
              <div className={'value' + (summary.pending > 0 ? ' red' : '')}>
                {rupees(summary.pending)}
              </div>
              <div className="label">Pending</div>
            </div>
          </>
        )}
        <div className="cell">
          <div className="value">{summary.shoots}</div>
          <div className="label">Shoots in {monthLabel}</div>
        </div>
      </div>

      <MonthCalendar bookings={bookings} selected={selected} onSelect={setSelected} />

      {selected && (
        <div className="day-panel">
          <div className="day-title">
            <span>{formatDate(selected)}</span>
            <button className="today-btn" onClick={() => setSelected('')}>
              Close
            </button>
          </div>
          {dayBookings.length > 0 ? (
            <div className="list">
              {dayBookings.map((booking) => (
                <BookingRow key={booking.id} booking={booking} today={today} show="none" />
              ))}
            </div>
          ) : (
            <button className="add-on-day" onClick={() => navigate(`/new?date=${selected}`)}>
              <Icon name="plus" size={19} />
              Add booking on this date
            </button>
          )}
        </div>
      )}

      <div className="section-title">Upcoming</div>
      {upcoming.length === 0 ? (
        <p className="empty">Nothing booked ahead.</p>
      ) : (
        <div className="list">
          {upcoming.map((booking) => (
            <BookingRow key={booking.id} booking={booking} today={today} show="countdown" />
          ))}
        </div>
      )}

      {!prefs.hideMoney && (
        <>
          <div className="section-title">
            Needs payment{' '}
            {owedTotal > 0 && <span style={{ color: 'var(--danger)' }}>· {rupees(owedTotal)}</span>}
          </div>
          {owed.length === 0 ? (
            <p className="empty">All settled up.</p>
          ) : (
            <div className="list">
              {owed.map((booking) => (
                <BookingRow key={booking.id} booking={booking} today={today} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
