import { describe, expect, it } from 'vitest'
import { describeChord, describeMove } from './feel'

describe('describeMove — major key curated entries', () => {
  it('returns authentic-cadence theory for V → I', () => {
    const move = describeMove('V', 'I', 'major')
    expect(move.label).toBe('Authentic cadence')
    expect(move.description).toMatch(/leading tone|half step/i)
  })

  it('returns deceptive-cadence theory for V → vi', () => {
    const move = describeMove('V', 'vi', 'major')
    expect(move.label).toBe('Deceptive cadence')
    expect(move.description).toMatch(/3rd and 5th|shared|rearranged/i)
  })

  it('returns ii-V theory for ii → V', () => {
    const move = describeMove('ii', 'V', 'major')
    expect(move.label).toBe('ii-V setup')
    expect(move.description).toMatch(/circle of fifths|root motion/i)
  })

  it('explains the I → IV mechanism with subdominant language', () => {
    const move = describeMove('I', 'IV', 'major')
    expect(move.label).toMatch(/subdominant/i)
    expect(move.description).toMatch(/leading tone|shares/i)
  })
})

describe('describeMove — minor key curated entries', () => {
  it('distinguishes minor-key V → i from major-key V → I', () => {
    const major = describeMove('V', 'I', 'major')
    const minor = describeMove('V', 'i', 'minor')
    expect(minor.label).not.toBe(major.label)
    expect(minor.description).toMatch(/borrowed|harmonic minor|raised 7th/i)
  })

  it('describes the leading tone mechanism in minor authentic cadence', () => {
    const move = describeMove('V', 'i', 'minor')
    expect(move.description).toMatch(/leading tone|half step/i)
  })

  it('has a modal resolution entry for VII → i', () => {
    const move = describeMove('VII', 'i', 'minor')
    expect(move.description).toMatch(/whole step|modal|no leading tone/i)
  })
})

describe('describeMove — fallback', () => {
  it('falls back with tritone theory when the target is diminished', () => {
    const move = describeMove('iii', 'vii°', 'major')
    expect(move.description).toMatch(/tritone|dissonant/i)
  })

  it('fallback distinguishes major and minor target qualities', () => {
    const toMajor = describeMove('vii°', 'IV', 'major')
    const toMinor = describeMove('vii°', 'ii', 'major')
    expect(toMajor.description).toMatch(/major 3rd|stable|open/i)
    expect(toMinor.description).toMatch(/minor 3rd|compressed|inward/i)
  })
})

describe('describeChord', () => {
  it('describes major triads with interval theory', () => {
    const chord = describeChord('maj')
    expect(chord.label).toBe('Major triad')
    expect(chord.description).toMatch(/major 3rd|4 semitones|perfect 5th/i)
  })

  it('describes minor triads by their minor 3rd', () => {
    const chord = describeChord('min')
    expect(chord.label).toBe('Minor triad')
    expect(chord.description).toMatch(/minor 3rd|3 semitones|one semitone/i)
  })

  it('describes dominant 7 via its tritone', () => {
    const chord = describeChord('7')
    expect(chord.description).toMatch(/tritone/i)
  })

  it('describes diminished triads via the diminished 5th tritone', () => {
    const chord = describeChord('dim')
    expect(chord.description).toMatch(/tritone|diminished 5th/i)
  })

  it('reduces extended jazz chords to their base description', () => {
    // 13 and 11 should reduce to the dominant 7 description
    const dom13 = describeChord('13')
    const dom7 = describeChord('7')
    expect(dom13.label).toBe(dom7.label)
  })
})
