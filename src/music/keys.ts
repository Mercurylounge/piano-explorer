/**
 * Keys, scales, and Roman numeral analysis.
 *
 * A key is a tonic (the home note) plus a mode (major or minor for now).
 * Every key contains seven diatonic chords — one built on each scale
 * degree — and each of those chords has a Roman numeral name that
 * describes its function in the key.
 *
 * In a MAJOR key the diatonic chords are:
 *   I (maj) — ii (min) — iii (min) — IV (maj) — V (maj) — vi (min) — vii° (dim)
 *
 * In a natural MINOR key they are:
 *   i (min) — ii° (dim) — III (maj) — iv (min) — v (min) — VI (maj) — VII (maj)
 *
 * Uppercase Romans = major quality, lowercase = minor, ° = diminished.
 *
 * We use this to figure out "where in a key" a user's chord sits, which
 * then drives the suggestion tree and the emotional descriptions.
 */

import type { ChordQuality, RichnessLevel } from './chords'
import type { PitchClass } from './notes'

export type KeyMode = 'major' | 'minor'

export type MusicalKey = {
  readonly tonic: PitchClass
  readonly mode: KeyMode
}

/** Major keys whose key signature uses flats: F (1♭), Bb (2♭), Eb (3♭),
 * Ab (4♭), Db (5♭). F#/Gb is ambiguous (6 sharps vs 6 flats) and B is
 * conventionally notated with sharps (5 sharps), so neither is included. */
const FLAT_PREFERRING_MAJOR_TONICS = new Set<PitchClass>([5, 10, 3, 8, 1])

/** Minor keys whose key signature uses flats — the relative minors of
 * the flat major keys: Dm(2), Gm(7), Cm(0), Fm(5), Bbm(10), Ebm(3),
 * Abm(8). */
const FLAT_PREFERRING_MINOR_TONICS = new Set<PitchClass>([2, 7, 0, 5, 10, 3, 8])

/**
 * Whether pitches in the given key should be spelled with flats (Bb, Eb,
 * Ab…) rather than sharps (A#, D#, G#…). Based on the key signature —
 * flat major keys and their relative/parallel minors prefer flats.
 */
export function preferFlats(key: MusicalKey): boolean {
  if (key.mode === 'major') {
    return FLAT_PREFERRING_MAJOR_TONICS.has(key.tonic)
  }
  return FLAT_PREFERRING_MINOR_TONICS.has(key.tonic)
}

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11] as const
const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10] as const

const MAJOR_TRIAD_QUALITIES: readonly ChordQuality[] = [
  'maj', 'min', 'min', 'maj', 'maj', 'min', 'dim',
]
const MINOR_TRIAD_QUALITIES: readonly ChordQuality[] = [
  'min', 'dim', 'maj', 'min', 'min', 'maj', 'maj',
]

const MAJOR_ROMANS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] as const
const MINOR_ROMANS = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] as const

/** Seventh-chord quality for each diatonic degree in a major key.
 * I/IV become maj7, V becomes dominant 7, ii/iii/vi become min7,
 * vii° becomes half-diminished (m7♭5). */
const MAJOR_SEVENTH_QUALITIES: readonly ChordQuality[] = [
  'maj7',
  'min7',
  'min7',
  'maj7',
  '7',
  'min7',
  'min7b5',
]

/** Seventh-chord quality for each diatonic degree in a natural minor key.
 * i/iv/v become min7, ii° becomes m7♭5, III/VI become maj7, VII becomes
 * dominant 7 (since its triad is a major chord a whole tone below i). */
const MINOR_SEVENTH_QUALITIES: readonly ChordQuality[] = [
  'min7',
  'min7b5',
  'maj7',
  'min7',
  'min7',
  'maj7',
  '7',
]

