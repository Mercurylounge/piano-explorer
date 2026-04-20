import { useCallback, useMemo, useState } from 'react'
import PianoKeyboard from './components/PianoKeyboard'
import type { HighlightedNote } from './components/PianoKeyboard'
import ChordBrowser from './components/ChordBrowser'
import AudioControls from './components/AudioControls'
import InversionPicker from './components/InversionPicker'
import ModePicker from './components/ModePicker'
import type { AppMode } from './components/ModePicker'
import ExploreReadout from './components/ExploreReadout'
import SuggestionPanel from './components/SuggestionPanel'
import LearnPanel from './components/LearnPanel'
import SavedProgressions from './components/SavedProgressions'
import type { RememberedChord } from './state/AppState'
import { getInversions, type InversionName } from './music/inversions'
import { getFingerNumbers, type Hand } from './music/fingering'
import { CHORD_FORMULAS, type ChordQuality } from './music/chords'
import type { PianoKey } from './music/piano'
import { formatPitchClass, type Note, type PitchClass } from './music/notes'
import { initPiano, isPianoReady, playNote, playChordSequence } from './audio/pianoSampler'
import { buildChordNotes } from './music/chordVoicing'
import './App.css'

function App() {
  const [mode, setMode] = useState<AppMode>('browse')

  // Browse mode state
  const [selectedRoot, setSelectedRoot] = useState<PitchClass | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<ChordQuality | null>(null)
  const [selectedInversion, setSelectedInversion] = useState<InversionName>('root')
  const [selectedHand, setSelectedHand] = useState<Hand>('right')
  const [selectedOctave, setSelectedOctave] = useState(4)
  const [autoPlay, setAutoPlay] = useState(false)

  // Explore mode state
  const [explorePitchClasses, setExplorePitchClasses] = useState<Set<PitchClass>>(new Set())
  const [exploreNotes, setExploreNotes] = useState<Note[]>([])

  // Progression state
  const [progression, setProgression] = useState<RememberedChord[]>([])

  // Browse mode: inversions at the selected octave
  const inversions = useMemo(() => {
    if (selectedRoot === null || !selectedQuality) return []
    return getInversions(selectedRoot, selectedQuality, selectedOctave)
  }, [selectedRoot, selectedQuality, selectedOctave])

  const currentInversion = useMemo(() => {
    return inversions.find((inv) => inv.name === selectedInversion) ?? inversions[0] ?? null
  }, [inversions, selectedInversion])

  const browseChordNotes: readonly Note[] = currentInversion?.notes ?? []

  const handleChordSelect = useCallback((root: PitchClass, quality: ChordQuality) => {
    setSelectedRoot(root)
    setSelectedQuality(quality)
    setSelectedInversion('root')
  }, [])

  const addChordToProgression = useCallback((root: PitchClass, quality: ChordQuality, notes: readonly Note[]) => {
    const formula = CHORD_FORMULAS.find((f) => f.quality === quality)
    if (!formula) return
    const rootName = formatPitchClass(root)
    const chord: RememberedChord = {
      root,
      quality,
      symbol: `${rootName}${formula.symbol}`,
      name: `${rootName} ${formula.name}`,
      voicedNotes: notes,
    }
    setProgression((prev) => [...prev, chord])
  }, [])

  // Browse mode: add with current inversion's notes
  const handleAddToProgression = useCallback(() => {
    if (selectedRoot === null || !selectedQuality) return
    addChordToProgression(selectedRoot, selectedQuality, [...browseChordNotes])
  }, [selectedRoot, selectedQuality, browseChordNotes, addChordToProgression])

  // Explore mode: use the actual clicked notes (preserving their octaves)
  const handleExploreAddToProgression = useCallback((root: PitchClass, quality: ChordQuality) => {
    const notes = exploreNotes.length > 0 ? [...exploreNotes] : buildChordNotes(root, quality, 4)
    addChordToProgression(root, quality, notes)
  }, [addChordToProgression, exploreNotes])

  const handleClearProgression = useCallback(() => {
    setProgression([])
  }, [])

  const handleLoadProgression = useCallback((chords: readonly RememberedChord[]) => {
    setProgression([...chords])
  }, [])

  const handleUndoLast = useCallback(() => {
    setProgression((prev) => prev.slice(0, -1))
  }, [])

  const handlePlayProgression = useCallback(async () => {
    if (progression.length === 0) return
    if (!isPianoReady()) {
      await initPiano()
    }
    // Use the stored voiced notes so inversions play back correctly
    const chordSequence = progression.map((chord) => [...chord.voicedNotes])
    playChordSequence(chordSequence)
  }, [progression])

  // When clicking a suggestion, select that chord AND add it to the progression
  const handleSuggestionSelect = useCallback((root: PitchClass, quality: ChordQuality) => {
    handleChordSelect(root, quality)
    const notes = buildChordNotes(root, quality, selectedOctave)
    addChordToProgression(root, quality, notes)
  }, [handleChordSelect, addChordToProgression, selectedOctave])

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

  // Build highlighted notes for explore mode
  const exploreHighlightedNotes: HighlightedNote[] = useMemo(() => {
    return exploreNotes.map((note) => ({
      note,
      isRoot: false,
    }))
  }, [exploreNotes])

  // In learn mode, show explore clicks (user's attempts) plus browse highlights
  // (when hint/answer is shown). In other modes, just one or the other.
  const highlightedNotes = useMemo(() => {
    if (mode === 'browse') return browseHighlightedNotes
    if (mode === 'explore') return exploreHighlightedNotes
    // Learn mode: merge both — explore clicks are the user's attempts,
    // browse highlights appear when hint/show answer is used
    const merged = [...exploreHighlightedNotes]
    for (const bhn of browseHighlightedNotes) {
      const alreadyShown = merged.some(
        (n) => n.note.pitchClass === bhn.note.pitchClass && n.note.octave === bhn.note.octave,
      )
      if (!alreadyShown) merged.push(bhn)
    }
    return merged
  }, [mode, browseHighlightedNotes, exploreHighlightedNotes])

  const chordNotes =
    mode === 'browse'
      ? browseChordNotes
      : exploreNotes

  const handleKeyClick = useCallback(async (key: PianoKey) => {
    if (!isPianoReady()) {
      await initPiano()
    }
    playNote(key.note)

    if (mode === 'explore' || mode === 'learn') {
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
    // Also clear browse selection so keyboard is fully clean
    setSelectedRoot(null)
    setSelectedQuality(null)
  }, [])

  const handleModeChange = useCallback((newMode: AppMode) => {
    setMode(newMode)
    if (newMode === 'explore' || newMode === 'learn') {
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

      {mode === 'browse' && (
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
              selectedOctave={selectedOctave}
              onOctaveChange={setSelectedOctave}
              selectedHand={selectedHand}
              onHandChange={setSelectedHand}
            />
          )}
        </>
      )}

      {mode === 'explore' && (
        <ExploreReadout
          selectedPitchClasses={explorePitchClasses}
          onClear={handleExploreClear}
          onAddToProgression={handleExploreAddToProgression}
        />
      )}

      {mode === 'learn' && (
        <LearnPanel
          onChordSelect={handleChordSelect}
          clickedPitchClasses={explorePitchClasses}
          onClearClicks={handleExploreClear}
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

      {/* Add to progression button (browse mode only) */}
      {mode === 'browse' && (
        <div className="add-to-progression">
          <button
            className="add-to-progression__btn"
            onClick={handleAddToProgression}
            disabled={!hasChord}
          >
            Add to progression
          </button>
        </div>
      )}

      {/* Suggestion panel */}
      <SuggestionPanel
        progression={progression}
        onChordSelect={handleSuggestionSelect}
        onClearProgression={handleClearProgression}
        onUndoLast={handleUndoLast}
        onPlayProgression={handlePlayProgression}
      />

      {/* Saved progressions */}
      <SavedProgressions
        currentProgression={progression}
        onLoad={handleLoadProgression}
      />
    </div>
  )
}

export default App
