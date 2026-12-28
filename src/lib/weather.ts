import { useEffect, useState } from 'react'
import type { City } from './store.ts'

// Open-Meteo: free for personal use, no account or key.

const REFRESH = 30 * 60_000
const TOO_OLD = 3 * 60 * 60_000
const KEY = 'clocks-weather'

interface Reading {
  place: string
  celsius: number
  at: number
}

const placeOf = (city: City) => `${city.latitude},${city.longitude}`

const readCache = (): Reading | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

export const formatTemperature = (celsius: number, fahrenheit: boolean) => {
  // `|| 0` turns -0 into 0.
  const degrees = Math.round(fahrenheit ? celsius * 1.8 + 32 : celsius) || 0
  return `${degrees}°`
}

export const searchCity = async (name: string, signal?: AbortSignal): Promise<(City & { region: string })[]> => {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.search = new URLSearchParams({ name, count: '5', language: 'fr' }).toString()
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Geocoding failed: ${response.status}`)
  const { results = [] } = await response.json()
  return results.map((r: { name: string; latitude: number; longitude: number; admin1?: string; country?: string }) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    region: [r.admin1, r.country].filter(Boolean).join(', '),
  }))
}

const fetchReading = async (city: City): Promise<Reading> => {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m',
  }).toString()
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Weather failed: ${response.status}`)
  const celsius = (await response.json()).current?.temperature_2m
  if (typeof celsius !== 'number') throw new Error('Weather failed: no temperature')
  return { place: placeOf(city), celsius, at: Date.now() }
}

/** Temperature in the chosen city, or null when there is no city or no recent reading. */
export const useTemperature = (city: City | null) => {
  const [reading, setReading] = useState(readCache)
  useEffect(() => {
    if (!city) return
    let active = true
    let busy = false
    const refresh = async () => {
      const cached = readCache()
      const fresh = cached?.place === placeOf(city) && Date.now() - cached.at < REFRESH
      if (fresh || busy || document.visibilityState !== 'visible') return
      busy = true
      try {
        const next = await fetchReading(city)
        if (!active) return
        localStorage.setItem(KEY, JSON.stringify(next))
        setReading(next)
      } catch {
        // Offline: keep the last reading until it is too old.
      } finally {
        busy = false
      }
    }
    refresh()
    const id = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [city])
  if (!city || reading?.place !== placeOf(city) || Date.now() - reading.at > TOO_OLD) return null
  return reading.celsius
}
