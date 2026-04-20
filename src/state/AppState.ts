/**
 * Application state and reducer for Piano Explorer.
 *
 * State tracks the user's current chord selection and progression history.
 * The chord browser (root + quality picker) is the primary input method,
 * with interactive keyboard mode as a secondary option.
 */

import type { ChordQuality } from '../music/chords'
import type { PitchClass } from '../music/notes'

/** A chord the user has selected — stored by identity (root + quality)
 * plus display strings so we don't have to re-derive them later. */
export type RememberedChord = {
  readonly root: PitchClass
  readonly quality: ChordQuality
  readonly symbol: string
  readonly name: string
}
