import { useRef, useState } from 'react'
import TopBar from '../components/TopBar.jsx'
import Icon from '../components/Icon.jsx'
import SyncPanel from '../components/SyncPanel.jsx'
import { useAccount } from '../components/AuthGate.jsx'
import { useBookings } from '../store.jsx'
import { emptyChecklist, makeBooking } from '../lib/booking.js'
import { makeSampleBookings } from '../lib/sample.js'
import { bookingsToCsv } from '../lib/csv.js'
import { downloadFile } from '../lib/download.js'
import { todayStr } from '../lib/format.js'

export default function Settings() {
  const { bookings, replaceAll, prefs, setPref } = useBookings()
  const synced = Boolean(useAccount())
  const fileInput = useRef(null)
  const [flash, setFlash] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  function say(text, bad = false) {
    setFlash({ text, bad })
    setTimeout(() => setFlash(null), 5000)
  }

  function exportJson() {
    const payload = {
      app: 'shootlog',
      version: 1,
      exportedAt: new Date().toISOString(),
      bookings,
    }
    downloadFile(`shootlog_backup_${todayStr()}.json`, JSON.stringify(payload, null, 2), 'application/json')
    say(`Saved a backup of ${bookings.length} bookings.`)
  }

  function exportCsv() {
    if (bookings.length === 0) {
      say('Nothing to export yet.', true)
      return
    }
    downloadFile(`shootlog_bookings_${todayStr()}.csv`, bookingsToCsv(bookings), 'text/csv')
    say('Saved the spreadsheet file.')
  }

  function loadSamples() {
    const samples = makeSampleBookings()
    replaceAll(samples)
    say(`Added ${samples.length} made up bookings to play with.`)
  }

  function clearAll() {
    replaceAll([])
    setConfirmClear(false)
    say('Cleared. The app is empty again.')
  }

  function pickFile() {
    fileInput.current?.click()
  }

  async function onFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const list = Array.isArray(parsed) ? parsed : parsed?.bookings
      if (!Array.isArray(list)) throw new Error('no bookings in that file')
      const ok = window.confirm(
        `This will replace everything in the app with ${list.length} bookings from the file. Carry on?`,
      )
      if (!ok) return
      replaceAll(list.map(tidy))
      say(`Brought back ${list.length} bookings.`)
    } catch {
      say('That file did not look like a ShootLog backup.', true)
    }
  }

  return (
    <div className="screen">
      <TopBar title="Settings" back />

      <SyncPanel />

      <div className="card">
        <div className="card-title">Backup</div>
        <p className="hint" style={{ margin: '0 0 12px' }}>
          {synced
            ? 'Your bookings live in this browser and in your account, so your devices keep each other up to date. The JSON file is the copy that needs neither, so save it somewhere else now and then.'
            : 'Everything lives in this browser only. The JSON file is your one safety net, so save it somewhere else now and then.'}
        </p>
        <button className="setting-row" onClick={exportJson}>
          <span className="mark">
            <Icon name="download" size={20} />
          </span>
          <span className="what">
            <div className="title">Save a backup</div>
            <div className="sub">All {bookings.length} bookings as a JSON file</div>
          </span>
          <Icon name="right" size={18} />
        </button>
        <button className="setting-row" onClick={pickFile}>
          <span className="mark">
            <Icon name="upload" size={20} />
          </span>
          <span className="what">
            <div className="title">Bring a backup back</div>
            <div className="sub">Replaces what is in the app now</div>
          </span>
          <Icon name="right" size={18} />
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          onChange={onFile}
          style={{ display: 'none' }}
        />
      </div>

      <div className="card">
        <div className="card-title">Export</div>
        <button className="setting-row" onClick={exportCsv}>
          <span className="mark">
            <Icon name="list" size={20} />
          </span>
          <span className="what">
            <div className="title">Bookings as a spreadsheet</div>
            <div className="sub">CSV you can open in Excel or Sheets</div>
          </span>
          <Icon name="right" size={18} />
        </button>
      </div>

      <div className="card">
        <div className="card-title">This device</div>
        {bookings.length === 0 ? (
          <button className="setting-row" onClick={loadSamples}>
            <span className="mark">
              <Icon name="plus" size={20} />
            </span>
            <span className="what">
              <div className="title">Load example bookings</div>
              <div className="sub">Eight made up shoots, so you can see how it all looks</div>
            </span>
            <Icon name="right" size={18} />
          </button>
        ) : confirmClear ? (
          <>
            <p className="hint" style={{ margin: '0 0 12px' }}>
              This wipes all {bookings.length} bookings from this browser. Save a backup first if you want them back.
            </p>
            <div className="btn-row" style={{ marginTop: 0 }}>
              <button className="btn btn-block" onClick={() => setConfirmClear(false)}>
                Keep them
              </button>
              <button className="btn btn-block btn-danger" onClick={clearAll}>
                Clear everything
              </button>
            </div>
          </>
        ) : (
          <button className="setting-row" onClick={() => setConfirmClear(true)}>
            <span className="mark">
              <Icon name="trash" size={20} />
            </span>
            <span className="what">
              <div className="title">Start fresh</div>
              <div className="sub">Removes all {bookings.length} bookings from this browser</div>
            </span>
            <Icon name="right" size={18} />
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-title">Privacy</div>
        <button
          className="setting-row"
          onClick={() => setPref('hideMoney', !prefs.hideMoney)}
          aria-pressed={prefs.hideMoney}
        >
          <span className="what">
            <div className="title">Hide money</div>
            <div className="sub">
              Takes every amount out of the app, so nothing shows if someone looks over your
              shoulder. The numbers are kept, not deleted.
            </div>
          </span>
          <span className={'switch' + (prefs.hideMoney ? ' on' : '')}>
            <span className="knob" />
          </span>
        </button>
      </div>

      {flash && <div className={'flash' + (flash.bad ? ' bad' : '')}>{flash.text}</div>}

      <p className="about">
        ShootLog reads and writes this browser first, so it works with no signal.
        <br />
        {synced
          ? 'Your account holds the copy that travels between your devices.'
          : 'Clearing site data wipes it, so keep a backup.'}
      </p>
    </div>
  )
}

function tidy(entry) {
  const booking = makeBooking(entry || {})
  booking.checklist = { ...emptyChecklist(), ...(entry?.checklist || {}) }
  return booking
}
