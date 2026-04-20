import { describe, expect, it } from 'vitest'
import { detectRichness, identifyChord } from './chords'
import { parsePitchClass, type PitchClass } from './notes'

function pcs(...names: string[]): PitchClass[] {
  return names.map(parsePitchClass)
}

describe('identifyChord — triads', () => {
  it('identifies C major', () => {
    const [match] = identifyChord(pcs('C', 'E', 'G'))
    expect(match?.symbol).toBe('C')
    expect(match?.name).toBe('C major')
  })

  it('identifies A minor', () => {
    const [match] = identifyChord(pcs('A', 'C', 'E'))
    expect(match?.symbol).toBe('Am')
  })

  it('identifies F# diminished', () => {
    const [match] = identifyChord(pcs('F#', 'A', 'C'))
    expect(match?.symbol).toBe('F#dim')
  })

  it('identifies C augmented', () => {
    const [match] = identifyChord(pcs('C', 'E', 'G#'))
    expect(match?.symbol).toBe('Caug')
  })

  it('identifies Dsus4 and Dsus2', () => {
    const [sus4] = identifyChord(pcs('D', 'G', 'A'))
    expect(sus4?.symbol).toBe('Dsus4')
    const [sus2] = identifyChord(pcs('D', 'E', 'A'))
    expect(sus2?.symbol).toBe('Dsus2')
  })
})

describe('identifyChord — sevenths', () => {
  it('identifies Cmaj7', () => {
    const [match] = identifyChord(pcs('C', 'E', 'G', 'B'))
    expect(match?.symbol).toBe('Cmaj7')
  })

  it('identifies G7 (dominant)', () => {
    const [match] = identifyChord(pcs('G', 'B', 'D', 'F'))
    expect(match?.symbol).toBe('G7')
  })

  it('identifies Am7 as the preferred reading of {A, C, E, G}', () => {
    // Same pitch classes as C6, but Am7 is more common in pop/rock/jazz
    // so it should come first when sorted by commonness.
    const matches = identifyChord(pcs('A', 'C', 'E', 'G'))
    expect(matches[0]?.symbol).toBe('Am7')
    expect(matches.map((m) => m.symbol)).toContain('C6')
  })

  it('identifies Bm7b5 among the matches for {B, D, F, A}', () => {
    // These notes are enharmonically ambiguous: Bm7b5 and Dm6 are the same
    // set of pitch classes. We just assert both interpretations are found —
    // the UI will let the user pick based on musical context.
    const matches = identifyChord(pcs('B', 'D', 'F', 'A'))
    const symbols = matches.map((m) => m.symbol)
    expect(symbols).toContain('Bm7b5')
    expect(symbols).toContain('Dm6')
  })
})

describe('identifyChord — extensions', () => {
  it('identifies Cadd9', () => {
    const [match] = identifyChord(pcs('C', 'D', 'E', 'G'))
    expect(match?.symbol).toBe('Cadd9')
  })

  it('identifies Cmaj9', () => {
    const [match] = identifyChord(pcs('C', 'D', 'E', 'G', 'B'))
    expect(match?.symbol).toBe('Cmaj9')
  })
})

describe('identifyChord — power chords and misc', () => {
  it('identifies E5 (power chord)', () => {
    const [match] = identifyChord(pcs('E', 'B'))
    expect(match?.symbol).toBe('E5')
  })

  it('identifies Cmaj6', () => {
    // {C, E, G, A} is ambiguous — Am7 wins, but C6 is also in the results
    const matches = identifyChord(pcs('C', 'E', 'G', 'A'))
    expect(matches.map((m) => m.symbol)).toContain('C6')
  })
})

describe('identifyChord — jazz extensions (exact matches)', () => {
  it('identifies a full G13 chord (6 notes)', () => {
    const [match] = identifyChord(pcs('G', 'A', 'B', 'D', 'E', 'F'))
    expect(match?.symbol).toBe('G13')
    expect(match?.confidence).toBe('exact')
  })

  it('identifies both Cmaj13 and Am11 for their shared 6-note set', () => {
    // {C, D, E, G, A, B} is the C major scale minus F — enharmonically both
    // Cmaj13 (rooted on C) and Am11 (rooted on A). Both are valid; we just
    // assert both are present among the matches.
    const matches = identifyChord(pcs('C', 'D', 'E', 'G', 'A', 'B'))
    const symbols = matches.map((m) => m.symbol)
    expect(symbols).toContain('Cmaj13')
    expect(symbols).toContain('Am11')
    expect(matches[0]?.confidence).toBe('exact')
  })

  it('identifies C 6/9', () => {
    const [match] = identifyChord(pcs('C', 'D', 'E', 'G', 'A'))
    // Cmaj13 won't match (needs B). Should be C 6/9.
    expect(match?.symbol).toBe('C6/9')
  })

  it('identifies the Hendrix chord (E7#9)', () => {
    const [match] = identifyChord(pcs('E', 'G#', 'B', 'D', 'G'))
    expect(match?.symbol).toBe('E7#9')
  })

  it('identifies G7b9', () => {
    const [match] = identifyChord(pcs('G', 'Ab', 'B', 'D', 'F'))
    expect(match?.symbol).toBe('G7b9')
  })

  it('identifies G7b5', () => {
    const [match] = identifyChord(pcs('G', 'B', 'Db', 'F'))
    expect(match?.symbol).toBe('G7b5')
  })

  it('identifies a full Dm11 chord', () => {
    const [match] = identifyChord(pcs('D', 'E', 'F', 'G', 'A', 'C'))
    expect(match?.symbol).toBe('Dm11')
  })
})

