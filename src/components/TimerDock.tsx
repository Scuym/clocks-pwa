import type { MouseEvent } from 'react'
import { useAppState } from '../lib/store.ts'
import { formatLeft, pause, resume, SESSIONS, skip, startPreset, stop } from '../lib/timer.ts'
import { changeTimer, useTimeLeft, useTimer } from '../lib/timerStore.ts'
import { Icon } from './Icon.tsx'

/** The Pomodoro over a full-screen clock: presets when unused, else a small countdown. */
export const TimerDock = ({ controls, onUse }: { controls: boolean; onUse: () => void }) => {
  const { presets } = useAppState().settings
  const timer = useTimer()
  const left = useTimeLeft()
  // Taps here must not also toggle the controls of the screen underneath.
  const onClick = (event: MouseEvent) => {
    event.stopPropagation()
    onUse()
  }

  if (timer.status === 'off') {
    return (
      <div className="dock presets" inert={!controls} onClick={onClick} role="group" aria-label="Pomodoro">
        {presets.map((preset) => (
          <button
            key={`${preset.work}-${preset.rest}`} className="chip"
            aria-label={`Démarrer ${preset.work} min de travail, ${preset.rest} min de pause`}
            onClick={() => changeTimer((t, now) => startPreset(t, preset, now))}
          >
            {preset.work} min
          </button>
        ))}
      </div>
    )
  }

  const running = timer.status === 'running'
  const label = timer.phase === 'work' ? `Travail ${timer.session}/${SESSIONS}` : timer.phase === 'short' ? 'Pause' : 'Longue pause'
  return (
    <div className="dock" onClick={onClick} role="group" aria-label="Pomodoro">
      {controls && (
        <button className="chip square" aria-label="Arrêter" onClick={() => changeTimer(stop)}><Icon name="stop" /></button>
      )}
      <div className={`countdown ${timer.status}`}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="8" opacity="0.3" />
          <circle cx="10" cy="10" r="8" pathLength="1" strokeDasharray={`${left / timer.duration} 1`} transform="rotate(-90 10 10)" />
        </svg>
        <span role="timer">{formatLeft(left)}</span>
        <small>{label}</small>
      </div>
      {(controls || !running) && (
        <button
          className="chip square" aria-label={running ? 'Mettre en pause' : 'Démarrer'}
          onClick={() => changeTimer(running ? pause : resume)}
        >
          <Icon name={running ? 'pause' : 'play'} />
        </button>
      )}
      {controls && (
        <button className="chip square" aria-label="Passer à la suite" onClick={() => changeTimer(skip)}><Icon name="skip" /></button>
      )}
    </div>
  )
}
