/**
 * Chord formulas and chord identification.
 *
 * A chord is defined by its *intervals from the root*, regardless of
 * which octave each note is played in. So a C major chord is the set of
 * pitch classes { C, E, G }, which can also be described as { 0, 4, 7 }
 * semitones from C — a root, a major third, and a perfect fifth.
 *
 * CHORD_FORMULAS below is the complete set of chord shapes we recognise.
 * Each entry is "if you see these intervals stacked on any root, that's
 * this chord." Adding new chord qualities is a single-row change.
 *
 * Matching has two passes:
 *
 * 1. Exact match — the input's interval set is exactly equal to a formula.
 *    Example: {C, E, G, B} → Cmaj7.
 *
 * 2. Partial match — no exact match was found, but the input is a strict
 *    subset of some formula(s) and the missing intervals are "tolerable"
 *    (at most MAX_MISSING, and the defining quality note is still present).
 *    This handles jazz shell voicings: a G13 played as {G, B, F, E} omits
 *    the 5th, 9th, and 11th but still unambiguously reads as G13 because
 *    the root, 3rd, 7th, and 13th are there.
 *
 * An ambiguous set like {C, E, G, A} produces multiple exact matches
 * (C6 and Am7); partial matches are ranked by (fewest missing, highest
 * commonness).
 */

import {
  formatPitchClass,
  intervalBetween,
  type PitchClass,
} from './notes'

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'sus2'
  | 'sus4'
  | 'maj7'
  | '7'
  | 'min7'
  | 'dim7'
  | 'min7b5'
  | 'minMaj7'
  | 'maj6'
  | 'min6'
  | 'sixNine'
  | 'add9'
  | 'maj9'
  | '9'
  | 'min9'
  | '11'
  | 'min11'
  | '13'
  | 'maj13'
  | 'min13'
  | '7b5'
  | '7sharp5'
  | '7b9'
  | '7sharp9'
  | '5'

export type ChordFormula = {
  readonly quality: ChordQuality
  /** Intervals from the root, in semitones (pitch-class only, no octaves). */
  readonly intervals: readonly number[]
  /** What to append to the root name — "Cmaj7" has symbol "maj7", "Am" has "m". */
  readonly symbol: string
  /** Human-readable name, used after the root: "C major 7". */
  readonly name: string
  /** 0–10: how common this chord is. Higher = preferred when multiple match. */
  readonly commonness: number
}

