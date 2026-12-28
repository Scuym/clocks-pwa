// Pomodoro logic, ported from pomodoro-pwa. No browser dependency: every
// function takes a timer and the current time, and returns a new timer.
//
// iOS suspends JavaScript in the background, so we store when the phase ends
// and derive the time left from it, instead of counting down.

const MINUTE = 60_000
export const SESSIONS = 4
/** The long break, after the last session, lasts this many short breaks. */
const LONG_BREAK = 3

/** Durations in minutes. */
export interface Preset {
  work: number
  rest: number
}
export type Phase = 'work' | 'short' | 'long'
export interface Timer extends Preset {
  /** off: not in use. ready: the phase waits for a tap to start. */
  status: 'off' | 'ready' | 'running' | 'paused'
  phase: Phase
  /** 1 to SESSIONS. */
  session: number
  duration: number
  left: number
  endAt: number
  /** Work sessions finished since the app was installed. Skipped ones do not count. */
  completed: number
}

const minutes = ({ work, rest }: Preset, phase: Phase) =>
  phase === 'work' ? work : phase === 'short' ? rest : rest * LONG_BREAK

const enter = (timer: Timer, phase: Phase, session: number): Timer => {
  const duration = minutes(timer, phase) * MINUTE
  return { ...timer, status: 'ready', phase, session, duration, left: duration, endAt: 0 }
}

export const createTimer = (completed = 0): Timer => ({
  work: 25, rest: 5, status: 'off', phase: 'work', session: 1,
  duration: 25 * MINUTE, left: 25 * MINUTE, endAt: 0, completed,
})

export const remaining = (timer: Timer, now: number) =>
  timer.status === 'running' ? Math.max(0, timer.endAt - now) : timer.left

export const resume = (timer: Timer, now: number): Timer =>
  timer.status === 'ready' || timer.status === 'paused'
    ? { ...timer, status: 'running', endAt: now + timer.left }
    : timer

export const pause = (timer: Timer, now: number): Timer =>
  timer.status === 'running' ? { ...timer, status: 'paused', left: remaining(timer, now), endAt: 0 } : timer

export const startPreset = (timer: Timer, { work, rest }: Preset, now: number): Timer =>
  resume(enter({ ...timer, work, rest }, 'work', 1), now)

export const skip = (timer: Timer): Timer => {
  if (timer.phase === 'work') return enter(timer, timer.session === SESSIONS ? 'long' : 'short', timer.session)
  return enter(timer, 'work', timer.phase === 'long' ? 1 : timer.session + 1)
}

export const stop = (timer: Timer): Timer => createTimer(timer.completed)

/** Call regularly: moves to the next phase once the time is up. */
export const tick = (timer: Timer, now: number): Timer => {
  if (timer.status !== 'running' || now < timer.endAt) return timer
  return { ...skip(timer), completed: timer.completed + (timer.phase === 'work' ? 1 : 0) }
}

/** "24:59". Rounds up, so a phase shows its full duration first and 00:00 only at the end. */
export const formatLeft = (milliseconds: number) => {
  const seconds = Math.ceil(milliseconds / 1000)
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
}

const inRange = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= max
export const isPreset = (p: Partial<Preset> | null | undefined): p is Preset =>
  inRange(p?.work, 180) && inRange(p?.rest, 60)

export const parseTimer = (json: string | null): Timer => {
  try {
    const t = JSON.parse(json ?? '') as Timer
    const completed = Number.isInteger(t.completed) && t.completed >= 0 ? t.completed : 0
    const valid =
      isPreset(t) && inRange(t.session, SESSIONS) &&
      ['ready', 'running', 'paused'].includes(t.status) && ['work', 'short', 'long'].includes(t.phase) &&
      t.duration === minutes(t, t.phase) * MINUTE && t.left >= 0 && t.left <= t.duration && Number.isFinite(t.endAt)
    return valid ? { ...t, completed } : createTimer(completed)
  } catch {
    return createTimer()
  }
}
