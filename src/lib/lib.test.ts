import { describe, expect, it } from 'vitest'
import { parseRoute } from './route.ts'
import { defaults, parseState } from './store.ts'
import { clockTime, handAngles } from './time.ts'
import { formatTemperature } from './weather.ts'

const at = (hours: number, minutes: number) => new Date(2026, 11, 28, hours, minutes)

describe('time', () => {
  it('formats 24-hour time', () => {
    expect(clockTime(at(9, 5), true)).toEqual({ time: '09:05', suffix: '' })
  })
  it('formats midnight and noon in 12-hour time', () => {
    expect(clockTime(at(0, 7), false)).toEqual({ time: '12:07', suffix: 'AM' })
    expect(clockTime(at(12, 0), false)).toEqual({ time: '12:00', suffix: 'PM' })
    expect(clockTime(at(15, 30), false)).toEqual({ time: '3:30', suffix: 'PM' })
  })
  it('moves the hour hand between hours', () => {
    expect(handAngles(at(15, 30))).toEqual({ hour: 105, minute: 180 })
  })
})

describe('saved state', () => {
  it('falls back to the defaults when missing or corrupt', () => {
    for (const json of [null, '', 'nope', 'null', '[]', '{"clocks":5}']) expect(parseState(json)).toEqual(defaults)
  })
  it('round-trips', () => {
    const state = structuredClone(defaults)
    state.clocks[0].layout = 'card'
    state.settings.city = { name: 'Paris', latitude: 48.85, longitude: 2.35 }
    expect(parseState(JSON.stringify(state))).toEqual(state)
  })
  it('replaces only the values it does not recognise', () => {
    const saved = structuredClone(defaults) as any
    saved.clocks[0] = { id: '1', background: 'removed', layout: 'analog', font: 'gone', color: 'url(x)' }
    saved.clocks[1] = null
    saved.settings = { use24h: false, city: { name: 'Nowhere' } }
    const state = parseState(JSON.stringify(saved))
    expect(state.clocks[0]).toEqual({ ...defaults.clocks[0], layout: 'analog' })
    expect(state.clocks[1]).toEqual(defaults.clocks[1])
    expect(state.settings).toEqual({ ...defaults.settings, use24h: false })
  })
})

describe('saved presets', () => {
  const presetsOf = (settings: object) => parseState(JSON.stringify({ ...defaults, settings })).settings.presets
  it('adds the defaults to saves made before the Pomodoro existed', () => {
    expect(presetsOf({ use24h: true })).toEqual(defaults.settings.presets)
  })
  it('drops invalid ones, and is never empty', () => {
    expect(presetsOf({ presets: [{ work: 30, rest: 5 }, { work: 0, rest: 5 }, null] })).toEqual([{ work: 30, rest: 5 }])
    expect(presetsOf({ presets: [] })).toEqual(defaults.settings.presets)
  })
})

describe('routes', () => {
  it('reads the screen and clock', () => {
    expect(parseRoute('#/show/3')).toEqual({ screen: 'show', id: '3' })
    expect(parseRoute('')).toEqual({ screen: 'gallery' })
    expect(parseRoute('#/other/3')).toEqual({ screen: 'gallery' })
  })
})

describe('temperature', () => {
  it('converts and never shows -0', () => {
    expect(formatTemperature(11.4, false)).toBe('11°')
    expect(formatTemperature(10, true)).toBe('50°')
    expect(formatTemperature(-0.3, false)).toBe('0°')
  })
})
