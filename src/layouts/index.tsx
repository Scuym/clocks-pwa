import type { ComponentType } from 'react'
import { clockTime, handAngles, longDate, numericDate, shortDate, weekday } from '../lib/time.ts'
import type { LayoutId } from './ids.ts'

export interface LayoutProps {
  now: Date
  use24h: boolean
  /** Already formatted, e.g. "11°". Null when no city is set. */
  temperature: string | null
  city: string | null
}

const Standard = ({ now, use24h, temperature, city }: LayoutProps) => (
  <>
    <div className="glass standard-time">{clockTime(now, use24h).time}</div>
    <span className="corner top left">{numericDate(now)}</span>
    <span className="corner top right">{temperature}</span>
    <span className="corner bottom left caps">{city}</span>
    <span className="corner bottom right caps">{weekday(now)}</span>
  </>
)

const Dial = ({ now }: { now: Date }) => {
  const { hour, minute } = handAngles(now)
  return (
    <div className="glass dial">
      <svg viewBox="-50 -50 100 100" stroke="currentColor" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} y1="-43.5" y2="-38.5" strokeWidth="1.7" strokeLinecap="butt" transform={`rotate(${i * 30})`} />
        ))}
        <line y1="0" y2="-17" strokeWidth="4" opacity="0.8" transform={`rotate(${hour})`} />
        <line y1="0" y2="-29" strokeWidth="4" transform={`rotate(${minute})`} />
      </svg>
    </div>
  )
}

const Analog = ({ now }: LayoutProps) => <Dial now={now} />

const AnalogDetails = ({ now, use24h }: LayoutProps) => (
  <div className="analog-details">
    <span><span className="glass pill">{clockTime(now, use24h).time}</span></span>
    <Dial now={now} />
    <span><span className="glass pill">{shortDate(now)}</span></span>
  </div>
)

const Sentence = ({ now, use24h }: LayoutProps) => {
  const { time, suffix } = clockTime(now, use24h)
  const day = weekday(now)
  return (
    <p className="sentence">
      {day[0].toUpperCase() + day.slice(1)} {longDate(now)} à {time}{suffix && ` ${suffix}`}
    </p>
  )
}

const Card = ({ now, use24h, temperature }: LayoutProps) => (
  <div className="glass card-face">
    <div className="card-details">
      <span>{temperature}</span>
      <span>{weekday(now)}<br />{longDate(now)}</span>
    </div>
    <div className="card-time">{clockTime(now, use24h).time}</div>
  </div>
)

const Minimal = ({ now, use24h, temperature }: LayoutProps) => {
  const { time, suffix } = clockTime(now, use24h)
  return (
    <>
      <div className="corner top right caps minimal-details">
        {temperature && <span>{temperature}</span>}
        <span>{shortDate(now)}</span>
        <span>{weekday(now)}</span>
      </div>
      <div className="corner bottom right minimal-time">{time}{suffix && <sup>{suffix}</sup>}</div>
    </>
  )
}

/** To add a layout: add its id in ids.ts, its component above, and its entry here. */
export const layouts: Record<LayoutId, { name: string; Component: ComponentType<LayoutProps> }> = {
  standard: { name: 'Par défaut', Component: Standard },
  'analog-details': { name: 'Analogique 2.0', Component: AnalogDetails },
  analog: { name: 'Analogique', Component: Analog },
  sentence: { name: 'Phrase', Component: Sentence },
  card: { name: 'Carte', Component: Card },
  minimal: { name: 'Minimal', Component: Minimal },
}