export const CHORD_FORMULAS: readonly ChordFormula[] = [
  // Triads — the bread and butter
  { quality: 'maj',      intervals: [0, 4, 7],            symbol: '',       name: 'major',           commonness: 10 },
  { quality: 'min',      intervals: [0, 3, 7],            symbol: 'm',      name: 'minor',           commonness: 10 },
  { quality: 'sus4',     intervals: [0, 5, 7],            symbol: 'sus4',   name: 'suspended 4',     commonness: 7  },
  { quality: 'sus2',     intervals: [0, 2, 7],            symbol: 'sus2',   name: 'suspended 2',     commonness: 7  },
  { quality: 'dim',      intervals: [0, 3, 6],            symbol: 'dim',    name: 'diminished',      commonness: 6  },
  { quality: 'aug',      intervals: [0, 4, 8],            symbol: 'aug',    name: 'augmented',       commonness: 5  },

  // Power chord — two notes, everywhere in rock
  { quality: '5',        intervals: [0, 7],               symbol: '5',      name: 'power chord',     commonness: 8  },

  // Seventh chords — the jazz/pop workhorses
  { quality: 'maj7',     intervals: [0, 4, 7, 11],        symbol: 'maj7',   name: 'major 7',         commonness: 9  },
  { quality: '7',        intervals: [0, 4, 7, 10],        symbol: '7',      name: 'dominant 7',      commonness: 9  },
  { quality: 'min7',     intervals: [0, 3, 7, 10],        symbol: 'm7',     name: 'minor 7',         commonness: 9  },
  { quality: 'min7b5',   intervals: [0, 3, 6, 10],        symbol: 'm7b5',   name: 'half-diminished', commonness: 5  },
  { quality: 'dim7',     intervals: [0, 3, 6, 9],         symbol: 'dim7',   name: 'diminished 7',    commonness: 4  },
  { quality: 'minMaj7',  intervals: [0, 3, 7, 11],        symbol: 'mMaj7',  name: 'minor-major 7',   commonness: 3  },

  // Altered dominants (jazz)
  { quality: '7b5',      intervals: [0, 4, 6, 10],        symbol: '7b5',    name: 'dominant 7 ♭5',   commonness: 3  },
  { quality: '7sharp5',  intervals: [0, 4, 8, 10],        symbol: '7#5',    name: 'dominant 7 ♯5',   commonness: 3  },
  { quality: '7b9',      intervals: [0, 1, 4, 7, 10],     symbol: '7b9',    name: 'dominant 7 ♭9',   commonness: 3  },
  { quality: '7sharp9',  intervals: [0, 3, 4, 7, 10],     symbol: '7#9',    name: 'dominant 7 ♯9',   commonness: 3  },

  // Sixth chords
  { quality: 'maj6',     intervals: [0, 4, 7, 9],         symbol: '6',      name: 'major 6',         commonness: 6  },
  { quality: 'min6',     intervals: [0, 3, 7, 9],         symbol: 'm6',     name: 'minor 6',         commonness: 6  },
  { quality: 'sixNine',  intervals: [0, 2, 4, 7, 9],      symbol: '6/9',    name: '6 add 9',         commonness: 4  },

  // 9ths
  { quality: 'add9',     intervals: [0, 2, 4, 7],         symbol: 'add9',   name: 'add 9',           commonness: 6  },
  { quality: 'maj9',     intervals: [0, 2, 4, 7, 11],     symbol: 'maj9',   name: 'major 9',         commonness: 5  },
  { quality: '9',        intervals: [0, 2, 4, 7, 10],     symbol: '9',      name: 'dominant 9',      commonness: 5  },
  { quality: 'min9',     intervals: [0, 2, 3, 7, 10],     symbol: 'm9',     name: 'minor 9',         commonness: 5  },

  // 11ths (dominant 11 usually omits the 3rd; minor 11 keeps it)
  { quality: '11',       intervals: [0, 2, 5, 7, 10],     symbol: '11',     name: 'dominant 11',     commonness: 3  },
  { quality: 'min11',    intervals: [0, 2, 3, 5, 7, 10],  symbol: 'm11',    name: 'minor 11',        commonness: 4  },

  // 13ths — full voicings, 6 notes each. Partial matching handles shell voicings.
  { quality: '13',       intervals: [0, 2, 4, 7, 9, 10],  symbol: '13',     name: 'dominant 13',     commonness: 4  },
  { quality: 'maj13',    intervals: [0, 2, 4, 7, 9, 11],  symbol: 'maj13',  name: 'major 13',        commonness: 3  },
  { quality: 'min13',    intervals: [0, 2, 3, 7, 9, 10],  symbol: 'm13',    name: 'minor 13',        commonness: 3  },
]

export type MatchConfidence = 'exact' | 'partial'

/**
 * The "richness level" of a chord — how far up the extension stack it
 * goes. Used to auto-detect how sophisticated the user's suggestions
 * should be: playing a triad gets triad suggestions, playing a 9th chord
 * gets 9th-level suggestions, etc.
 */
export type RichnessLevel = 'triad' | '7th' | '9th' | '11th' | '13th'

/**
 * Detect the richness level of a chord quality. This determines what
 * level of extensions the suggestion tree offers as neighbours.
 */
export function detectRichness(quality: ChordQuality): RichnessLevel {
  switch (quality) {
    case 'maj':
    case 'min':
    case 'dim':
    case 'aug':
    case 'sus2':
    case 'sus4':
    case '5':
    case 'maj6':
    case 'min6':
    case 'sixNine':
    case 'add9':
      return 'triad'
    case 'maj7':
    case '7':
    case 'min7':
    case 'dim7':
    case 'min7b5':
    case 'minMaj7':
    case '7b5':
    case '7sharp5':
    case '7b9':
    case '7sharp9':
      return '7th'
    case 'maj9':
    case '9':
    case 'min9':
      return '9th'
    case '11':
    case 'min11':
      return '11th'
    case '13':
    case 'maj13':
    case 'min13':
      return '13th'
  }
}

/**
 * Whether a chord quality includes a 7th — used to decide whether the
 * suggestion tree should offer seventh-chord neighbours or plain triads.
 * Convenience wrapper around detectRichness for backward compatibility.
 */
export function hasSeventh(quality: ChordQuality): boolean {
  return detectRichness(quality) !== 'triad'
}

export type ChordMatch = {
  readonly root: PitchClass
  readonly formula: ChordFormula
  /** Full chord symbol, e.g. "Cmaj7", "Am", "F#dim". */
  readonly symbol: string
  /** Full human name, e.g. "C major 7". */
  readonly name: string
  /** 'exact' if every formula interval is present; 'partial' if some are missing. */
  readonly confidence: MatchConfidence
  /** For partial matches, the formula intervals that weren't played. Empty for exact. */
  readonly missingIntervals: readonly number[]
}

