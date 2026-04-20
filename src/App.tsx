import { useCallback, useMemo, useState } from 'react'
import PianoKeyboard from './components/PianoKeyboard'
import type { HighlightedNote } from './components/PianoKeyboard'
import ChordBrowser from './components/ChordBrowser'
import AudioControls from './components/AudioControls'
import InversionPicker from './components/InversionPicker'
import ModePicker from './components/ModePicker'
import type { AppMode } from './components/ModePicker'
import ExploreReadout from './components/ExploreReadout'
import { getInversions, type InversionName } from './music/inversions'
import { getFingerNumbers, type Hand } from './music/fingering'
import type { ChordQuality } from './music/chords'
import type { PianoKey } from './music/piano'
import type { Note, PitchClass } from './music/notes'
import { initPiano, isPianoReady, playNote } from './audio/pianoSampler'
import './App.css'

function App() {
  const [mode, setMode] = useState<AppMode>('browse')

  // Browse mode state
  const [selectedRoot, setSelectedRoot] = useState<PitchClass | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<ChordQuality | null>(null)
  const [selectedInversion, setSelectedInversion] = useState<InversionName>('root')
  const [selectedHand, setSelectedHand] = useState<Hand>('right')
  const [autoPlay, setAutoPlay] = useState(false)

  // Explore mode state
  const [explorePitchClasses, setExplorePitchClasses] = useState<Set<PitchClass>>(new Set())
  const [exploreNotes, setExploreNotes] = useState<Note[]>([])

  // Browse mode: inversions
  const inversions = useMemo(() => {
    if (selectedRoot === null || !selectedQuality) return []
    return getInversions(selectedRoot, selectedQuality, 4)
  }, [selectedRoot, selectedQuality])

  const currentInversion = useMemo(() => {
    return inversions.find((inv) => inv.name === selectedInversion) ?? inversions[0] ?? null
  }, [inversions, selectedInversion])

  const browseChordNotes: readonly Note[] = currentInversion?.notes ?? []

  const handleChordSelect = useCallback((root: PitchClass, quality: ChordQuality) => {
    setSelectedRoot(root)
    setSelectedQuality(quality)
    setSelectedInversion('root')
  }, [])

  // Build highlighted notes for browse mode
  const browseHighlightedNotes: HighlightedNote[] = useMemo(() => {
    if (!currentInversion || browseChordNotes.length === 0) return []
    const fingers = getFingerNumbers(browseChordNotes.length, selectedHand)
    return browseChordNotes.map((note, i) => ({
      note,
      isRoot: i === currentInversion.rootIndex,
      finger: fingers[i],
    }))
  }, [browseChordNotes, currentInversion, selectedHand])

  // Build highlighted notes for explore mode (no fingers, all equal color except first clicked)
  const exploreHighlightedNotes: HighlightedNote[] = useMemo(() => {
    return exploreNotes.map((note) => ({
      note,
      isRoot: false,
    }))
  }, [exploreNotes])

  const highlightedNotes = mode === 'browse' ? browseHighlightedNotes : exploreHighlightedNotes
  const chordNotes = mode === 'browse' ? browseChordNotes : exploreNotes

  const handleKeyClick = useCallback(async (key: PianoKey) => {
    if (!isPianoReady()) {
      await initPiano()
    }
    playNote(key.note)

    if (mode === 'explore') {
      setExplorePitchClasses((prev) => {
        const next = new Set(prev)
        if (next.has(key.note.pitchClass)) {
          next.delete(key.note.pitchClass)
        } else {
          next.add(key.note.pitchClass)
        }
        return next
      })
      setExploreNotes((prev) => {
        const exists = prev.some(
          (n) => n.pitchClass === key.note.pitchClass && n.octave === key.note.octave,
        )
        if (exists) {
          return prev.filter(
            (n) => !(n.pitchClass === key.note.pitchClass && n.octave === key.note.octave),
          )
        }
        return [...prev, key.note].sort(
          (a, b) => a.octave * 12 + a.pitchClass - (b.octave * 12 + b.pitchClass),
        )
      })
    }
  }, [mode])

  const handleExploreClear = useCallback(() => {
    setExplorePitchClasses(new Set())
    setExploreNotes([])
  }, [])

  const handleModeChange = useCallback((newMode: AppMode) => {
    setMode(newMode)
    if (newMode === 'explore') {
      handleExploreClear()
    }
  }, [handleExploreClear])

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

      <ModePicker mode={mode} onModeChange={handleModeChange} />

      {mode === 'browse' ? (
        <>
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
        </>
      ) : (
        <ExploreReadout
          selectedPitchClasses={explorePitchClasses}
          onClear={handleExploreClear}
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
