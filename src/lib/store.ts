import { useSyncExternalStore } from 'react'
import { backgrounds } from '../backgrounds/index.ts'
import { layoutIds, type LayoutId } from '../layouts/ids.ts'
import { fonts, type FontId } from './fonts.ts'

export interface Clock {
  id: string
  background: string
  layout: LayoutId
  font: FontId
  color: string
}
export interface City {
  name: string
  latitude: number
  longitude: number
}
export interface Settings {
  use24h: boolean
  keepAwake: boolean
  fahrenheit: boolean
  city: City | null
}
export interface State {
  clocks: Clock[]
  settings: Settings
}

const clock = (id: string, background: string, layout: LayoutId, color = '#ffffff'): Clock => ({
  id, background, layout, font: 'default', color,
})

export const defaults: State = {
  clocks: [
    clock('1', 'waves', 'standard'),
    clock('2', 'fringe', 'sentence'),
    clock('3', 'glass', 'card'),
    clock('4', 'ribbon', 'minimal', '#8f8a84'),
    clock('5', 'sweep', 'analog-details'),
    clock('6', 'plane', 'analog'),
  ],
  settings: { use24h: true, keepAwake: true, fahrenheit: false, city: null },
}

const isCity = (c: Partial<City> | null | undefined): c is City =>
  typeof c?.name === 'string' && Number.isFinite(c.latitude) && Number.isFinite(c.longitude)

/** Reads a save, replacing anything missing or no longer known with its default. */
export const parseState = (json: string | null): State => {
  try {
    const saved = JSON.parse(json ?? '') as Partial<State>
    const savedClocks = Array.isArray(saved.clocks) ? saved.clocks : []
    const s: Partial<Settings> = saved.settings ?? {}
    const flag = (key: 'use24h' | 'keepAwake' | 'fahrenheit') =>
      typeof s[key] === 'boolean' ? s[key] : defaults.settings[key]
    return {
      clocks: defaults.clocks.map((base) => {
        const c = savedClocks.find((item) => item?.id === base.id)
        if (!c) return base
        return {
          id: base.id,
          background: backgrounds.some((b) => b.id === c.background) ? c.background : base.background,
          layout: layoutIds.includes(c.layout) ? c.layout : base.layout,
          font: fonts.some((f) => f.id === c.font) ? c.font : base.font,
          color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : base.color,
        }
      }),
      settings: {
        use24h: flag('use24h'),
        keepAwake: flag('keepAwake'),
        fahrenheit: flag('fahrenheit'),
        city: isCity(s.city) ? s.city : null,
      },
    }
  } catch {
    return defaults
  }
}

const KEY = 'clocks'
const listeners = new Set<() => void>()
let state = parseState(typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY))

const set = (next: State) => {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked: the change still applies until the app closes.
  }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useAppState = () => useSyncExternalStore(subscribe, () => state)

export const saveClock = (changed: Clock) =>
  set({ ...state, clocks: state.clocks.map((c) => (c.id === changed.id ? changed : c)) })

export const updateSettings = (changes: Partial<Settings>) =>
  set({ ...state, settings: { ...state.settings, ...changes } })
