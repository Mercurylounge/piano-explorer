/**
 * Piano chord inversions.
 *
 * An inversion rearranges which note is on the bottom:
 * - Root position: root is the lowest note (C-E-G)
 * - 1st inversion: 3rd is the lowest note (E-G-C)
 * - 2nd inversion: 5th is the lowest note (G-C-E)
 * - 3rd inversion: 7th is the lowest note (only for 7th+ chords: Bb-C-E-G)
 *
 * We implement this by rotating the note array and adjusting octaves
 * so notes always ascend. The root note stays tagged as root regardless
 * of position.
 */

import type { Note, PitchClass } from './notes'
import { CHORD_FORMULAS, type ChordQuality } from './chords'

export type InversionName = 'root' | '1st' | '2nd' | '3rd'

export type Inversion = {
  readonly name: InversionName
  readonly label: string
  readonly notes: Note[]
  /** Index within notes[] that is the root of the chord. */
  readonly rootIndex: number
}

/**
 * How many inversions a chord quality supports.
 * Triads (3 notes) have 3 positions: root, 1st, 2nd.
 * 7th+ chords (4+ notes) have 4: root, 1st, 2nd, 3rd.
 * Power chords (2 notes) have 2: root, 1st.
 */
export function inversionCount(quality: ChordQuality): number {
  const formula = CHORD_FORMULAS.find((f) => f.quality === quality)
  if (!formula) return 1
  return Math.min(formula.intervals.length, 4)
}

/**
 * Get all available inversions for a chord.
 */
export function getInversions(
  root: PitchClass,
  quality: ChordQuality,
  baseOctave: number = 4,
): Inversion[] {
  const formula = CHORD_FORMULAS.find((f) => f.quality === quality)
  if (!formula) return []

  // Build root-position notes
  const rootNotes: Note[] = formula.intervals.map((interval) => {
    const rawPc = root + interval
    const noteOctave = baseOctave + Math.floor(rawPc / 12)
    const pitchClass = (rawPc % 12) as PitchClass
    return { pitchClass, octave: noteOctave }
  })

  const count = Math.min(rootNotes.length, 4)
  const names: InversionName[] = ['root', '1st', '2nd', '3rd']
  const labels = ['Root position', '1st inversion', '2nd inversion', '3rd inversion']

  const inversions: Inversion[] = []

  for (let inv = 0; inv < count; inv++) {
    const notes = rotateAndAdjustOctaves(rootNotes, inv, baseOctave)
    inversions.push({
      name: names[inv]!,
      label: labels[inv]!,
      notes,
      rootIndex: rootNotes.length - inv,
    })
  }

  // Fix rootIndex: after rotation, the root (original index 0)
  // moves to position (length - inv) % length
  for (let inv = 0; inv < count; inv++) {
    const fixedRootIndex = (rootNotes.length - inv) % rootNotes.length
    inversions[inv] = { ...inversions[inv]!, rootIndex: fixedRootIndex }
  }

  return inversions
}

/**
 * Rotate the note array by `rotation` positions and adjust octaves
 * so all notes ascend from the new bass note.
 */
function rotateAndAdjustOctaves(
  notes: Note[],
  rotation: number,
  baseOctave: number,
): Note[] {
  if (rotation === 0) return [...notes]

  // Rotate: take the first `rotation` notes and move them to the end
  const rotated = [
    ...notes.slice(rotation),
    ...notes.slice(0, rotation),
  ]

  // Now adjust octaves so they ascend from baseOctave
  const result: Note[] = []
  let currentOctave = baseOctave

  for (let i = 0; i < rotated.length; i++) {
    const note = rotated[i]!
    if (i > 0) {
      const prev = result[i - 1]!
      // If this pitch class is <= the previous one, bump the octave
      if (note.pitchClass <= prev.pitchClass) {
        currentOctave = prev.octave + 1
      } else {
        currentOctave = prev.octave
      }
    }
    result.push({ pitchClass: note.pitchClass, octave: currentOctave })
  }

  return result
}
