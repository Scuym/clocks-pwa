import { useEffect, useState } from 'react'
import { ClockFace } from '../components/ClockFace.tsx'
import { Icon } from '../components/Icon.tsx'
import { back } from '../lib/route.ts'
import { useAppState, type Clock } from '../lib/store.ts'
import { useWakeLock } from '../lib/useWakeLock.ts'

/** The clock in full screen. A tap shows the close button for a few seconds. */
export const Display = ({ clock }: { clock: Clock }) => {
  const [controls, setControls] = useState(false)
  const close = () => back(`#/edit/${clock.id}`)
  useWakeLock(useAppState().settings.keepAwake)

  useEffect(() => {
    if (!controls) return
    const id = setTimeout(() => setControls(false), 4000)
    return () => clearTimeout(id)
  }, [controls])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <main className={controls ? 'display controls' : 'display'} onClick={() => setControls(!controls)}>
      <ClockFace clock={clock} />
      <button
        className="glass exit" aria-label="Fermer" onFocus={() => setControls(true)}
        onClick={(event) => { event.stopPropagation(); close() }}
      >
        <Icon name="close" />
      </button>
    </main>
  )
}
