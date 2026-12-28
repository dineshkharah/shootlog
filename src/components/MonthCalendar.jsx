import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import { dotState } from '../lib/booking.js'
import { MONTHS_LONG, toKey, todayStr } from '../lib/format.js'

const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const LEGEND = [
  { state: 'upcoming', label: 'Upcoming' },
  { state: 'enquiry', label: 'Enquiry' },
  { state: 'unpaid', label: 'Money due' },
  { state: 'paid', label: 'Paid' },
  { state: 'cancelled', label: 'Cancelled' },
]

export default function MonthCalendar({ bookings, selected, onSelect }) {
  const today = todayStr()
  const now = new Date()
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })

  const byDate = useMemo(() => {
    const map = new Map()
    for (const booking of bookings) {
      if (!booking.date) continue
      const list = map.get(booking.date) || []
      list.push(booking)
      map.set(booking.date, list)
    }
    return map
  }, [bookings])

  const cells = useMemo(() => buildCells(cursor.year, cursor.month), [cursor])

  function shift(step) {
    setCursor((prev) => {
      const date = new Date(prev.year, prev.month + step, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })
  }

  function goToday() {
    const date = new Date()
    setCursor({ year: date.getFullYear(), month: date.getMonth() })
    onSelect(toKey(date))
  }

  const showingThisMonth =
    cursor.year === now.getFullYear() && cursor.month === now.getMonth()

  return (
    <div className="cal">
      <div className="cal-head">
        <div className="month">
          {MONTHS_LONG[cursor.month]} {cursor.year}
        </div>
        <div className="controls">
          {!showingThisMonth && (
            <button className="today-btn" onClick={goToday}>
              Today
            </button>
          )}
          <button className="cal-arrow" onClick={() => shift(-1)} aria-label="Previous month">
            <Icon name="left" size={20} />
          </button>
          <button className="cal-arrow" onClick={() => shift(1)} aria-label="Next month">
            <Icon name="right" size={20} />
          </button>
        </div>
      </div>

      <div className="cal-grid">
        {DOW.map((day, index) => (
          <div className="cal-dow" key={index}>
            {day}
          </div>
        ))}
        {cells.map((cell) => {
          const dayBookings = byDate.get(cell.key) || []
          const classes = [
            'cal-day',
            cell.inMonth ? '' : 'other',
            cell.key === today ? 'today' : '',
            cell.key === selected ? 'selected' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button
              key={cell.key}
              className={classes}
              onClick={() => onSelect(cell.key === selected ? '' : cell.key)}
            >
              <span>{cell.day}</span>
              <span className="cal-dots">
                {dayBookings.slice(0, 3).map((booking) => (
                  <span key={booking.id} className={'dot ' + dotState(booking, today)} />
                ))}
                {dayBookings.length > 3 && <span className="more">+{dayBookings.length - 3}</span>}
              </span>
            </button>
          )
        })}
      </div>

      <div className="legend">
        {LEGEND.map((item) => (
          <div className="item" key={item.state}>
            <span className={'dot ' + item.state} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  )
}

function buildCells(year, month) {
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - first.getDay())
  const cells = []
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    cells.push({
      key: toKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === month,
    })
  }
  const lastWeekStart = 35
  const lastWeekHasMonthDays = cells.slice(lastWeekStart).some((cell) => cell.inMonth)
  return lastWeekHasMonthDays ? cells : cells.slice(0, lastWeekStart)
}
