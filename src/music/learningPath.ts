/**
 * Guided learning path for piano beginners.
 *
 * Organises chords into progressive difficulty levels. Each level
 * introduces a small set of chords that build on what came before.
 * The path is designed so that every level also teaches a common
 * progression using chords from that level and earlier.
 *
 * Progress is tracked by which chords the user has "practised"
 * (clicked through in the guided view or answered correctly in quiz).
 */

import type { ChordQuality } from './chords'
import type { PitchClass } from './notes'

export type LearningChord = {
  readonly root: PitchClass
  readonly quality: ChordQuality
  readonly symbol: string
  readonly tip: string
}

export type LearningLevel = {
  readonly name: string
  readonly description: string
  readonly chords: readonly LearningChord[]
  /** A suggested progression using chords from this level and earlier. */
  readonly progression: readonly string[]
}

export const LEARNING_PATH: readonly LearningLevel[] = [
  {
    name: 'The Big Three',
    description: 'C, F, and G major — the I, IV, and V of C major. These three chords are the foundation of thousands of songs.',
    chords: [
      { root: 0, quality: 'maj', symbol: 'C', tip: 'All white keys: C-E-G. The home base of music.' },
      { root: 5, quality: 'maj', symbol: 'F', tip: 'F-A-C. The subdominant — opens things up without tension.' },
      { root: 7, quality: 'maj', symbol: 'G', tip: 'G-B-D. The dominant — creates tension that wants to resolve back to C.' },
    ],
    progression: ['C', 'F', 'G', 'C'],
  },
  {
    name: 'Adding Minor',
    description: 'Am, Dm, and Em — the minor chords of C major. Same notes, different mood.',
    chords: [
      { root: 9, quality: 'min', symbol: 'Am', tip: 'A-C-E. The relative minor of C — same notes, melancholy feel.' },
      { root: 2, quality: 'min', symbol: 'Dm', tip: 'D-F-A. The ii chord — naturally leads to G.' },
      { root: 4, quality: 'min', symbol: 'Em', tip: 'E-G-B. The iii chord — ambiguous and floaty.' },
    ],
    progression: ['C', 'Am', 'F', 'G'],
  },
  {
    name: 'Key of G',
    description: 'Branch out from C major into G major. One new note: F#.',
    chords: [
      { root: 2, quality: 'maj', symbol: 'D', tip: 'D-F#-A. The V of G major — your first sharp key chord.' },
      { root: 4, quality: 'min', symbol: 'Em', tip: 'You already know this one — it\'s the vi of G major too.' },
      { root: 11, quality: 'min', symbol: 'Bm', tip: 'B-D-F#. The iii of G — a stretch but a useful chord.' },
    ],
    progression: ['G', 'Em', 'C', 'D'],
  },
  {
    name: 'Seventh Chords',
    description: 'Add a 7th to create richer, more colourful chords. Essential for jazz and pop.',
    chords: [
      { root: 0, quality: 'maj7', symbol: 'Cmaj7', tip: 'C-E-G-B. Major triad + major 7th. Wistful, dreamy.' },
      { root: 2, quality: 'min7', symbol: 'Dm7', tip: 'D-F-A-C. Minor triad + minor 7th. Soft and jazzy.' },
      { root: 7, quality: '7', symbol: 'G7', tip: 'G-B-D-F. Dominant 7th — the tritone creates tension that demands resolution.' },
    ],
    progression: ['Cmaj7', 'Dm7', 'G7', 'Cmaj7'],
  },
  {
    name: 'The Jazz ii-V-I',
    description: 'The most important progression in jazz. Learn it in two keys.',
    chords: [
      { root: 9, quality: 'min7', symbol: 'Am7', tip: 'A-C-E-G. Minor 7th — gentle, unresolved.' },
      { root: 5, quality: 'maj7', symbol: 'Fmaj7', tip: 'F-A-C-E. Major 7th on the subdominant — warm and open.' },
      { root: 4, quality: 'min7', symbol: 'Em7', tip: 'E-G-B-D. The ii of D major — sets up A7.' },
    ],
    progression: ['Dm7', 'G7', 'Cmaj7'],
  },
  {
    name: 'Suspended & Augmented',
    description: 'Chords that float or shimmer — no clear major or minor character.',
    chords: [
      { root: 0, quality: 'sus4', symbol: 'Csus4', tip: 'C-F-G. The 3rd is replaced by the 4th — a question mark.' },
      { root: 0, quality: 'sus2', symbol: 'Csus2', tip: 'C-D-G. The 3rd is replaced by the 2nd — open and spacious.' },
      { root: 0, quality: 'aug', symbol: 'Caug', tip: 'C-E-G#. Two stacked major 3rds — dreamlike, no clear root.' },
      { root: 0, quality: 'dim', symbol: 'Cdim', tip: 'C-Eb-Gb. The tritone makes it unstable — wants to move.' },
    ],
    progression: ['C', 'Csus4', 'C', 'Csus2'],
  },
]

/** All unique chord symbols across the entire learning path. */
export function allLearningChordSymbols(): string[] {
  const symbols: string[] = []
  for (const level of LEARNING_PATH) {
    for (const chord of level.chords) {
      if (!symbols.includes(chord.symbol)) {
        symbols.push(chord.symbol)
      }
    }
  }
  return symbols
}

/** Get a random chord from levels up to and including `maxLevel` (0-indexed). */
export function randomQuizChord(maxLevel: number): LearningChord {
  const available: LearningChord[] = []
  for (let i = 0; i <= Math.min(maxLevel, LEARNING_PATH.length - 1); i++) {
    available.push(...LEARNING_PATH[i]!.chords)
  }
  return available[Math.floor(Math.random() * available.length)]!
}
