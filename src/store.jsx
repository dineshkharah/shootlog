import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { loadBookings, saveBookings } from './lib/storage.js'

const BookingsContext = createContext(null)

export function BookingsProvider({ children }) {
  const [bookings, setBookings] = useState(loadBookings)

  useEffect(() => {
    saveBookings(bookings)
  }, [bookings])

  const value = useMemo(
    () => ({
      bookings,
      addBooking(booking) {
        setBookings((prev) => [...prev, booking])
      },
      updateBooking(id, patch) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        )
      },
      removeBooking(id) {
        setBookings((prev) => prev.filter((b) => b.id !== id))
      },
      replaceAll(list) {
        setBookings(Array.isArray(list) ? list : [])
      },
    }),
    [bookings],
  )

  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>
}

export function useBookings() {
  const context = useContext(BookingsContext)
  if (!context) throw new Error('useBookings needs a BookingsProvider above it')
  return context
}
