// Fonts built into iOS: nothing to download, and they work offline.
// Other systems fall back to a similar family.
export const fonts = [
  { id: 'default', name: 'Par défaut', family: '-apple-system, "Segoe UI Variable Display", "Segoe UI", sans-serif' },
  { id: 'rounded', name: 'Arrondie', family: 'ui-rounded, "Arial Rounded MT Bold", sans-serif' },
  { id: 'serif', name: 'Serif', family: 'ui-serif, "Iowan Old Style", Georgia, serif' },
  { id: 'mono', name: 'Mono', family: 'ui-monospace, Consolas, monospace' },
] as const

export type FontId = (typeof fonts)[number]['id']

export const findFont = (id: FontId) => fonts.find((f) => f.id === id) ?? fonts[0]
