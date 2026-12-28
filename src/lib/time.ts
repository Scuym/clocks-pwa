import { useSyncExternalStore } from 'react'

const locale = 'fr-FR'
const part = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(locale, options)
  return (now: Date) => format.format(now)
}

export const weekday = part({ weekday: 'long' })
export const numericDate = part({ day: '2-digit', month: '2-digit', year: 'numeric' })
export const longDate = part({ day: 'numeric', month: 'long' })
export const shortDate = part({ day: 'numeric', month: 'short' })

/** "14:05", or "2:05" with `suffix` "PM" in 12-hour mode. */
export const clockTime = (now: Date, use24h: boolean) => {
  const hours = now.getHours()
  const minutes = String(now.getMinutes()).padStart(2, '0')
  if (use24h) return { time: `${String(hours).padStart(2, '0')}:${minutes}`, suffix: '' }
  return { time: `${hours % 12 || 12}:${minutes}`, suffix: hours < 12 ? 'AM' : 'PM' }
}

/** Hand rotations, in degrees. */
export const handAngles = (now: Date) => {
  const minute = now.getMinutes() * 6
  return { minute, hour: (now.getHours() % 12) * 30 + minute / 12 }
}

const MINUTE = 60_000
const currentMinute = () => Math.floor(Date.now() / MINUTE)

// Checked every second rather than scheduled a minute ahead: iOS suspends
// timers in the background, and the clock must be right as soon as it returns.
const everySecond = (check: () => void) => {
  const id = setInterval(check, 1000)
  document.addEventListener('visibilitychange', check)
  return () => {
    clearInterval(id)
    document.removeEventListener('visibilitychange', check)
  }
}

/** The current time; re-renders only when the minute changes. */
export const useNow = () => new Date(useSyncExternalStore(everySecond, currentMinute) * MINUTE)
