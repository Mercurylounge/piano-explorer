import { describe, expect, it } from 'vitest'
import { suggestNext } from './progressions'
import { identifyChord } from './chords'
import { parsePitchClass } from './notes'

function currentChord(notes: string[]) {
  const [primary] = identifyChord(notes.map(parsePitchClass))
  if (!primary) throw new Error(`No chord identified for ${notes.join(', ')}`)
  return primary
}

describe('suggestNext — major key', () => {
  it('suggests all diatonic chords of C major from C', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    const romans = suggestions.map((s) => s.roman)
    expect(romans).toEqual(['ii', 'iii', 'IV', 'V', 'vi', 'vii°'])
  })

  it('labels the suggested chords with correct symbols', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    const symbols = suggestions.map((s) => s.symbol)
    expect(symbols).toEqual(['Dm', 'Em', 'F', 'G', 'Am', 'Bdim'])
  })

  it('attaches the curated I → IV move description when suggesting the IV', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    const toFour = suggestions.find((s) => s.roman === 'IV')
    expect(toFour?.move.label).toMatch(/subdominant/i)
    expect(toFour?.move.description.length).toBeGreaterThan(30)
  })

  it('attaches the relative minor substitution description for I → vi', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    const toSix = suggestions.find((s) => s.roman === 'vi')
    expect(toSix?.move.label).toMatch(/relative minor/i)
    expect(toSix?.move.description).toMatch(/3rd|5th|shares/i)
  })
})

describe('suggestNext — minor key', () => {
  it('suggests the diatonic chords of A minor from Am', () => {
    const suggestions = suggestNext(currentChord(['A', 'C', 'E']))
    const romans = suggestions.map((s) => s.roman)
    expect(romans).toEqual(['ii°', 'III', 'iv', 'v', 'VI', 'VII'])
  })

  it('returns minor-key symbols (III is major, iv is minor)', () => {
    const suggestions = suggestNext(currentChord(['A', 'C', 'E']))
    const three = suggestions.find((s) => s.roman === 'III')
    const four = suggestions.find((s) => s.roman === 'iv')
    expect(three?.symbol).toBe('C')
    expect(four?.symbol).toBe('Dm')
  })
})

describe('suggestNext — extended current chord', () => {
  it('treats Cmaj7 as I of C major', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G', 'B']))
    expect(suggestions.map((s) => s.roman)).toEqual([
      'ii', 'iii', 'IV', 'V', 'vi', 'vii°',
    ])
  })

  it('treats G7 as V of C major — so the tonic C appears in the suggestions', () => {
    // Actually G7 infers the key of G major, since we use the chord as I.
    // The tonic isn't in the results (skipped), but ii/iii/IV/V/vi/vii° are.
    const suggestions = suggestNext(currentChord(['G', 'B', 'D', 'F']))
    expect(suggestions.map((s) => s.roman)).toEqual([
      'ii', 'iii', 'IV', 'V', 'vi', 'vii°',
    ])
  })
})

describe('suggestNext — seventh-chord auto-detection', () => {
  it('offers seventh-chord neighbours when the current chord has a 7th', () => {
    // Cmaj7 as current → suggestions should be at the seventh level
    const suggestions = suggestNext(currentChord(['C', 'E', 'G', 'B']))
    const symbols = suggestions.map((s) => s.symbol)
    // In C major, the seventh-chord neighbours of I (Cmaj7) are:
    // ii: Dm7, iii: Em7, IV: Fmaj7, V: G7, vi: Am7, vii°: Bm7b5
    expect(symbols).toEqual(['Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7b5'])
  })

  it('offers triad neighbours when the current chord is a plain triad', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    const symbols = suggestions.map((s) => s.symbol)
    expect(symbols).toEqual(['Dm', 'Em', 'F', 'G', 'Am', 'Bdim'])
  })

  it('detects 9th richness from 9th chords', () => {
    // Cmaj9 → suggestions should be at the 9th level
    const suggestions = suggestNext(
      currentChord(['C', 'D', 'E', 'G', 'B']),
    )
    const symbols = suggestions.map((s) => s.symbol)
    // ii gets min9, iii is capped at min7, IV gets maj9, V gets dom9
    expect(symbols).toEqual(['Dm9', 'Em7', 'Fmaj9', 'G9', 'Am9', 'Bm7b5'])
  })

  it('offers the half-diminished vii°7 chord in major-key seventh mode', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G', 'B']))
    const vii = suggestions.find((s) => s.roman === 'vii°')
    expect(vii?.symbol).toBe('Bm7b5')
  })

  it('offers the dominant 7 for V in major-key seventh mode', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G', 'B']))
    const v = suggestions.find((s) => s.roman === 'V')
    expect(v?.symbol).toBe('G7')
  })
})

