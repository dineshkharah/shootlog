import { makeBooking } from './booking.js'
import { toKey } from './format.js'

function dayFromNow(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return toKey(date)
}

const SAMPLES = [
  {
    offset: 0,
    brideName: 'Aisha Khan',
    artist: 'Riya Mehta',
    eventTypes: ['Wedding'],
    callTime: '06:30',
    venueName: 'Taj Lands End',
    area: 'Bandra',
    status: 'Confirmed',
    fee: 18000,
    travel: 1200,
    food: 400,
    checklist: { confirmedDate: true, confirmedVenue: true, gotBrief: true, travelSorted: true },
  },
  {
    offset: 5,
    brideName: 'Meher Kapoor',
    artist: 'Riya Mehta',
    eventTypes: ['Haldi'],
    callTime: '08:00',
    venueName: 'Family home',
    area: 'Andheri',
    status: 'Enquiry',
    fee: 9000,
    travel: 600,
    food: 0,
  },
  {
    offset: 13,
    brideName: 'Simran Bedi',
    artist: 'Kavya Nair',
    eventTypes: ['Engagement'],
    callTime: '16:00',
    venueName: 'Sofitel',
    area: 'BKC',
    status: 'Confirmed',
    fee: 14000,
    travel: 900,
    food: 300,
    checklist: { confirmedDate: true, confirmedVenue: true },
  },
  {
    offset: -4,
    brideName: 'Tanya Rao',
    artist: 'Kavya Nair',
    eventTypes: ['Mehendi'],
    callTime: '10:00',
    venueName: 'Garden banquet',
    area: 'Powai',
    status: 'Cancelled',
    fee: 0,
    travel: 0,
    food: 0,
  },
  {
    offset: -9,
    brideName: 'Nandini Shetty',
    artist: 'Kavya Nair',
    eventTypes: ['Reception'],
    callTime: '17:30',
    venueName: 'ITC Grand Central',
    area: 'Parel',
    status: 'Delivered',
    fee: 22000,
    travel: 1500,
    food: 500,
    received: 10000,
    footageNote: 'Google Drive link from her assistant',
    whatWorked: 'Got there an hour early and shot the whole getting ready sequence before the crowd came in.',
    doDifferently: 'Carry the second battery. Nearly ran out during the last set.',
    checklist: { confirmedDate: true, confirmedVenue: true, gotBrief: true, phoneCharged: true, storageFree: true, travelSorted: true },
  },
  {
    offset: -22,
    brideName: 'Ritika Jain',
    artist: 'Riya Mehta',
    eventTypes: ['Wedding'],
    callTime: '05:45',
    venueName: 'Royal Palms',
    area: 'Goregaon',
    status: 'Shot',
    fee: 20000,
    travel: 1800,
    food: 600,
    received: 0,
    footageNote: 'AirDrop, still waiting on the last two clips',
    doDifferently: 'Ask for the call time in writing. Waited forty minutes doing nothing.',
    checklist: { confirmedDate: true, confirmedVenue: true, gotBrief: true },
  },
  {
    offset: -38,
    brideName: 'Priya Desai',
    artist: 'Kavya Nair',
    eventTypes: ['Engagement'],
    callTime: '11:00',
    venueName: 'The Westin',
    area: 'Goregaon',
    status: 'Paid',
    fee: 12000,
    travel: 800,
    food: 300,
    received: 13100,
    paidVia: 'UPI',
    paidOnOffset: -33,
    footageNote: 'AirDrop on the spot',
    whatWorked: 'Window light near the dresser was perfect. No extra lights needed at all.',
    checklist: { confirmedDate: true, confirmedVenue: true, gotBrief: true, phoneCharged: true, storageFree: true, travelSorted: true },
  },
  {
    offset: -54,
    brideName: 'Fatima Sheikh',
    artist: 'Riya Mehta',
    eventTypes: ['Wedding', 'Reception'],
    callTime: '07:00',
    venueName: 'Grand Hyatt',
    area: 'Santacruz',
    status: 'Paid',
    fee: 19000,
    travel: 1400,
    food: 500,
    received: 20900,
    paidVia: 'Bank',
    paidOnOffset: -47,
    footageNote: 'Pen drive, handed over the same evening',
    whatWorked: 'Asked the artist for her shot list the night before. Made the whole morning calm.',
    doDifferently: 'Reach fifteen minutes earlier. Parking took longer than I thought.',
    checklist: { confirmedDate: true, confirmedVenue: true, gotBrief: true, phoneCharged: true, storageFree: true, travelSorted: true },
  },
]

export function makeSampleBookings() {
  return SAMPLES.map((sample) => {
    const { offset, paidOnOffset, ...rest } = sample
    return makeBooking({
      ...rest,
      date: dayFromNow(offset),
      paidOn: paidOnOffset === undefined ? '' : dayFromNow(paidOnOffset),
      payStatus: payStatusOf(rest),
    })
  })
}

function payStatusOf(sample) {
  const total = (sample.fee || 0) + (sample.travel || 0) + (sample.food || 0)
  const got = sample.received || 0
  if (total > 0 && got >= total) return 'Paid'
  if (got > 0) return 'Partial'
  return 'Unpaid'
}
