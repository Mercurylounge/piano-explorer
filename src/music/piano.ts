/**
 * Piano-specific helpers.
 *
 * Maps between MIDI-style note numbers and the keyboard layout.
 * A piano key is identified by its Note (pitch class + octave).
 * Black keys are the sharps/flats; white keys are the naturals.
 *
 * We represent the 3-octave range C3–B5 as 36 consecutive notes.
 * Each key knows whether it's black or white and its position in
 * the visual layout.
 */

import type { Note, PitchClass } from './notes'

/** Pitch classes that are black keys on a piano. */
const BLACK_KEY_PITCH_CLASSES = new Set<PitchClass>([1, 3, 6, 8, 10])

/** Whether a pitch class corresponds to a black key. */
export function isBlackKey(pc: PitchClass): boolean {
  return BLACK_KEY_PITCH_CLASSES.has(pc)
}

export type PianoKey = {
  readonly note: Note
  readonly isBlack: boolean
  /** Index within the full key range (0 = first key). */
  readonly index: number
  /** The index of the white key this key sits on or next to.
   * For white keys this is their own position in the white-key sequence.
   * For black keys this is the white key immediately to the left. */
  readonly whiteKeyIndex: number
}

/**
 * Generate the full set of piano keys for a given range.
 * Default is C3–B5 (3 octaves, 36 keys).
 */
export function generatePianoKeys(
  startOctave: number = 3,
  octaves: number = 3,
): PianoKey[] {
  const keys: PianoKey[] = []
  let whiteIndex = 0

  for (let oct = startOctave; oct < startOctave + octaves; oct++) {
    for (let pc = 0; pc < 12; pc++) {
      const pitchClass = pc as PitchClass
      const black = isBlackKey(pitchClass)
      const key: PianoKey = {
        note: { pitchClass, octave: oct },
        isBlack: black,
        index: keys.length,
        whiteKeyIndex: black ? whiteIndex - 1 : whiteIndex,
      }
      keys.push(key)
      if (!black) whiteIndex++
    }
  }

  return keys
}

/** Count the white keys in a range. */
export function whiteKeyCount(octaves: number = 3): number {
  return octaves * 7 // 7 white keys per octave
}

/**
 * Check whether a note is in the set of highlighted pitch classes.
 * Used to light up keys when a chord is selected.
 */
export function isNoteHighlighted(
  note: Note,
  highlightedPitchClasses: ReadonlySet<PitchClass>,
): boolean {
  return highlightedPitchClasses.has(note.pitchClass)
}
