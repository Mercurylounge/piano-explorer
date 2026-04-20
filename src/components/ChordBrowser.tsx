/**
 * Chord browser — the beginner-friendly entry point.
 *
 * Pick a root note, pick a chord quality, and the selected chord is
 * shown on the keyboard. Beginners see a small set of common qualities
 * (major, minor, 7th, maj7, min7); an "all" toggle expands to the
 * full 29-quality library.
 */

import { useState } from 'react'
import { CHORD_FORMULAS, type ChordQuality } from '../music/chords'
import { describeChord } from '../music/feel'
import { formatPitchClass, type PitchClass } from '../music/notes'
import './ChordBrowser.css'

/** The beginner-friendly subset of chord qualities. */
const BEGINNER_QUALITIES: readonly ChordQuality[] = [
  'maj', 'min', '7', 'maj7', 'min7', 'dim', 'aug', 'sus2', 'sus4',
]

/** All root notes in chromatic order. */
const ALL_ROOTS: readonly PitchClass[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

/** Interval names for display. */
const INTERVAL_NAMES: Readonly<Record<number, string>> = {
  0: 'Root',
  1: 'b2',
  2: '2',
  3: 'b3',
  4: '3',
  5: '4',
  6: 'b5',
  7: '5',
  8: '#5',
  9: '6',
  10: 'b7',
  11: '7',
}

type Props = {
  selectedRoot: PitchClass | null
  selectedQuality: ChordQuality | null
  onSelect: (root: PitchClass, quality: ChordQuality) => void
}

export default function ChordBrowser({
  selectedRoot,
  selectedQuality,
  onSelect,
}: Props) {
  const [showAll, setShowAll] = useState(false)

  const qualities = showAll ? CHORD_FORMULAS : CHORD_FORMULAS.filter(
    (f) => (BEGINNER_QUALITIES as readonly string[]).includes(f.quality),
  )

  const selectedFormula = selectedQuality
    ? CHORD_FORMULAS.find((f) => f.quality === selectedQuality)
    : null

  const chordNoteNames = selectedRoot !== null && selectedFormula
    ? selectedFormula.intervals.map((interval) => {
        const pc = ((selectedRoot + interval) % 12) as PitchClass
        return formatPitchClass(pc)
      })
    : []

  const intervalLabels = selectedFormula
    ? selectedFormula.intervals.map((i) => INTERVAL_NAMES[i % 12] ?? `${i}`)
    : []

  const chordFeel = selectedQuality
    ? describeChord(selectedQuality)
    : null

  return (
    <div className="chord-browser">
      <div className="chord-browser__pickers">
        {/* Root note picker */}
        <div className="chord-browser__picker">
          <span className="chord-browser__picker-label">Root</span>
          <div className="chord-browser__roots">
            {ALL_ROOTS.map((pc) => (
              <button
                key={pc}
                className={`chord-browser__root-btn${selectedRoot === pc ? ' chord-browser__root-btn--selected' : ''}`}
                onClick={() => {
                  if (selectedQuality) {
                    onSelect(pc, selectedQuality)
                  } else {
                    onSelect(pc, 'maj')
                  }
                }}
              >
                {formatPitchClass(pc)}
              </button>
            ))}
          </div>
        </div>

        {/* Quality picker */}
        <div className="chord-browser__picker">
          <span className="chord-browser__picker-label">
            Quality
            <button
              className="chord-browser__toggle"
              onClick={() => setShowAll(!showAll)}
              style={{ marginLeft: 8 }}
            >
              {showAll ? 'fewer' : 'more'}
            </button>
          </span>
          <div className="chord-browser__qualities">
            {qualities.map((formula) => (
              <button
                key={formula.quality}
                className={`chord-browser__quality-btn${selectedQuality === formula.quality ? ' chord-browser__quality-btn--selected' : ''}`}
                onClick={() => {
                  if (selectedRoot !== null) {
                    onSelect(selectedRoot, formula.quality)
                  } else {
                    onSelect(0 as PitchClass, formula.quality)
                  }
                }}
              >
                {formula.symbol || 'maj'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chord readout */}
      <div className="chord-readout">
        {selectedRoot !== null && selectedFormula ? (
          <>
            <div className="chord-readout__name">
              {formatPitchClass(selectedRoot)}{selectedFormula.symbol} — {formatPitchClass(selectedRoot)} {selectedFormula.name}
            </div>
            <div className="chord-readout__notes">
              Notes: {chordNoteNames.join(' — ')}
            </div>
            <div className="chord-readout__intervals">
              Intervals: {intervalLabels.join(' — ')}
            </div>
            {chordFeel && (
              <div className="chord-readout__description">
                {chordFeel.description}
              </div>
            )}
          </>
        ) : (
          <div className="chord-readout__empty">
            Select a root note and quality to explore a chord
          </div>
        )}
      </div>
    </div>
  )
}
