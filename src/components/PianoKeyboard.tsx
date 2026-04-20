/**
 * Piano keyboard component — a true-to-life piano layout.
 *
 * White keys are rendered in a flex row. Black keys are absolutely
 * positioned between the appropriate white keys, matching real piano
 * geometry where black keys sit between and slightly overlapping
 * adjacent white keys.
 *
 * The component receives a set of highlighted pitch classes (the
 * notes in the current chord) and lights up the corresponding keys.
 */

import { useMemo } from 'react'
import { generatePianoKeys, type PianoKey } from '../music/piano'
import { formatPitchClass, type PitchClass } from '../music/notes'
import './PianoKeyboard.css'

type Props = {
  /** Pitch classes to highlight (e.g. the notes of the selected chord). */
  highlightedPitchClasses?: ReadonlySet<PitchClass>
  /** Called when any key is clicked. */
  onKeyClick?: (key: PianoKey) => void
  /** Starting octave (default 3). */
  startOctave?: number
  /** Number of octaves (default 3). */
  octaves?: number
}

export default function PianoKeyboard({
  highlightedPitchClasses = new Set(),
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

  return (
    <div
      className="piano-keyboard"
      role="group"
      aria-label="Piano keyboard"
    >
      {/* White keys in a flex row */}
      <div className="piano-keyboard__whites">
        {whiteKeys.map((key) => {
          const highlighted = highlightedPitchClasses.has(key.note.pitchClass)
          const noteName = formatPitchClass(key.note.pitchClass)
          const isC = key.note.pitchClass === 0
          return (
            <button
              key={`w-${key.index}`}
              className={`piano-key piano-key--white${highlighted ? ' piano-key--highlighted' : ''}`}
              onClick={() => onKeyClick?.(key)}
              aria-label={`${noteName}${key.note.octave}`}
              aria-pressed={highlighted}
            >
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
          const highlighted = highlightedPitchClasses.has(key.note.pitchClass)
          const noteName = formatPitchClass(key.note.pitchClass)
          // Use CSS custom property to position each black key
          // We compute position based on which white key it sits after
          // The whiteKeyIndex is the index of the white key to the left
          const whiteIdx = key.whiteKeyIndex
          return (
            <button
              key={`b-${key.index}`}
              className={`piano-key piano-key--black${highlighted ? ' piano-key--highlighted' : ''}`}
              onClick={() => onKeyClick?.(key)}
              aria-label={`${noteName}${key.note.octave}`}
              aria-pressed={highlighted}
              style={{
                left: `calc(${whiteIdx} * (var(--white-key-width) + 1.5px) + var(--white-key-width) - var(--black-key-width) / 2 - 0.75px)`,
              }}
            >
              <span className="piano-key__label">{noteName}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
