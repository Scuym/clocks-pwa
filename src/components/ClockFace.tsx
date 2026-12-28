import { useEffect, useRef, type ReactNode } from 'react'
import { layouts } from '../layouts/index.tsx'
import { findFont } from '../lib/fonts.ts'
import { attachBackground } from '../lib/renderer.ts'
import { useAppState, type Clock } from '../lib/store.ts'
import { useNow } from '../lib/time.ts'
import { formatTemperature, useTemperature } from '../lib/weather.ts'

export const Background = ({ id }: { id: string }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => attachBackground(canvas.current!, id), [id])
  return <canvas ref={canvas} className="background" aria-hidden="true" />
}

/** A clock at any size, from thumbnail to full screen: everything in it scales with its box. */
export const ClockFace = ({ clock, children }: { clock: Clock; children?: ReactNode }) => {
  const { use24h, fahrenheit, city } = useAppState().settings
  const now = useNow()
  const celsius = useTemperature(city)
  const { Component } = layouts[clock.layout]
  return (
    <div className="face">
      <Background id={clock.background} />
      <div className={`layout layout-${clock.layout}`} style={{ color: clock.color, fontFamily: findFont(clock.font).family }}>
        <Component
          now={now}
          use24h={use24h}
          temperature={celsius === null ? null : formatTemperature(celsius, fahrenheit)}
          city={city?.name ?? null}
        />
        {children}
      </div>
    </div>
  )
}
