import { ClockFace } from '../components/ClockFace.tsx'
import { Icon } from '../components/Icon.tsx'
import { open } from '../lib/route.ts'
import { useAppState } from '../lib/store.ts'

export const Gallery = ({ onSettings }: { onSettings: () => void }) => (
  <main className="screen">
    <header className="bar">
      <h1 className="brand"><img src="icon-192.png" alt="" />Horloges</h1>
      <button className="plain" onClick={onSettings} aria-label="Réglages"><Icon name="gear" /></button>
    </header>
    <div className="gallery">
      {useAppState().clocks.map((clock, i) => (
        <button key={clock.id} className="tile" onClick={() => open(`#/edit/${clock.id}`)} aria-label={`Horloge ${i + 1}`}>
          <ClockFace clock={clock} />
        </button>
      ))}
    </div>
  </main>
)
