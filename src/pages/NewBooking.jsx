import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import SuggestInput from '../components/SuggestInput.jsx'
import { useBookings } from '../store.jsx'
import { EVENT_TYPES, STATUSES, eventList, makeBooking, num, toggleEvent } from '../lib/booking.js'
import { rupees } from '../lib/format.js'
import { areaForVenue, areaNames, artistNames, venueNames } from '../lib/suggest.js'

export default function NewBooking() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { addBooking, bookings, prefs } = useBookings()

  const [form, setForm] = useState({
    brideName: '',
    date: params.get('date') || '',
    callTime: '',
    artist: '',
    eventTypes: ['Wedding'],
    venueName: '',
    area: '',
    status: 'Enquiry',
    fee: '',
    travel: '',
    food: '',
  })
  const [tried, setTried] = useState(false)

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function pickVenue(name) {
    const area = areaForVenue(bookings, name)
    if (area) setForm((prev) => ({ ...prev, venueName: name, area }))
  }

  const total = num(form.fee) + num(form.travel) + num(form.food)
  const missingName = !form.brideName.trim()
  const missingDate = !form.date

  function save(event) {
    event.preventDefault()
    setTried(true)
    if (missingName || missingDate) return
    const booking = makeBooking({
      ...form,
      brideName: form.brideName.trim(),
      artist: form.artist.trim(),
      venueName: form.venueName.trim(),
      area: form.area.trim(),
      fee: num(form.fee),
      travel: num(form.travel),
      food: num(form.food),
    })
    addBooking(booking)
    navigate(`/booking/${booking.id}`, { replace: true })
  }

  return (
    <form className="screen" onSubmit={save}>
      <TopBar title="New booking" back />
      <p className="form-note">Only the bride name and the date are needed. Everything else can wait.</p>

      <div className="field">
        <label htmlFor="brideName">Bride name</label>
        <input
          id="brideName"
          className="input"
          value={form.brideName}
          onChange={(e) => set('brideName', e.target.value)}
          placeholder="Who is the bride"
          autoComplete="off"
        />
        {tried && missingName && <p className="hint" style={{ color: 'var(--danger)' }}>Please add a name.</p>}
      </div>

      <div className="row-2">
        <div className="field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            className="input"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="callTime">Call time</label>
          <input
            id="callTime"
            type="time"
            className="input"
            value={form.callTime}
            onChange={(e) => set('callTime', e.target.value)}
          />
        </div>
      </div>
      {tried && missingDate && <p className="hint" style={{ color: 'var(--danger)', marginTop: -10 }}>Please pick a date.</p>}

      <div className="field">
        <label htmlFor="artist">Artist</label>
        <SuggestInput
          id="artist"
          value={form.artist}
          onChange={(v) => set('artist', v)}
          options={artistNames(bookings)}
          placeholder="Makeup artist who booked you"
        />
      </div>

      <div className="field">
        <span className="field-label">Event, pick as many as apply</span>
        <div className="chips">
          {EVENT_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={'chip' + (eventList(form).includes(type) ? ' on' : '')}
              onClick={() => set('eventTypes', toggleEvent(form, type))}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="venueName">Venue</label>
        <SuggestInput
          id="venueName"
          value={form.venueName}
          onChange={(v) => set('venueName', v)}
          onPick={pickVenue}
          options={venueNames(bookings)}
          placeholder="Place name"
        />
      </div>

      <div className="field">
        <label htmlFor="area">Area or city</label>
        <SuggestInput
          id="area"
          value={form.area}
          onChange={(v) => set('area', v)}
          options={areaNames(bookings)}
          placeholder="Where in town"
        />
      </div>

      <div className="field">
        <span className="field-label">Status</span>
        <div className="chips">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={'chip' + (form.status === status ? ' on' : '')}
              onClick={() => set('status', status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {!prefs.hideMoney && (
        <div className="field">
          <span className="field-label">Money</span>
          <div className="row-3">
            <MoneyInput label="Fee" value={form.fee} onChange={(v) => set('fee', v)} />
            <MoneyInput label="Travel" value={form.travel} onChange={(v) => set('travel', v)} />
            <MoneyInput label="Food" value={form.food} onChange={(v) => set('food', v)} />
          </div>
          <div className="total-line">
            <span>Total</span>
            <span className="amount">{rupees(total)}</span>
          </div>
        </div>
      )}

      <div className="btn-row">
        <button type="button" className="btn" onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary btn-block">
          Save booking
        </button>
      </div>
    </form>
  )
}

function MoneyInput({ label, value, onChange }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <input
        className="input"
        type="number"
        inputMode="numeric"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
      />
    </div>
  )
}
