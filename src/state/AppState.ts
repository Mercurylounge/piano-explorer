/**
 * Application state and reducer for Piano Explorer.
 *
 * State tracks the user's current chord selection and progression history.
 * The chord browser (root + quality picker) is the primary input method,
 * with interactive keyboard mode as a secondary option.
 */

import type { ChordQuality } from '../music/chords'
import type { Note, PitchClass } from '../music/notes'

/** A chord the user has selected — stored by identity (root + quality)
 * plus display strings and the actual voiced notes so playback
 * preserves inversions and octave placement. */
export type RememberedChord = {
  readonly root: PitchClass
  readonly quality: ChordQuality
  readonly symbol: string
  readonly name: string
  /** The actual notes (with octaves) as they were voiced when added.
   * Used for accurate playback of inversions. */
  readonly voicedNotes: readonly Note[]
}
