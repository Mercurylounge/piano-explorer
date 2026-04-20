/**
 * Notes and pitch-class math.
 *
 * Western music divides an octave into 12 equally-spaced pitches (semitones).
 * We represent each pitch in two ways:
 *
 * - PitchClass: a number 0-11 for the class only. Two notes an octave apart
 *   share the same pitch class — C4 and C5 both have pitch class 0. This is
 *   what matters for chords and scales, because chord quality doesn't depend
 *   on which octave you play the notes in.
 *
 * - Note: a pitch class plus an octave. This is what matters for the
 *   fretboard, because E2 on the low string is a physically different pitch
 *   from E4 on the high string, even though they share a pitch class.
 *
 * Spelling convention: we use sharps (C#, D#, F#, G#, A#) consistently.
 * Flats (Db, Eb, Gb, Ab, Bb) refer to the same pitches — we just pick one
 * spelling so the UI stays simple. Parsing accepts either.
 */

export type PitchClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

export type Note = {
  readonly pitchClass: PitchClass
  readonly octave: number
}

export const PITCH_CLASS_NAMES = {
  0: 'C',
  1: 'C#',
  2: 'D',
  3: 'D#',
  4: 'E',
  5: 'F',
  6: 'F#',
  7: 'G',
  8: 'G#',
  9: 'A',
  10: 'A#',
  11: 'B',
} as const

export type PitchClassName = (typeof PITCH_CLASS_NAMES)[PitchClass]

/** Flat-based spellings, used as an alternative display when the current
 * key has a flat key signature (F, Bb, Eb, Ab, Db, Gb, Cb major and their
 * parallel/relative minors). Same pitch classes, different written names. */
export const PITCH_CLASS_NAMES_FLAT = {
  0: 'C',
  1: 'Db',
  2: 'D',
  3: 'Eb',
  4: 'E',
  5: 'F',
  6: 'Gb',
  7: 'G',
  8: 'Ab',
  9: 'A',
  10: 'Bb',
  11: 'B',
} as const

/** Format a pitch class using either sharps or flats. Callers who know
 * the musical context pass `preferFlats: true` for flat-preferring keys
 * and `false` for sharp-preferring or neutral keys. */
export function formatPitchClassWithPreference(
  pc: PitchClass,
  preferFlats: boolean,
): string {
  return preferFlats ? PITCH_CLASS_NAMES_FLAT[pc] : PITCH_CLASS_NAMES[pc]
}

const FLAT_ALIASES: Readonly<Record<string, PitchClassName>> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
}

const NAME_TO_CLASS: ReadonlyMap<string, PitchClass> = new Map(
  (Object.entries(PITCH_CLASS_NAMES) as [string, PitchClassName][]).map(
    ([pc, name]) => [name, Number(pc) as PitchClass],
  ),
)

/**
 * Parse a pitch class name like "C", "F#", or "Bb" into its 0–11 index.
 * Accepts flats as aliases for the equivalent sharp.
 */
export function parsePitchClass(name: string): PitchClass {
  const normalized = FLAT_ALIASES[name] ?? name
  const pc = NAME_TO_CLASS.get(normalized)
  if (pc === undefined) {
    throw new Error(`Unknown pitch class: ${name}`)
  }
  return pc
}

/** Parse a full note name like "C4", "F#3", or "Bb2". */
export function parseNote(name: string): Note {
  const match = /^([A-G][#b]?)(-?\d+)$/.exec(name)
  const letter = match?.[1]
  const octave = match?.[2]
  if (letter === undefined || octave === undefined) {
    throw new Error(`Invalid note name: ${name}`)
  }
  return {
    pitchClass: parsePitchClass(letter),
    octave: Number(octave),
  }
}

/** Format a pitch class as its sharp-preferred name. */
export function formatPitchClass(pc: PitchClass): PitchClassName {
  return PITCH_CLASS_NAMES[pc]
}

/** Format a note as "C4", "F#3", etc. */
export function formatNote(note: Note): string {
  return `${formatPitchClass(note.pitchClass)}${note.octave}`
}

/**
 * Distance in semitones from `from` to `to`. Positive means `to` is higher.
 * Octave-aware: E4 → E5 is +12, not 0.
 */
export function semitonesBetween(from: Note, to: Note): number {
  return (to.octave - from.octave) * 12 + (to.pitchClass - from.pitchClass)
}

/**
 * Interval between two pitch classes, ignoring octave. Always 0–11.
 * C → E is 4 (a major third). E → C is 8 (a minor sixth, going up).
 * This is what chord detection uses, because chord quality is defined by
 * intervals from the root regardless of octave.
 */
export function intervalBetween(from: PitchClass, to: PitchClass): number {
  return (to - from + 12) % 12
}

/**
 * Shift a note up (positive) or down (negative) by N semitones.
 * Octave rolls over correctly when crossing C.
 */
export function transpose(note: Note, semitones: number): Note {
  const total = note.pitchClass + semitones
  const octave = note.octave + Math.floor(total / 12)
  const pitchClass = (((total % 12) + 12) % 12) as PitchClass
  return { pitchClass, octave }
}
