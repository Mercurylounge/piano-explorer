import { useCallback, useMemo, useState } from 'react'
import PianoKeyboard from './components/PianoKeyboard'
import type { HighlightedNote } from './components/PianoKeyboard'
import ChordBrowser from './components/ChordBrowser'
import AudioControls from './components/AudioControls'
import InversionPicker from './components/InversionPicker'
import { getInversions, type InversionName } from './music/inversions'
import { getFingerNumbers, type Hand } from './music/fingering'
import type { ChordQuality } from './music/chords'
import type { PianoKey } from './music/piano'
import type { Note, PitchClass } from './music/notes'
import { initPiano, isPianoReady, playNote } from './audio/pianoSampler'
import './App.css'

function App() {
  const [selectedRoot, setSelectedRoot] = useState<PitchClass | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<ChordQuality | null>(null)
  const [selectedInversion, setSelectedInversion] = useState<InversionName>('root')
  const [selectedHand, setSelectedHand] = useState<Hand>('right')
  const [autoPlay, setAutoPlay] = useState(false)

  // Get all inversions for the current chord
  const inversions = useMemo(() => {
    if (selectedRoot === null || !selectedQuality) return []
    return getInversions(selectedRoot, selectedQuality, 4)
  }, [selectedRoot, selectedQuality])

  // Get the currently selected inversion's notes
  const currentInversion = useMemo(() => {
    return inversions.find((inv) => inv.name === selectedInversion) ?? inversions[0] ?? null
  }, [inversions, selectedInversion])

  const chordNotes: readonly Note[] = currentInversion?.notes ?? []

  // Reset inversion to root when chord changes
  const handleChordSelect = useCallback((root: PitchClass, quality: ChordQuality) => {
    setSelectedRoot(root)
    setSelectedQuality(quality)
    setSelectedInversion('root')
  }, [])

  // Build highlighted notes with root flag and finger numbers
  const highlightedNotes: HighlightedNote[] = useMemo(() => {
    if (!currentInversion || chordNotes.length === 0) return []
    const fingers = getFingerNumbers(chordNotes.length, selectedHand)
    return chordNotes.map((note, i) => ({
      note,
      isRoot: i === currentInversion.rootIndex,
      finger: fingers[i],
    }))
  }, [chordNotes, currentInversion, selectedHand])

  const handleKeyClick = useCallback(async (key: PianoKey) => {
    if (!isPianoReady()) {
      await initPiano()
    }
    playNote(key.note)
  }, [])

  const availableInversions = useMemo(
    () => inversions.map((inv) => inv.name),
    [inversions],
  )

  const hasChord = selectedRoot !== null && selectedQuality !== null

  return (
    <div className="app">
      <header className="app__header">
        <h1>Piano Explorer</h1>
        <p>Learn chords, hear them, understand them</p>
      </header>

      <ChordBrowser
        selectedRoot={selectedRoot}
        selectedQuality={selectedQuality}
        onSelect={handleChordSelect}
      />

      {hasChord && (
        <InversionPicker
          availableInversions={availableInversions}
          selectedInversion={currentInversion?.name ?? 'root'}
          onInversionChange={setSelectedInversion}
          selectedHand={selectedHand}
          onHandChange={setSelectedHand}
        />
      )}

      <AudioControls
        chordNotes={chordNotes}
        autoPlay={autoPlay}
        onAutoPlayToggle={() => setAutoPlay((a) => !a)}
      />

      <div className="app__keyboard-wrapper">
        <PianoKeyboard
          highlightedNotes={highlightedNotes}
          onKeyClick={handleKeyClick}
        />
      </div>
    </div>
  )
}

export default App
