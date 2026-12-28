import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon.tsx'
import { updateSettings, useAppState, type Settings as Values } from '../lib/store.ts'
import { searchCity } from '../lib/weather.ts'

const toggles = [
  { key: 'use24h', icon: 'globe', label: 'Utiliser le format 24 heures' },
  { key: 'keepAwake', icon: 'power', label: 'L’écran reste toujours allumé' },
  { key: 'fahrenheit', icon: 'degree', label: 'Utiliser °F pour la température' },
] as const satisfies { key: keyof Values; icon: string; label: string }[]

const CitySearch = ({ onDone }: { onDone: () => void }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Awaited<ReturnType<typeof searchCity>>>([])
  const [message, setMessage] = useState('')
  const name = query.trim()

  useEffect(() => {
    setMessage('')
    if (name.length < 2) return setResults([])
    const abort = new AbortController()
    const id = setTimeout(async () => {
      try {
        const found = await searchCity(name, abort.signal)
        setResults(found)
        if (!found.length) setMessage('Aucune ville trouvée.')
      } catch {
        if (abort.signal.aborted) return
        setResults([])
        setMessage('Recherche impossible. Vérifie ta connexion.')
      }
    }, 350)
    return () => {
      clearTimeout(id)
      abort.abort()
    }
  }, [name])

  return (
    <div className="city">
      <input
        type="search" autoFocus placeholder="Nom de la ville" aria-label="Nom de la ville" autoComplete="off"
        value={query} onChange={(event) => setQuery(event.target.value)}
      />
      {results.map(({ region, ...city }) => (
        <button key={`${city.latitude},${city.longitude}`} onClick={() => { updateSettings({ city }); onDone() }}>
          {city.name} <small>{region}</small>
        </button>
      ))}
      <p role="status">{message}</p>
    </div>
  )
}

const checkForUpdate = async () => {
  const registration = await navigator.serviceWorker?.getRegistration()
  if (!registration) return 'Disponible une fois installée'
  try {
    await registration.update()
  } catch {
    return 'Pas de connexion'
  }
  // With a new version the page reloads by itself as soon as it is ready.
  return registration.installing || registration.waiting ? 'Installation…' : 'À jour'
}

export const Settings = ({ onClose }: { onClose: () => void }) => {
  const { settings } = useAppState()
  const dialog = useRef<HTMLDialogElement>(null)
  const [section, setSection] = useState<'city' | 'charging' | null>(null)
  const [update, setUpdate] = useState('')
  useEffect(() => dialog.current?.showModal(), [])
  const toggleSection = (name: 'city' | 'charging') => setSection(section === name ? null : name)

  return (
    <dialog ref={dialog} className="settings" onClose={onClose} aria-labelledby="settings-title">
      <header>
        <h2 id="settings-title">Réglages</h2>
        <button className="round" onClick={() => dialog.current?.close()} aria-label="Fermer"><Icon name="close" /></button>
      </header>

      <section>
        {toggles.map(({ key, icon, label }) => (
          <label key={key} className="setting">
            <Icon name={icon} /><span>{label}</span>
            <input
              type="checkbox" role="switch" checked={settings[key]}
              onChange={(event) => updateSettings({ [key]: event.target.checked })}
            />
          </label>
        ))}
      </section>

      <section>
        <button className="setting" aria-expanded={section === 'city'} onClick={() => toggleSection('city')}>
          <Icon name="pin" /><span>Ville pour la météo</span>
          <span className="value">{settings.city?.name ?? 'Aucune'}</span><Icon name="right" />
        </button>
        {section === 'city' && <CitySearch onDone={() => setSection(null)} />}
        {settings.city && (
          <button className="setting" onClick={() => updateSettings({ city: null })}>
            <Icon name="close" /><span>Retirer la ville</span>
          </button>
        )}
      </section>

      <section>
        <button className="setting" aria-expanded={section === 'charging'} onClick={() => toggleSection('charging')}>
          <Icon name="bolt" /><span>Ouvrir pendant la charge</span><Icon name="right" />
        </button>
        {section === 'charging' && (
          <ol className="help">
            <li>Dans Raccourcis, onglet Automatisation, ajoute « Chargeur » puis « Est connecté ».</li>
            <li>Choisis « Exécuter immédiatement ».</li>
            <li>Ajoute l’action « Ouvrir l’app » et cherche Horloges.</li>
          </ol>
        )}
        <button className="setting" onClick={async () => { setUpdate('…'); setUpdate(await checkForUpdate()) }}>
          <Icon name="update" /><span>Vérifier les mises à jour</span><span className="value" role="status">{update}</span>
        </button>
      </section>

      <p className="credit">Météo : <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo.com</a></p>
    </dialog>
  )
}
