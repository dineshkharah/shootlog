import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import Icon from '../components/Icon.jsx'
import SuggestInput from '../components/SuggestInput.jsx'
import Confirm from '../components/Confirm.jsx'
import RemindSheet from '../components/RemindSheet.jsx'
import { useBookings } from '../store.jsx'
import {
  CHECKLIST,
  EVENT_TYPES,
  PAY_METHODS,
  STATUSES,
  balanceOf,
  eventLabel,
  eventList,
  isFullyPaid,
  num,
  payStatusFor,
  toggleEvent,
  totalOf,
} from '../lib/booking.js'
import { formatFullDate, formatTime, rupees, todayStr } from '../lib/format.js'
import { bookingToIcs } from '../lib/ics.js'
import { downloadFile, safeFileName } from '../lib/download.js'
import { areaForVenue, areaNames, artistNames, venueNames } from '../lib/suggest.js'

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { bookings, updateBooking, removeBooking, prefs } = useBookings()
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmPaid, setConfirmPaid] = useState(false)
  const [remindOpen, setRemindOpen] = useState(false)

  const booking = bookings.find((b) => b.id === id)

  if (!booking) {
    return (
      <div className="screen">
        <TopBar title="Not found" back />
        <p className="empty">This booking is gone.</p>
      </div>
    )
  }

  const hideMoney = prefs.hideMoney
  const total = totalOf(booking)
  const balance = balanceOf(booking)
  const paid = isFullyPaid(booking)
  const doneCount = CHECKLIST.filter((item) => booking.checklist?.[item.key]).length

  function set(patch) {
    updateBooking(booking.id, patch)
  }

  function setMoney(key, value) {
    const next = { ...booking, [key]: num(value) }
    set({ [key]: num(value), payStatus: payStatusFor(next) })
  }

  function toggleCheck(key) {
    set({ checklist: { ...booking.checklist, [key]: !booking.checklist?.[key] } })
  }

  function markPaid() {
    setConfirmPaid(false)
    set({
      received: total,
      payStatus: 'Paid',
      status: booking.status === 'Cancelled' ? booking.status : 'Paid',
      paidOn: booking.paidOn || todayStr(),
    })
  }

  function addToCalendar() {
    const text = bookingToIcs(booking)
    if (!text) {
      window.alert('Add a date first and the calendar file will work.')
      return
    }
    downloadFile(`${safeFileName(booking.brideName)}_shoot.ics`, text, 'text/calendar')
  }

  function doDelete() {
    removeBooking(booking.id)
    navigate('/bookings', { replace: true })
  }

  return (
    <div className="screen">
      <TopBar
        title="Booking"
        back
        right={
          <button className="icon-btn" onClick={() => setEditing((v) => !v)} aria-label="Edit booking">
            <Icon name={editing ? 'check' : 'edit'} />
          </button>
        }
      />

      <div className="detail-hero">
        <div className="name">{booking.brideName || 'Untitled'}</div>
        <div className="when">
          {formatFullDate(booking.date)}
          {booking.callTime ? ` at ${formatTime(booking.callTime)}` : ''}
        </div>
        <div className="tags">
          <span className="pill">{eventLabel(booking)}</span>
          <span className={'pill' + statusTone(booking.status)}>{booking.status}</span>
          {booking.artist && <span className="pill">{booking.artist}</span>}
        </div>
      </div>

      <div className="card">
        <div className="card-title">Details</div>
        {editing ? (
          <>
            <div className="field">
              <label>Bride name</label>
              <input className="input" value={booking.brideName} onChange={(e) => set({ brideName: e.target.value })} />
            </div>
            <div className="field">
              <label>Artist</label>
              <SuggestInput
                value={booking.artist}
                onChange={(v) => set({ artist: v })}
                options={artistNames(bookings)}
                placeholder="Mary Doe"
              />
            </div>
            <div className="row-2">
              <div className="field">
                <label>Date</label>
                <input type="date" className="input" value={booking.date} onChange={(e) => set({ date: e.target.value })} />
              </div>
              <div className="field">
                <label>Call time</label>
                <input type="time" className="input" value={booking.callTime} onChange={(e) => set({ callTime: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Venue</label>
              <SuggestInput
                value={booking.venueName}
                onChange={(v) => set({ venueName: v })}
                onPick={(name) => {
                  const area = areaForVenue(bookings, name)
                  if (area) set({ venueName: name, area })
                }}
                options={venueNames(bookings)}
                placeholder="Hotel Grand"
              />
            </div>
            <div className="field">
              <label>Area or city</label>
              <SuggestInput
                value={booking.area}
                onChange={(v) => set({ area: v })}
                options={areaNames(bookings)}
                placeholder="Bandra West"
              />
            </div>
            <div className="field">
              <span className="field-label">Event, pick as many as apply</span>
              <div className="chips">
                {EVENT_TYPES.map((type) => (
                  <button
                    key={type}
                    className={'chip' + (eventList(booking).includes(type) ? ' on' : '')}
                    onClick={() => set({ eventTypes: toggleEvent(booking, type) })}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <span className="field-label">Status</span>
              <div className="chips">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    className={'chip' + (booking.status === status ? ' on' : '')}
                    onClick={() => set({ status })}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <Row k="Artist" v={booking.artist} />
            <Row k="Event" v={eventLabel(booking)} />
            <Row k="Call time" v={formatTime(booking.callTime)} />
            <Row k="Venue" v={booking.venueName} />
            <Row k="Area" v={booking.area} />
          </>
        )}
      </div>

      {!hideMoney && (
        <>
      <div className="card">
        <div className="card-head">
          <div className="card-title">Money</div>
          <span className={'pill' + payTone(booking.payStatus)}>{booking.payStatus}</span>
        </div>
        {editing ? (
          <>
            <div className="row-3">
              <MoneyField label="Fee" value={booking.fee} onChange={(v) => setMoney('fee', v)} />
              <MoneyField label="Travel" value={booking.travel} onChange={(v) => setMoney('travel', v)} />
              <MoneyField label="Food" value={booking.food} onChange={(v) => setMoney('food', v)} />
            </div>
            <div className="row-2" style={{ marginTop: 14 }}>
              <MoneyField label="Received" value={booking.received} onChange={(v) => setMoney('received', v)} />
              <div>
                <span className="field-label">Paid on</span>
                <input type="date" className="input" value={booking.paidOn} onChange={(e) => set({ paidOn: e.target.value })} />
              </div>
            </div>
            <div className="field" style={{ marginTop: 16, marginBottom: 0 }}>
              <span className="field-label">Paid via</span>
              <div className="chips">
                {PAY_METHODS.map((method) => (
                  <button
                    key={method}
                    className={'chip' + (booking.paidVia === method ? ' on' : '')}
                    onClick={() => set({ paidVia: booking.paidVia === method ? '' : method })}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
            <div className="total-line" style={{ marginTop: 18 }}>
              <span>Total</span>
              <span className="amount">{rupees(total)}</span>
            </div>
          </>
        ) : (
          <>
            <Row k="Shoot fee" v={rupees(booking.fee)} />
            <Row k="Travel" v={rupees(booking.travel)} />
            <Row k="Food" v={rupees(booking.food)} />
            <Row k="Total" v={rupees(total)} />
            <Row k="Received" v={rupees(booking.received)} />
            <div className="kv">
              <span className="k">Balance</span>
              <span className={'v' + (balance > 0 ? ' red' : '')}>{rupees(balance)}</span>
            </div>
            {booking.paidOn && <Row k="Paid on" v={formatFullDate(booking.paidOn)} />}
            {booking.paidVia && <Row k="Paid via" v={booking.paidVia} />}
          </>
        )}
      </div>

      {paid ? (
        <div className="paid-banner">
          <Icon name="check" size={20} strokeWidth={2.4} />
          <span>Paid in full</span>
        </div>
      ) : (
        <>
          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: 14 }}
            onClick={() => setConfirmPaid(true)}
          >
            Mark as paid {total > 0 ? `· ${rupees(balance)}` : ''}
          </button>
          {balance > 0 && booking.status !== 'Cancelled' && (
            <button
              className="btn btn-block"
              style={{ marginTop: 10 }}
              onClick={() => setRemindOpen(true)}
            >
              <Icon name="notes" size={18} />
              Nudge about the balance
            </button>
          )}
        </>
      )}

        </>
      )}

      <button className="btn btn-block" style={{ marginTop: 10 }} onClick={addToCalendar}>
        <Icon name="calendar" size={19} />
        Add to calendar
      </button>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-head">
          <div className="card-title">Prep checklist</div>
          <span className="check-count">
            {doneCount} of {CHECKLIST.length}
          </span>
        </div>
        {CHECKLIST.map((item) => {
          const on = Boolean(booking.checklist?.[item.key])
          return (
            <button key={item.key} className={'check' + (on ? ' done' : '')} onClick={() => toggleCheck(item.key)}>
              <span className={'checkbox' + (on ? ' on' : '')}>
                <Icon name="check" size={16} strokeWidth={2.6} />
              </span>
              <span className="check-label">{item.label}</span>
            </button>
          )
        })}
      </div>

      <div className="card">
        <div className="card-title">Notes</div>
        <div className="field">
          <label>How I got the footage</label>
          <textarea
            className="input"
            style={{ minHeight: 70 }}
            value={booking.footageNote}
            onChange={(e) => set({ footageNote: e.target.value })}
            placeholder="Google Drive link, sent on the night"
          />
        </div>
        <div className="field">
          <label>What worked</label>
          <textarea
            className="input"
            value={booking.whatWorked}
            onChange={(e) => set({ whatWorked: e.target.value })}
            placeholder="Window light at four was perfect"
          />
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Do differently next time</label>
          <textarea
            className="input"
            value={booking.doDifferently}
            onChange={(e) => set({ doDifferently: e.target.value })}
            placeholder="Reach an hour earlier for the haldi"
          />
        </div>
      </div>

      <RemindSheet open={remindOpen} booking={booking} onClose={() => setRemindOpen(false)} />

      <Confirm
        open={confirmPaid}
        title="Mark as paid?"
        confirmLabel="Yes, paid"
        onCancel={() => setConfirmPaid(false)}
        onConfirm={markPaid}
        body={
          <>
            <div>
              This records the full amount as received from{' '}
              {booking.artist || 'the artist'} for {booking.brideName || 'this booking'}, and sets
              the booking to Paid.
            </div>
            <div className="amount-line">
              <span>Recording</span>
              <span className="big">{rupees(balance)}</span>
            </div>
          </>
        }
      />

      <div className="danger-zone">
        {confirmDelete ? (
          <div className="btn-row">
            <button className="btn btn-block" onClick={() => setConfirmDelete(false)}>
              Keep it
            </button>
            <button className="btn btn-block btn-danger" onClick={doDelete}>
              Delete for good
            </button>
          </div>
        ) : (
          <button className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" size={18} />
            Delete booking
          </button>
        )}
      </div>
    </div>
  )
}

function Row({ k, v }) {
  const empty = v === '' || v === null || v === undefined
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className={'v' + (empty ? ' muted' : '')}>{empty ? 'Not set' : v}</span>
    </div>
  )
}

function MoneyField({ label, value, onChange }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <input
        className="input"
        type="number"
        inputMode="numeric"
        min="0"
        value={value === 0 ? '' : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
      />
    </div>
  )
}

function statusTone(status) {
  if (status === 'Paid' || status === 'Delivered') return ' good'
  if (status === 'Cancelled') return ' bad'
  return ''
}

function payTone(payStatus) {
  if (payStatus === 'Paid') return ' good'
  if (payStatus === 'Partial') return ' warn'
  return ''
}
