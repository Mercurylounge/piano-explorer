/**
 * Piano chord voicing — given a root pitch class and a chord formula,
 * produce the actual notes (with octaves) to play on the keyboard.
 *
 * Unlike guitar, piano voicings are straightforward: we place the root
 * in a target octave and stack the formula intervals upward. For now
 * this always produces root-position close voicings. Inversions will
 * be added in Phase 5.
 */

import { CHORD_FORMULAS, type ChordQuality } from './chords'
import type { Note, PitchClass } from './notes'

/**
 * Build the notes for a chord in root position, starting from the
 * given octave. Returns notes sorted low to high.
 */
export function buildChordNotes(
  root: PitchClass,
  quality: ChordQuality,
  octave: number = 4,
): Note[] {
  const formula = CHORD_FORMULAS.find((f) => f.quality === quality)
  if (!formula) {
    throw new Error(`Unknown chord quality: ${quality}`)
  }

  return formula.intervals.map((interval) => {
    const rawPc = root + interval
    const noteOctave = octave + Math.floor(rawPc / 12)
    const pitchClass = (rawPc % 12) as PitchClass
    return { pitchClass, octave: noteOctave }
  })
}

/**
 * Get just the pitch classes for a chord (no octave info).
 * Used for highlighting keys on the keyboard where we want
 * all octaves of each note to light up.
 */
export function chordPitchClasses(
  root: PitchClass,
  quality: ChordQuality,
): Set<PitchClass> {
  const formula = CHORD_FORMULAS.find((f) => f.quality === quality)
  if (!formula) return new Set()

  return new Set(
    formula.intervals.map(
      (interval) => ((root + interval) % 12) as PitchClass,
    ),
  )
}
