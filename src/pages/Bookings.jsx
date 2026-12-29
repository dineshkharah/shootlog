import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar.jsx'
import Icon from '../components/Icon.jsx'
import BookingRow from '../components/BookingRow.jsx'
import { useBookings } from '../store.jsx'
import { PAY_STATUSES, STATUSES, eventLabel } from '../lib/booking.js'
import { formatMonth, monthKey, todayStr } from '../lib/format.js'

export default function Bookings() {
  const { bookings } = useBookings()
  const today = todayStr()

  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [status, setStatus] = useState('')
  const [payStatus, setPayStatus] = useState('')
  const [artist, setArtist] = useState('')
  const [month, setMonth] = useState('')
  const [newestFirst, setNewestFirst] = useState(true)

  const artists = useMemo(() => {
    const names = new Set()
    for (const b of bookings) if (b.artist) names.add(b.artist)
    return [...names].sort((a, b) => a.localeCompare(b))
  }, [bookings])

  const months = useMemo(() => {
    const keys = new Set()
    for (const b of bookings) if (b.date) keys.add(monthKey(b.date))
    return [...keys].sort().reverse()
  }, [bookings])

  const activeFilters = [status, payStatus, artist, month].filter(Boolean).length

  const list = useMemo(() => {
    const text = query.trim().toLowerCase()
    const found = bookings.filter((b) => {
      if (status && b.status !== status) return false
      if (payStatus && b.payStatus !== payStatus) return false
      if (artist && b.artist !== artist) return false
      if (month && monthKey(b.date) !== month) return false
      if (!text) return true
      const haystack = [b.brideName, b.artist, b.venueName, b.area, eventLabel(b)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(text)
    })
    return found.sort((a, b) => {
      const left = a.date || ''
      const right = b.date || ''
      if (left === right) return 0
      return newestFirst ? right.localeCompare(left) : left.localeCompare(right)
    })
  }, [bookings, query, status, payStatus, artist, month, newestFirst])

  function clearFilters() {
    setStatus('')
    setPayStatus('')
    setArtist('')
    setMonth('')
  }

  return (
    <div className="screen">
      <TopBar title="All bookings" sub={`${bookings.length} in total`} />

      <div className="search-row">
        <div className="search-box">
          <Icon name="search" size={19} />
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bride, artist, venue"
            autoComplete="off"
          />
        </div>
        <button
          className={'filter-btn' + (showFilters ? ' on' : '')}
          onClick={() => setShowFilters((v) => !v)}
          aria-label="Filters"
        >
          <Icon name="list" size={20} />
          {activeFilters > 0 && !showFilters && <span className="count">{activeFilters}</span>}
        </button>
      </div>

      {showFilters && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="row-2">
            <div className="field" style={{ marginBottom: 12 }}>
              <span className="field-label">Status</span>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Any</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <span className="field-label">Payment</span>
              <select className="input" value={payStatus} onChange={(e) => setPayStatus(e.target.value)}>
                <option value="">Any</option>
                {PAY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="row-2">
            <div className="field" style={{ marginBottom: 12 }}>
              <span className="field-label">Artist</span>
              <select className="input" value={artist} onChange={(e) => setArtist(e.target.value)}>
                <option value="">Any</option>
                {artists.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <span className="field-label">Month</span>
              <select className="input" value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="">Any</option>
                {months.map((key) => (
                  <option key={key} value={key}>
                    {formatMonth(key + '-01')}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="btn-row" style={{ marginTop: 4 }}>
            <button className="btn btn-block" onClick={() => setNewestFirst((v) => !v)}>
              {newestFirst ? 'Newest first' : 'Oldest first'}
            </button>
            <button className="btn btn-block" onClick={clearFilters} disabled={activeFilters === 0}>
              Clear
            </button>
          </div>
        </div>
      )}

      <p className="list-count">
        {list.length} {list.length === 1 ? 'booking' : 'bookings'}
      </p>

      {list.length === 0 ? (
        <p className="empty">Nothing here yet. Tap the plus to add a booking.</p>
      ) : (
        <div className="list">
          {list.map((booking) => (
            <BookingRow key={booking.id} booking={booking} today={today} />
          ))}
        </div>
      )}
    </div>
  )
}
