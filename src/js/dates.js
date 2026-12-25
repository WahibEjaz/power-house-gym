// Lahore is where the gym is, so "today" is today in Lahore
const parts = at => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at).map(({ type, value }) => [type, value]))

const DAY = 86400000
export const key = at => { const { year, month, day } = parts(at); return `${year}${month}${day}` }
export const weekday = at => { const { year, month, day } = parts(at); return new Date(Date.UTC(year, month - 1, day)).getUTCDay() || 7 }
export const clock = at => { const { hour, minute } = parts(at); return `${hour}:${minute}` }

// The next time this class happens, today included if it has not started
export function nextTime({ day, time }, now = Date.now()) {
  let ahead = (day - weekday(now) + 7) % 7
  if (!ahead && time <= clock(now)) ahead = 7
  const at = now + ahead * DAY
  return { date: key(at), label: ahead === 0 ? 'Today' : ahead === 1 ? 'Tomorrow' : short(at), at }
}
export const short = at => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', weekday: 'short', day: 'numeric', month: 'short' }).format(at)
export const fromKey = date => Date.UTC(date.slice(0, 4), date.slice(4, 6) - 1, date.slice(6), 7)
export const long = at => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'long', year: 'numeric' }).format(at)
