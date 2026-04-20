/**
 * Piano keyboard component — a true-to-life piano layout.
 *
 * White keys are rendered in a flex row. Black keys are absolutely
 * positioned between the appropriate white keys, matching real piano
 * geometry where black keys sit between and slightly overlapping
 * adjacent white keys.
 *
 * Highlighting works on specific notes (pitch class + octave) rather
 * than bare pitch classes, so a chord lights up in exactly one octave
 * instead of repeating across all three. The root note gets a distinct
 * color to stand out from the other chord tones.
 */

import { useMemo } from 'react'
import { generatePianoKeys, type PianoKey } from '../music/piano'
import { formatPitchClass, type PitchClass } from '../music/notes'
import type { Note } from '../music/notes'
import './PianoKeyboard.css'

export type HighlightedNote = {
  readonly note: Note
  readonly isRoot: boolean
  /** Optional finger number (1-5) to display on the key. */
  readonly finger?: number | undefined
}

type Props = {
  /** Specific notes to highlight, each tagged as root or chord tone. */
  highlightedNotes?: readonly HighlightedNote[]
  /** Called when any key is clicked. */
  onKeyClick?: (key: PianoKey) => void
  /** Starting octave (default 3). */
  startOctave?: number
  /** Number of octaves (default 3). */
  octaves?: number
}

function noteKey(pc: PitchClass, octave: number): string {
  return `${pc}:${octave}`
}

export default function PianoKeyboard({
  highlightedNotes = [],
  onKeyClick,
  startOctave = 3,
  octaves = 3,
}: Props) {
  const allKeys = useMemo(
    () => generatePianoKeys(startOctave, octaves),
    [startOctave, octaves],
  )

  const whiteKeys = useMemo(
    () => allKeys.filter((k) => !k.isBlack),
    [allKeys],
  )

  const blackKeys = useMemo(
    () => allKeys.filter((k) => k.isBlack),
    [allKeys],
  )

  // Build a lookup map: "pitchClass:octave" → { isRoot, finger }
  const highlightMap = useMemo(() => {
    const map = new Map<string, { isRoot: boolean; finger: number | undefined }>()
    for (const hn of highlightedNotes) {
      map.set(noteKey(hn.note.pitchClass, hn.note.octave), {
        isRoot: hn.isRoot,
        finger: hn.finger,
      })
    }
    return map
  }, [highlightedNotes])

  function getHighlightClass(pc: PitchClass, octave: number): string {
    const entry = highlightMap.get(noteKey(pc, octave))
    if (!entry) return ''
    return entry.isRoot ? ' piano-key--root' : ' piano-key--highlighted'
  }

  function isHighlighted(pc: PitchClass, octave: number): boolean {
    return highlightMap.has(noteKey(pc, octave))
  }

  return (
    <div
      className="piano-keyboard"
      role="group"
      aria-label="Piano keyboard"
    >
      {/* White keys in a flex row */}
      <div className="piano-keyboard__whites">
        {whiteKeys.map((key) => {
          const hlClass = getHighlightClass(key.note.pitchClass, key.note.octave)
          const entry = highlightMap.get(noteKey(key.note.pitchClass, key.note.octave))
          const noteName = formatPitchClass(key.note.pitchClass)
          const isC = key.note.pitchClass === 0
          return (
            <button
              key={`w-${key.index}`}
              className={`piano-key piano-key--white${hlClass}`}
              onClick={() => onKeyClick?.(key)}
              aria-label={`${noteName}${key.note.octave}`}
              aria-pressed={isHighlighted(key.note.pitchClass, key.note.octave)}
            >
              {entry?.finger != null && (
                <span className="piano-key__finger">{entry.finger}</span>
              )}
              {isC && (
                <span className="piano-key__octave-label">
                  C{key.note.octave}
                </span>
              )}
              <span className="piano-key__label">{noteName}</span>
            </button>
          )
        })}

        {/* Black keys absolutely positioned over the white key row */}
        {blackKeys.map((key) => {
          const hlClass = getHighlightClass(key.note.pitchClass, key.note.octave)
          const entry = highlightMap.get(noteKey(key.note.pitchClass, key.note.octave))
          const noteName = formatPitchClass(key.note.pitchClass)
          const whiteIdx = key.whiteKeyIndex
          return (
            <button
              key={`b-${key.index}`}
              className={`piano-key piano-key--black${hlClass}`}
              onClick={() => onKeyClick?.(key)}
              aria-label={`${noteName}${key.note.octave}`}
              aria-pressed={isHighlighted(key.note.pitchClass, key.note.octave)}
              style={{
                left: `calc(${whiteIdx} * (var(--white-key-width) + 1.5px) + var(--white-key-width) - var(--black-key-width) / 2 - 0.75px)`,
              }}
            >
              {entry?.finger != null && (
                <span className="piano-key__finger">{entry.finger}</span>
              )}
              <span className="piano-key__label">{noteName}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