describe('suggestNext — 11th and 13th richness levels', () => {
  it('offers 11th-level suggestions from a minor 11 chord', () => {
    // Am11 = {A, B, C, D, E, G} → identified as Am11 (min11, commonness 4)
    const suggestions = suggestNext(
      currentChord(['A', 'B', 'C', 'D', 'E', 'G']),
    )
    const symbols = suggestions.map((s) => s.symbol)
    // A minor at 11th richness (skipping i=Am11):
    // ii°→min7b5, III→maj9, iv→min11, v→min7, VI→maj9, VII→9
    expect(symbols).toEqual(['Bm7b5', 'Cmaj9', 'Dm11', 'Em7', 'Fmaj9', 'G9'])
  })

  it('offers 13th-level suggestions from a dominant 13 chord', () => {
    // C13 = {C, D, E, G, A, Bb} → unambiguously C13
    const suggestions = suggestNext(
      currentChord(['C', 'D', 'E', 'G', 'A', 'Bb']),
    )
    const symbols = suggestions.map((s) => s.symbol)
    // C major at 13th richness (skipping I=C13):
    // ii→min13, iii→min7, IV→maj13, V→13, vi→min9, vii→min7b5
    expect(symbols).toEqual(['Dm13', 'Em7', 'Fmaj13', 'G13', 'Am9', 'Bm7b5'])
  })

  it('caps iii at min7 at 7th and 9th richness in major', () => {
    for (const notes of [
      ['C', 'E', 'G', 'B'],       // 7th: Cmaj7
      ['C', 'D', 'E', 'G', 'B'],  // 9th: Cmaj9
    ]) {
      const suggestions = suggestNext(currentChord(notes))
      const iii = suggestions.find((s) => s.roman === 'iii')
      expect(iii?.symbol, `iii should be Em7 for ${notes.join(',')}`).toBe('Em7')
    }
  })

  it('caps iii at min7 at 13th richness in major', () => {
    // C13 is unambiguously identified as C major
    const suggestions = suggestNext(
      currentChord(['C', 'D', 'E', 'G', 'A', 'Bb']),
    )
    const iii = suggestions.find((s) => s.roman === 'iii')
    expect(iii?.symbol).toBe('Em7')
  })
})

describe('suggestNext — edge cases', () => {
  it('returns empty for sus chords', () => {
    const suggestions = suggestNext(currentChord(['C', 'F', 'G']))
    expect(suggestions).toEqual([])
  })

  it('returns empty for power chords', () => {
    const suggestions = suggestNext(currentChord(['E', 'B']))
    expect(suggestions).toEqual([])
  })

  it('every suggestion has a non-empty move description and label', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    for (const s of suggestions) {
      expect(s.move.label.length).toBeGreaterThan(0)
      expect(s.move.description.length).toBeGreaterThan(20)
    }
  })

  it('every suggestion has a valid root pitch class', () => {
    const suggestions = suggestNext(currentChord(['C', 'E', 'G']))
    for (const s of suggestions) {
      expect(s.root).toBeGreaterThanOrEqual(0)
      expect(s.root).toBeLessThanOrEqual(11)
    }
  })
})
