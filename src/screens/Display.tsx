import { useEffect, useState } from 'react'
import { ClockFace } from '../components/ClockFace.tsx'
import { Icon } from '../components/Icon.tsx'
import { TimerDock } from '../components/TimerDock.tsx'
import { back } from '../lib/route.ts'
import { useAppState, type Clock } from '../lib/store.ts'
import { useTimer } from '../lib/timerStore.ts'
import { useWakeLock } from '../lib/useWakeLock.ts'

/** The clock in full screen. The controls show at first and on tap, for a few seconds. */
export const Display = ({ clock }: { clock: Clock }) => {
  const [controls, setControls] = useState(true)
  const [uses, setUses] = useState(0)
  const close = () => back(`#/edit/${clock.id}`)
  const keepControls = () => {
    setControls(true)
    setUses((n) => n + 1)
  }
  useWakeLock(useAppState().settings.keepAwake)

  useEffect(() => {
    if (!controls) return
    const id = setTimeout(() => setControls(false), 5000)
    return () => clearTimeout(id)
  }, [controls, uses])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const className = ['display', controls && 'controls', useTimer().status !== 'off' && 'timing'].filter(Boolean).join(' ')
  return (
    <main className={className} onClick={() => setControls(!controls)}>
      <ClockFace clock={clock}><TimerDock controls={controls} onUse={keepControls} /></ClockFace>
      <button
        className="exit" aria-label="Fermer" onFocus={() => setControls(true)}
        onClick={(event) => { event.stopPropagation(); close() }}
      >
        <Icon name="close" />
      </button>
    </main>
  )
}