/**
 * The seventh-chord quality for a given diatonic scale degree in a given
 * mode. Degree is 1-7 (I/ii/iii/IV/V/vi/vii°). Used when the suggestion
 * tree wants to offer seventh-chord neighbours instead of plain triads —
 * automatic when the user is already playing a chord with a 7th.
 */
export function seventhChordQuality(
  degree: number,
  mode: KeyMode,
): ChordQuality {
  const table =
    mode === 'major' ? MAJOR_SEVENTH_QUALITIES : MINOR_SEVENTH_QUALITIES
  const quality = table[degree - 1]
  if (!quality) {
    throw new Error(`Invalid diatonic degree: ${degree}`)
  }
  return quality
}

// ── Per-degree extension tables ──────────────────────────────────────
// Each table maps the 7 diatonic degrees to the idiomatic chord quality
// at a given richness level. Where a degree can't idiomatically carry
// an extension (e.g. Imaj11 clashes with the major 3rd, iii9 is
// ambiguous), the quality is capped at the highest usable level.

const MAJOR_NINTH_QUALITIES: readonly ChordQuality[] = [
  'maj9',    // I  — standard
  'min9',    // ii — standard
  'min7',    // iii — capped: iii9 has a natural 9th but iii is already ambiguous
  'maj9',    // IV — standard
  '9',       // V  — dominant 9
  'min9',    // vi — standard
  'min7b5',  // vii° — capped: 9th adds little to half-diminished
]

const MINOR_NINTH_QUALITIES: readonly ChordQuality[] = [
  'min9',    // i   — standard
  'min7b5',  // ii° — capped
  'maj9',    // III — standard
  'min9',    // iv  — standard
  'min7',    // v   — capped: v9 in natural minor is rarely used
  'maj9',    // VI  — standard
  '9',       // VII — dominant 9
]

const MAJOR_ELEVENTH_QUALITIES: readonly ChordQuality[] = [
  'maj9',    // I   — capped: Imaj11 has a natural 11th (F) that clashes with the major 3rd (E)
  'min11',   // ii  — standard, very common in jazz
  'min7',    // iii — capped: iii11 has b9 (one semitone above root) which clashes badly
  'maj9',    // IV  — capped: IV's 11th is the leading tone, sounds dominant over IV
  '11',      // V   — standard, 3rd is conventionally omitted
  'min11',   // vi  — standard
  'min7b5',  // vii° — capped
]

const MINOR_ELEVENTH_QUALITIES: readonly ChordQuality[] = [
  'min11',   // i   — standard
  'min7b5',  // ii° — capped
  'maj9',    // III — capped: III11 has a #11 (the leading tone) which is unusual
  'min11',   // iv  — standard
  'min7',    // v   — capped
  'maj9',    // VI  — capped: VI11 is rare
  '9',       // VII — capped: VII11 is rarely used idiomatically
]

const MAJOR_THIRTEENTH_QUALITIES: readonly ChordQuality[] = [
  'maj13',   // I   — standard (11th omitted in practice)
  'min13',   // ii  — standard
  'min7',    // iii — capped: underlying issues with iii at higher extensions remain
  'maj13',   // IV  — standard
  '13',      // V   — the quintessential dominant 13
  'min9',    // vi  — capped: vi13 duplicates the 3rd of the key, rarely used
  'min7b5',  // vii° — capped
]

const MINOR_THIRTEENTH_QUALITIES: readonly ChordQuality[] = [
  'min13',   // i   — standard
  'min7b5',  // ii° — capped
  'maj13',   // III — standard
  'min13',   // iv  — standard (less common but valid)
  'min7',    // v   — capped
  'maj9',    // VI  — capped: VI13 is rarely used
  '9',       // VII — capped
]

/**
 * The chord quality for a given diatonic degree at a given richness level.
 * Each degree is mapped to its most idiomatic extension at that level.
 * Where a degree can't idiomatically carry the requested extension, it's
 * capped at the highest usable level (e.g. iii in major stays at min7
 * even when richness is '13th').
 */