/**
 * Maximum number of formula intervals that can be absent from the input and
 * still count as a partial match. Keeps partial matching from producing
 * wildly over-interpreted results (e.g. matching two notes against a 6-note
 * 13th formula).
 */
const MAX_MISSING_FOR_PARTIAL = 2

/**
 * Identify every chord interpretation of a set of pitch classes.
 *
 * First tries to find exact matches. If none exist and the input has at
 * least three notes, falls back to partial matches — chords where the
 * input is a strict subset of the formula, the defining 3rd/4th is still
 * present, and at most MAX_MISSING_FOR_PARTIAL intervals are absent.
 *
 * Results are sorted by commonness (for exact matches) or by (fewest
 * missing, then commonness) for partial matches.
 */
export function identifyChord(
  pitchClasses: Iterable<PitchClass>,
): ChordMatch[] {
  const noteSet = new Set(pitchClasses)
  if (noteSet.size === 0) return []

  const exactMatches = findExactMatches(noteSet)
  if (exactMatches.length > 0) {
    return exactMatches.sort(
      (a, b) => b.formula.commonness - a.formula.commonness,
    )
  }

  if (noteSet.size < 3) return []

  const partialMatches = findPartialMatches(noteSet)
  partialMatches.sort((a, b) => {
    if (a.missingIntervals.length !== b.missingIntervals.length) {
      return a.missingIntervals.length - b.missingIntervals.length
    }
    return b.formula.commonness - a.formula.commonness
  })
  return partialMatches.slice(0, 3)
}

function findExactMatches(noteSet: ReadonlySet<PitchClass>): ChordMatch[] {
  const matches: ChordMatch[] = []
  for (const root of noteSet) {
    const intervalsFromRoot = new Set<number>()
    for (const pc of noteSet) {
      intervalsFromRoot.add(intervalBetween(root, pc))
    }
    for (const formula of CHORD_FORMULAS) {
      if (intervalsEqual(intervalsFromRoot, formula.intervals)) {
        matches.push(buildMatch(root, formula, 'exact', []))
      }
    }
  }
  return matches
}

function findPartialMatches(noteSet: ReadonlySet<PitchClass>): ChordMatch[] {
  const matches: ChordMatch[] = []
  for (const root of noteSet) {
    const intervalsFromRoot = new Set<number>()
    for (const pc of noteSet) {
      intervalsFromRoot.add(intervalBetween(root, pc))
    }
    for (const formula of CHORD_FORMULAS) {
      const formulaSet = new Set(formula.intervals)
      if (!isStrictSubset(intervalsFromRoot, formulaSet)) continue

      const missing = formula.intervals.filter(
        (i) => !intervalsFromRoot.has(i),
      )
      if (missing.length > MAX_MISSING_FOR_PARTIAL) continue
      if (!hasQualityInterval(intervalsFromRoot, formula)) continue

      matches.push(buildMatch(root, formula, 'partial', missing))
    }
  }
  return matches
}

function buildMatch(
  root: PitchClass,
  formula: ChordFormula,
  confidence: MatchConfidence,
  missingIntervals: readonly number[],
): ChordMatch {
  const rootName = formatPitchClass(root)
  return {
    root,
    formula,
    symbol: `${rootName}${formula.symbol}`,
    name: `${rootName} ${formula.name}`,
    confidence,
    missingIntervals,
  }
}

function intervalsEqual(
  actual: ReadonlySet<number>,
  expected: readonly number[],
): boolean {
  if (actual.size !== expected.length) return false
  for (const interval of expected) {
    if (!actual.has(interval)) return false
  }
  return true
}

function isStrictSubset(
  subset: ReadonlySet<number>,
  superset: ReadonlySet<number>,
): boolean {
  if (subset.size >= superset.size) return false
  for (const item of subset) {
    if (!superset.has(item)) return false
  }
  return true
}

/**
 * For a partial match, the input must contain the formula's "quality
 * interval" — the 3rd (major or minor), the sus 4th, or whatever interval
 * defines the chord's basic character. Without it, we can't tell a major
 * chord from a minor chord just by subset containment, and would produce
 * misleading matches.
 */
function hasQualityInterval(
  input: ReadonlySet<number>,
  formula: ChordFormula,
): boolean {
  const qualityInterval = formula.intervals.find(
    (i) => i === 3 || i === 4 || i === 5,
  )
  if (qualityInterval === undefined) return true
  return input.has(qualityInterval)
}
