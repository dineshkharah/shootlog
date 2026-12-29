import { HashRouter, Routes, Route } from 'react-router-dom'
import { BookingsProvider } from './store.jsx'
import AuthGate from './components/AuthGate.jsx'
import BottomNav from './components/BottomNav.jsx'
import SyncAgent from './components/SyncAgent.jsx'
import Home from './pages/Home.jsx'
import Bookings from './pages/Bookings.jsx'
import NewBooking from './pages/NewBooking.jsx'
import BookingDetail from './pages/BookingDetail.jsx'
import Money from './pages/Money.jsx'
import Learnings from './pages/Learnings.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <BookingsProvider>
      <HashRouter>
        <SyncAgent />
        <AuthGate>
          <div className="app">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/new" element={<NewBooking />} />
              <Route path="/booking/:id" element={<BookingDetail />} />
              <Route path="/money" element={<Money />} />
              <Route path="/learnings" element={<Learnings />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
            <BottomNav />
          </div>
        </AuthGate>
      </HashRouter>
    </BookingsProvider>
  )
}