export function extendedChordQuality(
  degree: number,
  mode: KeyMode,
  richness: RichnessLevel,
): ChordQuality {
  const tables: Record<RichnessLevel, readonly ChordQuality[]> = {
    triad: mode === 'major' ? MAJOR_TRIAD_QUALITIES : MINOR_TRIAD_QUALITIES,
    '7th': mode === 'major' ? MAJOR_SEVENTH_QUALITIES : MINOR_SEVENTH_QUALITIES,
    '9th': mode === 'major' ? MAJOR_NINTH_QUALITIES : MINOR_NINTH_QUALITIES,
    '11th': mode === 'major' ? MAJOR_ELEVENTH_QUALITIES : MINOR_ELEVENTH_QUALITIES,
    '13th': mode === 'major' ? MAJOR_THIRTEENTH_QUALITIES : MINOR_THIRTEENTH_QUALITIES,
  }
  const table = tables[richness]
  const quality = table[degree - 1]
  if (!quality) {
    throw new Error(`Invalid diatonic degree: ${degree}`)
  }
  return quality
}

export type DiatonicChord = {
  readonly degree: number
  readonly roman: string
  readonly root: PitchClass
  readonly quality: ChordQuality
}

/** Every diatonic chord of a key, in scale-degree order (I through vii°). */
export function diatonicChords(key: MusicalKey): DiatonicChord[] {
  const scale = key.mode === 'major' ? MAJOR_SCALE : MINOR_SCALE
  const qualities =
    key.mode === 'major' ? MAJOR_TRIAD_QUALITIES : MINOR_TRIAD_QUALITIES
  const romans = key.mode === 'major' ? MAJOR_ROMANS : MINOR_ROMANS

  return scale.map((interval, i) => {
    const quality = qualities[i]
    const roman = romans[i]
    if (quality === undefined || roman === undefined) {
      throw new Error(`Missing diatonic data at degree ${i + 1}`)
    }
    return {
      degree: i + 1,
      roman,
      root: (((key.tonic + interval) % 12) + 12) % 12 as PitchClass,
      quality,
    }
  })
}

type TriadQuality = 'maj' | 'min' | 'dim' | 'aug'

/**
 * Reduce an extended chord quality to the underlying triad. This is how
 * we match a user's Cmaj7 to the "I" of C major — we strip the 7th and
 * ask "what's the bare triad underneath?"
 */
export function reduceToTriad(quality: ChordQuality): TriadQuality | null {
  switch (quality) {
    case 'maj':
    case 'maj7':
    case 'maj9':
    case 'maj6':
    case 'maj13':
    case 'sixNine':
    case 'add9':
      return 'maj'
    case 'min':
    case 'min7':
    case 'min9':
    case 'min11':
    case 'min13':
    case 'min6':
    case 'minMaj7':
      return 'min'
    case '7':
    case '9':
    case '11':
    case '13':
    case '7b9':
    case '7sharp9':
      // Dominant-family chords are built on a major triad.
      return 'maj'
    case '7b5':
      // Has a major 3rd but a flat 5th — functions as dominant.
      return 'maj'
    case '7sharp5':
      // Augmented dominant — major 3rd, sharp 5th.
      return 'aug'
    case 'dim':
    case 'dim7':
    case 'min7b5':
      return 'dim'
    case 'aug':
      return 'aug'
    case 'sus2':
    case 'sus4':
    case '5':
      return null
  }
}

/**
 * The Roman numeral for a chord in a key, or null if the chord is not
 * diatonic to that key. Extended qualities are reduced to their base triad
 * for matching (so Cmaj7 → I in C major, Am7 → vi in C major).
 */
export function romanNumeral(
  key: MusicalKey,
  root: PitchClass,
  quality: ChordQuality,
): string | null {
  const triad = reduceToTriad(quality)
  if (triad === null) return null

  const chords = diatonicChords(key)
  for (const chord of chords) {
    if (chord.root === root && chord.quality === triad) {
      return chord.roman
    }
  }
  return null
}

