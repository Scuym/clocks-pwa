import { useEffect, useSyncExternalStore } from 'react'
import { chime, unlockSound } from './sound.ts'
import { getSettings } from './store.ts'
import { parseTimer, remaining, tick, type Timer } from './timer.ts'

const KEY = 'clocks-timer'
/** Past this delay the app was in the background: ringing on return would be confusing. */
const LATE = 10_000

const listeners = new Set<() => void>()
let timer = parseTimer(localStorage.getItem(KEY))

/** Applies one of the functions of timer.ts, e.g. `changeTimer(skip)`. */
export const changeTimer = (change: (timer: Timer, now: number) => Timer) => {
  const next = change(timer, Date.now())
  if (next === timer) return
  timer = next
  try {
    localStorage.setItem(KEY, JSON.stringify(timer))
  } catch {
    // Storage full or blocked: the timer still runs until the app closes.
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export const useTimer = () => useSyncExternalStore(subscribe, () => timer)

const subscribeToSeconds = (listener: () => void) => {
  const unsubscribe = subscribe(listener)
  const id = setInterval(listener, 250)
  return () => {
    unsubscribe()
    clearInterval(id)
  }
}
/** Time left, in ms rounded up to a second, so it re-renders once per second. */
export const useTimeLeft = () =>
  useSyncExternalStore(subscribeToSeconds, () => Math.ceil(remaining(timer, Date.now()) / 1000) * 1000)

/** Moves the timer from phase to phase, on every screen of the app. Mount once. */
export const useTimerEngine = () => {
  useEffect(() => {
    const check = () => {
      const { phase, endAt } = timer
      const next = tick(timer, Date.now())
      if (next === timer) return
      changeTimer(() => next)
      if (getSettings().sound && Date.now() - endAt < LATE) chime(phase === 'work' ? 'work' : 'rest')
    }
    // iOS only allows sound after a tap, and forgets it when the app reloads.
    const unlock = () => {
      if (timer.status !== 'off' && getSettings().sound) unlockSound()
    }
    check()
    const id = setInterval(check, 250)
    document.addEventListener('visibilitychange', check)
    document.addEventListener('click', unlock)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
      document.removeEventListener('click', unlock)
    }
  }, [])
}
