import { useSyncExternalStore } from 'react'

// Hash routes work on any static host, and make every clock openable by URL.
export type Route = { screen: 'gallery' } | { screen: 'edit' | 'show'; id: string }

export const parseRoute = (hash: string): Route => {
  const [, screen, id] = hash.match(/^#\/(edit|show)\/([^/]+)$/) ?? []
  return screen ? { screen: screen as 'edit' | 'show', id } : { screen: 'gallery' }
}

const subscribe = (listener: () => void) => {
  addEventListener('hashchange', listener)
  return () => removeEventListener('hashchange', listener)
}

export const useRoute = () => parseRoute(useSyncExternalStore(subscribe, () => location.hash))

let opened = 0
export const open = (hash: string) => {
  opened++
  location.hash = hash
}
/** Goes back, or to `fallback` when the app was opened directly on this screen. */
export const back = (fallback: string) => {
  if (opened > 0) {
    opened--
    history.back()
  } else {
    location.replace(fallback)
  }
}
