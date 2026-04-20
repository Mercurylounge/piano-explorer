/**
 * Key-aware chord and note display.
 *
 * ChordMatch and Suggestion objects carry pre-formatted symbol strings
 * that always use sharps ("A#m7"), because the chord identification
 * layer doesn't know what key the user is in. This module is the
 * display-time reformatter: given a chord's root + quality and a
 * MusicalKey, it returns the correctly-spelled symbol ("Bbm7" in F
 * major, "A#m7" in B major).
 *
 * Components that render chord symbols should call these helpers
 * instead of reading the stored `symbol` field directly.
 */

import { CHORD_FORMULAS, type ChordQuality } from './chords'
import { preferFlats, type MusicalKey } from './keys'
import { formatPitchClassWithPreference, type PitchClass } from './notes'

function spellingFromKey(key: MusicalKey | null): boolean {
  return key !== null && preferFlats(key)
}

/** Format a pitch class for display in the given key's spelling. */
export function formatPitchClassInKey(
  pc: PitchClass,
  key: MusicalKey | null,
): string {
  return formatPitchClassWithPreference(pc, spellingFromKey(key))
}

function lookupFormula(quality: ChordQuality) {
  return CHORD_FORMULAS.find((f) => f.quality === quality)
}

/** "Bbm7" in F major, "A#m7" in B major. */
export function formatChordSymbol(
  root: PitchClass,
  quality: ChordQuality,
  key: MusicalKey | null,
): string {
  const formula = lookupFormula(quality)
  const suffix = formula?.symbol ?? ''
  return `${formatPitchClassInKey(root, key)}${suffix}`
}

/** "Bb minor 7" in F major, "A# minor 7" in B major. */
export function formatChordName(
  root: PitchClass,
  quality: ChordQuality,
  key: MusicalKey | null,
): string {
  const formula = lookupFormula(quality)
  const name = formula?.name ?? 'chord'
  return `${formatPitchClassInKey(root, key)} ${name}`
}
