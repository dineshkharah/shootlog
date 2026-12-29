import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar.jsx'
import { useBookings } from '../store.jsx'
import { balanceOf, num, totalOf } from '../lib/booking.js'
import { formatMonth, formatMonthShort, monthKey, rupees, todayStr } from '../lib/format.js'

export default function Money() {
  const { bookings, prefs, setPref } = useBookings()
  const [artist, setArtist] = useState('')
  const thisMonth = monthKey(todayStr())

  const artists = useMemo(() => {
    const names = new Set()
    for (const b of bookings) if (b.artist) names.add(b.artist)
    return [...names].sort((a, b) => a.localeCompare(b))
  }, [bookings])

  const months = useMemo(() => {
    const map = new Map()
    for (const booking of bookings) {
      if (!booking.date || booking.status === 'Cancelled') continue
      if (artist && booking.artist !== artist) continue
      const key = monthKey(booking.date)
      const row =
        map.get(key) ||
        { key, earned: 0, pending: 0, fee: 0, travel: 0, food: 0, billed: 0, shoots: 0 }
      row.earned += num(booking.received)
      row.pending += Math.max(0, balanceOf(booking))
      row.fee += num(booking.fee)
      row.travel += num(booking.travel)
      row.food += num(booking.food)
      row.billed += totalOf(booking)
      if (['Shot', 'Delivered', 'Paid'].includes(booking.status)) row.shoots += 1
      map.set(key, row)
    }
    return [...map.values()].sort((a, b) => b.key.localeCompare(a.key))
  }, [bookings, artist])

  const chart = useMemo(() => [...months].reverse().slice(-9), [months])
  const peak = Math.max(1, ...chart.map((row) => row.earned))

  const allTime = months.reduce(
    (sum, row) => ({
      earned: sum.earned + row.earned,
      pending: sum.pending + row.pending,
      shoots: sum.shoots + row.shoots,
    }),
    { earned: 0, pending: 0, shoots: 0 },
  )

  if (prefs.hideMoney) {
    return (
      <div className="screen">
        <TopBar title="Money" />
        <div className="card" style={{ textAlign: 'center', padding: '28px 20px' }}>
          <div style={{ fontWeight: 650, fontSize: 17 }}>Money is hidden</div>
          <p className="hint" style={{ margin: '8px 0 18px' }}>
            Every amount is switched off across the app. Nothing has been lost.
          </p>
          <button className="btn btn-primary" onClick={() => setPref('hideMoney', false)}>
            Show money again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <TopBar title="Money" sub={artist ? `Only ${artist}` : 'Every month'} />

      {artists.length > 0 && (
        <div className="field">
          <span className="field-label">Artist</span>
          <select className="input" value={artist} onChange={(e) => setArtist(e.target.value)}>
            <option value="">All artists</option>
            {artists.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="money-strip">
        <div className="cell">
          <div className="value">{rupees(allTime.earned)}</div>
          <div className="label">Earned</div>
        </div>
        <div className="cell">
          <div className={'value' + (allTime.pending > 0 ? ' red' : '')}>{rupees(allTime.pending)}</div>
          <div className="label">Pending</div>
        </div>
        <div className="cell">
          <div className="value">{allTime.shoots}</div>
          <div className="label">Shoots</div>
        </div>
      </div>

      {months.length === 0 ? (
        <p className="empty">No money to show yet.</p>
      ) : (
        <>
          <div className="card">
            <div className="card-title">Earnings by month</div>
            <div className="chart">
              <div className="bars">
                {chart.map((row) => (
                  <div className={'bar-col' + (row.key === thisMonth ? ' now' : '')} key={row.key}>
                    <span className="bar-value">{row.earned > 0 ? short(row.earned) : ''}</span>
                    <div className="bar" style={{ height: 110 }}>
                      <div
                        className="fill"
                        style={{ height: `${Math.max(3, Math.round((row.earned / peak) * 100))}%` }}
                      />
                    </div>
                    <span className="bar-label">{formatMonthShort(row.key + '-01')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="section-title">Month by month</div>
          <div className="card-stack">
            {months.map((row) => (
              <div className="card" key={row.key}>
                <div className="month-head">
                  <span className="name">{formatMonth(row.key + '-01')}</span>
                  <span className="shoots">
                    {row.shoots} {row.shoots === 1 ? 'shoot' : 'shoots'}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Earned</span>
                  <span className="v">{rupees(row.earned)}</span>
                </div>
                <div className="kv">
                  <span className="k">Pending</span>
                  <span className={'v' + (row.pending > 0 ? ' red' : '')}>{rupees(row.pending)}</span>
                </div>
                <div className="kv">
                  <span className="k">Billed in all</span>
                  <span className="v">{rupees(row.billed)}</span>
                </div>
                <div className="split">
                  <div className="part">
                    <div className="amount">{rupees(row.fee)}</div>
                    <div className="what">Fee</div>
                  </div>
                  <div className="part">
                    <div className="amount">{rupees(row.travel)}</div>
                    <div className="what">Travel</div>
                  </div>
                  <div className="part">
                    <div className="amount">{rupees(row.food)}</div>
                    <div className="what">Food</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function short(value) {
  if (value >= 100000) return '₹' + (value / 100000).toFixed(value % 100000 === 0 ? 0 : 1) + 'L'
  if (value >= 1000) return '₹' + (value / 1000).toFixed(value % 1000 === 0 ? 0 : 1) + 'k'
  return '₹' + value
}
