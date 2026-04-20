/**
 * Progression suggestions — given a current chord (and optionally a
 * previous chord), produce a list of chords the user might play next,
 * each with a Roman numeral label and an emotional description of the
 * move.
 *
 * For now we:
 *   1. Infer the key from the current chord (treat it as the I/i).
 *   2. Generate every diatonic chord in that key.
 *   3. Skip the current chord itself.
 *   4. Attach the feel description of the move from current → candidate.
 *
 * This is deliberately simple. Future phases can add secondary
 * dominants, borrowed chords (modal interchange), and smarter key
 * inference that looks at chord history instead of just the last chord.
 */

import {
  CHORD_FORMULAS,
  detectRichness,
  type ChordMatch,
  type ChordQuality,
} from './chords'
import { formatChordName, formatChordSymbol } from './display'
import {
  diatonicChords,
  extendedChordQuality,
  inferKey,
  reduceToTriad,
  romanNumeralExtended,
  type MusicalKey,
} from './keys'
import { describeMove, type MoveDescription } from './feel'
import type { PitchClass } from './notes'

export type Suggestion = {
  readonly root: PitchClass
  readonly quality: ChordQuality
  readonly symbol: string
  readonly name: string
  readonly roman: string
  readonly move: MoveDescription
}

function ensureFormulaRegistered(quality: ChordQuality): void {
  if (!CHORD_FORMULAS.find((f) => f.quality === quality)) {
    throw new Error(`No chord formula registered for quality: ${quality}`)
  }
}

/**
 * Suggest possible next chords from the current chord's position in a
 * key. When an `overallKey` is provided (typically inferred from the
 * user's progression history), suggestions are framed in that key — so
 * if you're playing in C major and currently on Am, we suggest "vi → IV"
 * (pop-punk turn) rather than "i → ♭VI" (which would be the correct
 * reading if you were treating Am as its own tonic but not what a
 * progression in C major wants). Without an overallKey we fall back to
 * inferring the key from the current chord alone.
 *
 * Returns an empty array if the current chord can't be placed in any
 * key (e.g. sus chords, power chords).
 */
export function suggestNext(
  current: ChordMatch,
  overallKey?: MusicalKey | null,
): Suggestion[] {
  const currentTriad = reduceToTriad(current.formula.quality)
  if (currentTriad === null) return []

  const key =
    overallKey ?? inferKey(current.root, current.formula.quality)
  const currentRoman = romanNumeralExtended(
    key,
    current.root,
    current.formula.quality,
  )
  if (!currentRoman) return []

  const candidates = diatonicChords(key)
  const suggestions: Suggestion[] = []

  // Auto-detect richness from the current chord: playing a 9th chord
  // gets 9th-level suggestions, a 13th chord gets 13th-level, etc.
  // Each degree is capped at its idiomatically highest extension.
  const richness = detectRichness(current.formula.quality)

  for (const chord of candidates) {
    // Skip the current chord itself (same root + same base triad)
    if (chord.root === current.root && chord.quality === currentTriad) {
      continue
    }
    const displayQuality: ChordQuality = extendedChordQuality(
      chord.degree,
      key.mode,
      richness,
    )
    ensureFormulaRegistered(displayQuality)
    suggestions.push({
      root: chord.root,
      quality: displayQuality,
      // Spell the chord in the inferred key so flat-preferring keys get
      // flat roots (Bb, Eb, Ab...) instead of sharp equivalents.
      symbol: formatChordSymbol(chord.root, displayQuality, key),
      name: formatChordName(chord.root, displayQuality, key),
      roman: chord.roman,
      move: describeMove(currentRoman, chord.roman, key.mode),
    })
  }

  return suggestions
}
