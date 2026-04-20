import { useMemo, useState } from 'react'
import PianoKeyboard from './components/PianoKeyboard'
import type { HighlightedNote } from './components/PianoKeyboard'
import ChordBrowser from './components/ChordBrowser'
import { buildChordNotes } from './music/chordVoicing'
import type { ChordQuality } from './music/chords'
import type { PianoKey } from './music/piano'
import { formatPitchClass, type PitchClass } from './music/notes'
import './App.css'

function App() {
  const [selectedRoot, setSelectedRoot] = useState<PitchClass | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<ChordQuality | null>(null)

  // Build highlighted notes in the middle octave (C4) with root flagged
  const highlightedNotes: HighlightedNote[] = useMemo(() => {
    if (selectedRoot === null || !selectedQuality) return []
    const notes = buildChordNotes(selectedRoot, selectedQuality, 4)
    return notes.map((note, i) => ({
      note,
      isRoot: i === 0,
    }))
  }, [selectedRoot, selectedQuality])

  const handleChordSelect = (root: PitchClass, quality: ChordQuality) => {
    setSelectedRoot(root)
    setSelectedQuality(quality)
  }

  const handleKeyClick = (key: PianoKey) => {
    console.log(`Clicked: ${formatPitchClass(key.note.pitchClass)}${key.note.octave}`)
  }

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