describe('identifyChord — partial (shell voicing) matches', () => {
  it('identifies the G13 shell voicing {G, B, F, E}', () => {
    // This is the user\'s screenshot example — a jazz shell voicing of G13
    // that omits the 5th, 9th, and 11th. The defining notes (root, 3rd,
    // b7, 13) are present.
    const matches = identifyChord(pcs('G', 'B', 'F', 'E'))
    const primary = matches[0]
    expect(primary?.symbol).toBe('G13')
    expect(primary?.confidence).toBe('partial')
    expect(primary?.missingIntervals).toContain(2) // missing the 9th
    expect(primary?.missingIntervals).toContain(7) // missing the 5th
  })

  it('marks partial matches with confidence "partial"', () => {
    const [match] = identifyChord(pcs('G', 'B', 'F', 'E'))
    expect(match?.confidence).toBe('partial')
  })

  it('exact matches are preferred over partials when both exist', () => {
    // {C, E, G} exactly matches C major — no partial matching should kick in
    const [match] = identifyChord(pcs('C', 'E', 'G'))
    expect(match?.confidence).toBe('exact')
  })

  it('does not produce partial matches for input with fewer than 3 notes', () => {
    // Two-note input with no exact match returns empty (we don\'t partial-match 2 notes)
    expect(identifyChord(pcs('C', 'E'))).toEqual([])
  })

  it('does not produce partial matches that change the chord quality', () => {
    // {C, Eb, G} is exactly C minor; it should never partial-match C major
    // (which requires E natural — a different quality interval).
    const [match] = identifyChord(pcs('C', 'Eb', 'G'))
    expect(match?.symbol).toBe('Cm')
    expect(match?.confidence).toBe('exact')
  })
})

describe('detectRichness', () => {
  it('classifies triads and triad-level chords', () => {
    for (const q of ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4', '5', 'maj6', 'min6', 'sixNine', 'add9'] as const) {
      expect(detectRichness(q), q).toBe('triad')
    }
  })

  it('classifies 7th chords', () => {
    for (const q of ['maj7', '7', 'min7', 'dim7', 'min7b5', 'minMaj7', '7b5', '7sharp5', '7b9', '7sharp9'] as const) {
      expect(detectRichness(q), q).toBe('7th')
    }
  })

  it('classifies 9th chords', () => {
    for (const q of ['maj9', '9', 'min9'] as const) {
      expect(detectRichness(q), q).toBe('9th')
    }
  })

  it('classifies 11th chords', () => {
    for (const q of ['11', 'min11'] as const) {
      expect(detectRichness(q), q).toBe('11th')
    }
  })

  it('classifies 13th chords', () => {
    for (const q of ['13', 'maj13', 'min13'] as const) {
      expect(detectRichness(q), q).toBe('13th')
    }
  })
})

describe('identifyChord — robustness', () => {
  it('is order-insensitive', () => {
    const a = identifyChord(pcs('C', 'E', 'G'))
    const b = identifyChord(pcs('G', 'C', 'E'))
    expect(a[0]?.symbol).toBe(b[0]?.symbol)
  })

  it('ignores duplicates', () => {
    const [match] = identifyChord(pcs('C', 'E', 'G', 'C', 'E'))
    expect(match?.symbol).toBe('C')
  })

  it('returns empty for an empty set', () => {
    expect(identifyChord([])).toEqual([])
  })

  it('returns empty for a single note', () => {
    expect(identifyChord(pcs('C'))).toEqual([])
  })

  it('returns empty for a non-matching interval', () => {
    // C + D is a major second, not a power chord or any formula
    expect(identifyChord(pcs('C', 'D'))).toEqual([])
  })
})
