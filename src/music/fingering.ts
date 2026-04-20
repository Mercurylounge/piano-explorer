/**
 * Piano fingering suggestions.
 *
 * Standard piano finger numbering: 1=thumb, 2=index, 3=middle,
 * 4=ring, 5=pinky. Same for both hands, but mirrored (RH thumb
 * is leftmost, LH thumb is rightmost).
 *
 * For basic chords we use standard fingering patterns:
 * - 3-note chords (triads): RH 1-3-5, LH 5-3-1
 * - 4-note chords (7ths): RH 1-2-3-5 or 1-2-4-5, LH 5-3-2-1 or 5-4-2-1
 * - 5-note chords: RH 1-2-3-4-5, LH 5-4-3-2-1
 *
 * These are standard teaching fingerings. Real pianists adapt
 * based on context, but for beginners these are always correct.
 */

export type Hand = 'right' | 'left'

/**
 * Get finger numbers for a chord with the given number of notes.
 * Returns an array of finger numbers (1-5) matching each note
 * from lowest to highest.
 */
export function getFingerNumbers(noteCount: number, hand: Hand): number[] {
  if (hand === 'right') {
    return getRightHandFingering(noteCount)
  }
  return getLeftHandFingering(noteCount)
}

function getRightHandFingering(noteCount: number): number[] {
  switch (noteCount) {
    case 2: return [1, 5]
    case 3: return [1, 3, 5]
    case 4: return [1, 2, 3, 5]
    case 5: return [1, 2, 3, 4, 5]
    case 6: return [1, 2, 3, 4, 5, 5] // 6-note chords are rare, repeat pinky
    default: return Array.from({ length: noteCount }, (_, i) => Math.min(i + 1, 5))
  }
}

function getLeftHandFingering(noteCount: number): number[] {
  switch (noteCount) {
    case 2: return [5, 1]
    case 3: return [5, 3, 1]
    case 4: return [5, 3, 2, 1]
    case 5: return [5, 4, 3, 2, 1]
    case 6: return [5, 5, 4, 3, 2, 1]
    default: return Array.from({ length: noteCount }, (_, i) => Math.max(5 - i, 1))
  }
}