/** Semitone → (scale degree, accidental) using a major-scale frame.
 * The natural degrees are at 0, 2, 4, 5, 7, 9, 11 semitones; everything
 * else is either a flat or a sharp alteration of a neighbouring degree. */
const MAJOR_SEMITONE_MAP: Readonly<
  Record<number, { readonly degree: number; readonly accidental: '' | '♭' | '♯' }>
> = {
  0: { degree: 1, accidental: '' },
  1: { degree: 2, accidental: '♭' },
  2: { degree: 2, accidental: '' },
  3: { degree: 3, accidental: '♭' },
  4: { degree: 3, accidental: '' },
  5: { degree: 4, accidental: '' },
  6: { degree: 4, accidental: '♯' },
  7: { degree: 5, accidental: '' },
  8: { degree: 6, accidental: '♭' },
  9: { degree: 6, accidental: '' },
  10: { degree: 7, accidental: '♭' },
  11: { degree: 7, accidental: '' },
}

/** Semitone → (scale degree, accidental) using a natural-minor frame.
 * The natural degrees sit at 0, 2, 3, 5, 7, 8, 10 — so what major calls
 * ♭3, ♭6, ♭7 are the naturals in minor, and what major calls 3, 6, 7 are
 * the sharp alterations (raised 3 / 6 / 7). This matches conventional
 * minor-key Roman numeral analysis. */
const MINOR_SEMITONE_MAP: Readonly<
  Record<number, { readonly degree: number; readonly accidental: '' | '♭' | '♯' }>
> = {
  0: { degree: 1, accidental: '' },
  1: { degree: 2, accidental: '♭' },
  2: { degree: 2, accidental: '' },
  3: { degree: 3, accidental: '' },
  4: { degree: 3, accidental: '♯' },
  5: { degree: 4, accidental: '' },
  6: { degree: 4, accidental: '♯' },
  7: { degree: 5, accidental: '' },
  8: { degree: 6, accidental: '' },
  9: { degree: 6, accidental: '♯' },
  10: { degree: 7, accidental: '' },
  11: { degree: 7, accidental: '♯' },
}

const BASE_ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const

/**
 * Like romanNumeral but never gives up. Non-diatonic chords get labelled
 * with borrowed Roman numerals using standard accidental notation: Bb in
 * C major becomes ♭VII, Eb in C major becomes ♭III, D major in C major
 * becomes II (a secondary dominant), and so on. Uses major-scale frame
 * for major keys and natural-minor frame for minor keys, so diatonic
 * chords in minor don't get spurious accidentals.
 */
export function romanNumeralExtended(
  key: MusicalKey,
  root: PitchClass,
  quality: ChordQuality,
): string | null {
  const diatonic = romanNumeral(key, root, quality)
  if (diatonic) return diatonic

  const triad = reduceToTriad(quality)
  if (triad === null) return null

  const semitones = (((root - key.tonic) % 12) + 12) % 12
  const map = key.mode === 'major' ? MAJOR_SEMITONE_MAP : MINOR_SEMITONE_MAP
  const info = map[semitones]
  if (!info) return null

  const base = BASE_ROMANS[info.degree - 1]
  if (!base) return null

  const cased = triad === 'maj' ? base : base.toLowerCase()
  const suffix = triad === 'dim' ? '°' : ''

  return `${info.accidental}${cased}${suffix}`
}

/**
 * Best-effort key inference from a single chord. Majors and dominant 7s
 * imply a major key on their root; minors imply a minor key on their
 * root. Ambiguous qualities default to major.
 */
export function inferKey(
  root: PitchClass,
  quality: ChordQuality,
): MusicalKey {
  const triad = reduceToTriad(quality)
  const mode: KeyMode = triad === 'min' ? 'minor' : 'major'
  return { tonic: root, mode }
}

