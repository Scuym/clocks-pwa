import { useEffect, useRef, useState, type ReactNode } from 'react'
import { backgrounds, findBackground } from '../backgrounds/index.ts'
import { ClockFace } from '../components/ClockFace.tsx'
import { Icon } from '../components/Icon.tsx'
import { layoutIds } from '../layouts/ids.ts'
import { layouts } from '../layouts/index.tsx'
import { findFont, fonts, type FontId } from '../lib/fonts.ts'
import { back, open } from '../lib/route.ts'
import { saveClock, type Clock } from '../lib/store.ts'

type Panel = 'background' | 'layout' | 'style'

const Sheet = ({ title, onClose, onSave, children }: {
  title: string
  onClose: () => void
  onSave: () => void
  children: ReactNode
}) => {
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement
    sheet.current?.focus()
    return () => {
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [])
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div
        ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
      >
        <div className="sheet-title">
          <h2>{title}</h2>
          <button className="round" onClick={onClose} aria-label="Annuler"><Icon name="close" /></button>
        </div>
        {children}
        <button className="wide" onClick={onSave}>Enregistrer</button>
      </div>
    </>
  )
}

const Choices = ({ options, selected, onPick }: {
  options: { id: string; name: string; clock: Clock }[]
  selected: string
  onPick: (id: string) => void
}) => {
  const current = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup.
    current.current?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [])
  return (
    <div className="choices">
      {options.map(({ id, name, clock }) => (
        <button
          key={id} ref={id === selected ? current : null} className="choice"
          aria-pressed={id === selected} onClick={() => onPick(id)}
        >
          <span className="thumb"><ClockFace clock={clock} /></span>
          {name}
        </button>
      ))}
    </div>
  )
}

export const Editor = ({ clock, onSettings }: { clock: Clock; onSettings: () => void }) => {
  const [draft, setDraft] = useState(clock)
  const [panel, setPanel] = useState<Panel | null>(null)
  const change = (changes: Partial<Clock>) => setDraft({ ...draft, ...changes })
  const cancel = () => {
    setDraft(clock)
    setPanel(null)
  }
  const save = () => {
    saveClock(draft)
    setPanel(null)
  }

  const rows = [
    { panel: 'background', icon: 'image', label: 'Arrière-plan', value: findBackground(draft.background).name },
    { panel: 'layout', icon: 'clock', label: 'Disposition', value: layouts[draft.layout].name },
    { panel: 'style', icon: 'text', label: 'Personnaliser', value: findFont(draft.font).name },
  ] as const

  return (
    <main className="screen editor">
      <header className="bar" inert={panel !== null}>
        <button className="plain" onClick={() => back('#/')} aria-label="Retour"><Icon name="back" /></button>
        <button className="plain" onClick={onSettings} aria-label="Réglages"><Icon name="gear" /></button>
      </header>

      <div className={panel ? 'preview tile lifted' : 'preview tile'}><ClockFace clock={draft} /></div>

      <div className="rows" inert={panel !== null}>
        {rows.map((row) => (
          <button key={row.panel} className="row" onClick={() => setPanel(row.panel)}>
            <Icon name={row.icon} /><span>{row.label}</span><span className="value">{row.value}</span><Icon name="down" />
          </button>
        ))}
      </div>
      <button className="wide" inert={panel !== null} onClick={() => open(`#/show/${clock.id}`)}>Afficher l’horloge</button>

      {panel === 'background' && (
        <Sheet title="Modifier l’arrière-plan" onClose={cancel} onSave={save}>
          <Choices
            options={backgrounds.map(({ id, name }) => ({ id, name, clock: { ...draft, background: id } }))}
            selected={draft.background} onPick={(background) => change({ background })}
          />
        </Sheet>
      )}
      {panel === 'layout' && (
        <Sheet title="Modifier la disposition" onClose={cancel} onSave={save}>
          <Choices
            options={layoutIds.map((id) => ({ id, name: layouts[id].name, clock: { ...draft, layout: id } }))}
            selected={draft.layout}
            onPick={(id) => change({ layout: layoutIds.find((known) => known === id) })}
          />
        </Sheet>
      )}
      {panel === 'style' && (
        <Sheet title="Personnaliser" onClose={cancel} onSave={save}>
          <div className="fields">
            <label>
              Police
              <select value={draft.font} onChange={(event) => change({ font: event.target.value as FontId })}>
                {fonts.map((font) => <option key={font.id} value={font.id}>{font.name}</option>)}
              </select>
            </label>
            <label>
              Couleur
              <input type="color" value={draft.color} onChange={(event) => change({ color: event.target.value })} />
            </label>
          </div>
        </Sheet>
      )}
    </main>
  )
}
