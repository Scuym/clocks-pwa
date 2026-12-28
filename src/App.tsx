import { useState } from 'react'
import { useRoute } from './lib/route.ts'
import { useAppState } from './lib/store.ts'
import { useTimerEngine } from './lib/timerStore.ts'
import { Display } from './screens/Display.tsx'
import { Editor } from './screens/Editor.tsx'
import { Gallery } from './screens/Gallery.tsx'
import { Settings } from './screens/Settings.tsx'

export const App = () => {
  useTimerEngine()
  const route = useRoute()
  const { clocks } = useAppState()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const showSettings = () => setSettingsOpen(true)
  const clock = route.screen === 'gallery' ? undefined : clocks.find((c) => c.id === route.id)

  if (clock && route.screen === 'show') return <Display clock={clock} />
  return (
    <>
      {clock ? <Editor key={clock.id} clock={clock} onSettings={showSettings} /> : <Gallery onSettings={showSettings} />}
      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
    </>
  )
}
