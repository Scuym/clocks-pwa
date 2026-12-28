import { useEffect } from 'react'

/**
 * Keeps the screen on while mounted. iOS drops the lock whenever the app goes to
 * the background, so it is requested again on return, on tap, and periodically.
 */
export const useWakeLock = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let pending = false
    let active = true
    const request = async () => {
      if (pending || document.visibilityState !== 'visible' || (lock && !lock.released)) return
      pending = true
      try {
        lock = await navigator.wakeLock.request('screen')
        if (!active) await lock.release()
      } catch {
        lock = null // Refused (low battery, no tap yet): the next attempt may succeed.
      } finally {
        pending = false
      }
    }
    request()
    document.addEventListener('visibilitychange', request)
    document.addEventListener('pointerup', request)
    const id = setInterval(request, 30_000)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', request)
      document.removeEventListener('pointerup', request)
      clearInterval(id)
      lock?.release().catch(() => {})
    }
  }, [enabled])
}
