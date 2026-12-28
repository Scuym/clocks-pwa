let audio: AudioContext | null = null

/** Must be called during a tap: iOS blocks sound otherwise. */
export const unlockSound = () => {
  try {
    // "ambient" mixes with music from other apps instead of stopping it.
    const session = (navigator as { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'ambient'
    audio ??= new AudioContext()
    if (audio.state !== 'running') audio.resume().catch(() => {})
  } catch {
    audio = null // No sound: the pulsing countdown is enough.
  }
}

const notes = { work: [523.25, 659.25, 783.99], rest: [659.25, 523.25] }

/** Rings at the end of a work session or of a break. */
export const chime = async (ended: keyof typeof notes) => {
  if (!audio) return
  try {
    if (audio.state !== 'running') await audio.resume()
  } catch {
    return
  }
  for (const [i, frequency] of notes[ended].entries()) {
    const at = audio.currentTime + 0.05 + i * 0.28
    for (const [ratio, volume, length] of [[1, 0.22, 2.4], [2.76, 0.05, 0.9]]) {
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.frequency.value = frequency * ratio
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(volume, at + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
      oscillator.connect(gain).connect(audio.destination)
      oscillator.start(at)
      oscillator.stop(at + length)
    }
  }
}
