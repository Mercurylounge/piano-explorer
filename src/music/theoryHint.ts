/**
 * Theory-based hints for learning chords.
 *
 * Instead of just showing the answer, explains the formula:
 * "A major chord = Root + Major 3rd (4 semitones) + Perfect 5th (7 semitones)"
 * and applies it to the specific chord.
 */

import { CHORD_FORMULAS, type ChordQuality } from './chords'
import { formatPitchClass, type PitchClass } from './notes'

const INTERVAL_EXPLANATIONS: Readonly<Record<number, string>> = {
  0: 'Root',
  1: 'Minor 2nd (1 semitone up)',
  2: 'Major 2nd (2 semitones up)',
  3: 'Minor 3rd (3 semitones up)',
  4: 'Major 3rd (4 semitones up)',
  5: 'Perfect 4th (5 semitones up)',
  6: 'Tritone (6 semitones up)',
  7: 'Perfect 5th (7 semitones up)',
  8: 'Augmented 5th (8 semitones up)',
  9: 'Major 6th (9 semitones up)',
  10: 'Minor 7th (10 semitones up)',
  11: 'Major 7th (11 semitones up)',
}

const QUALITY_FORMULAS: Readonly<Record<string, string>> = {
  maj: 'Root + Major 3rd + Perfect 5th',
  min: 'Root + Minor 3rd + Perfect 5th',
  dim: 'Root + Minor 3rd + Diminished 5th (tritone)',
  aug: 'Root + Major 3rd + Augmented 5th',
  sus2: 'Root + Major 2nd + Perfect 5th (no 3rd)',
  sus4: 'Root + Perfect 4th + Perfect 5th (no 3rd)',
  maj7: 'Root + Major 3rd + Perfect 5th + Major 7th',
  '7': 'Root + Major 3rd + Perfect 5th + Minor 7th',
  min7: 'Root + Minor 3rd + Perfect 5th + Minor 7th',
  dim7: 'Root + Minor 3rd + Diminished 5th + Diminished 7th',
  min7b5: 'Root + Minor 3rd + Diminished 5th + Minor 7th',
}

/**
 * Generate a theory hint for a chord. Explains the formula and
 * names the specific notes.
 */
export function theoryHint(root: PitchClass, quality: ChordQuality): string {
  const formula = CHORD_FORMULAS.find((f) => f.quality === quality)
  if (!formula) return ''

  const qualityFormula = QUALITY_FORMULAS[quality] ?? formula.name
  const noteNames = formula.intervals.map((interval) => {
    const pc = ((root + interval) % 12) as PitchClass
    const name = formatPitchClass(pc)
    const explanation = INTERVAL_EXPLANATIONS[interval % 12] ?? `${interval} semitones`
    return `${name} (${explanation})`
  })

  return `${formula.name} = ${qualityFormula}\n\nFor ${formatPitchClass(root)}: ${noteNames.join(', ')}`
}
