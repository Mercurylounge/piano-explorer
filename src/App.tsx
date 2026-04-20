import { useCallback, useMemo, useState } from 'react'
import PianoKeyboard from './components/PianoKeyboard'
import type { HighlightedNote } from './components/PianoKeyboard'
import ChordBrowser from './components/ChordBrowser'
import AudioControls from './components/AudioControls'
import { buildChordNotes } from './music/chordVoicing'
import type { ChordQuality } from './music/chords'
import type { PianoKey } from './music/piano'
import type { PitchClass } from './music/notes'
import { initPiano, isPianoReady, playNote } from './audio/pianoSampler'
import './App.css'

function App() {
  const [selectedRoot, setSelectedRoot] = useState<PitchClass | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<ChordQuality | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)

  // Build chord notes in the middle octave (C4)
  const chordNotes = useMemo(() => {
    if (selectedRoot === null || !selectedQuality) return []
    return buildChordNotes(selectedRoot, selectedQuality, 4)
  }, [selectedRoot, selectedQuality])

  // Build highlighted notes with root flagged
  const highlightedNotes: HighlightedNote[] = useMemo(() => {
    return chordNotes.map((note, i) => ({
      note,
      isRoot: i === 0,
    }))
  }, [chordNotes])

  const handleChordSelect = useCallback((root: PitchClass, quality: ChordQuality) => {
    setSelectedRoot(root)
    setSelectedQuality(quality)
  }, [])

  const handleKeyClick = useCallback(async (key: PianoKey) => {
    if (!isPianoReady()) {
      await initPiano()
    }
    playNote(key.note)
  }, [])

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
