import { describe, it, expect } from 'vitest'
import { generatePianoKeys, isBlackKey, whiteKeyCount } from './piano'
import type { PitchClass } from './notes'

describe('isBlackKey', () => {
  it('identifies black keys correctly', () => {
    // C# D# F# G# A#
    expect(isBlackKey(1)).toBe(true)
    expect(isBlackKey(3)).toBe(true)
    expect(isBlackKey(6)).toBe(true)
    expect(isBlackKey(8)).toBe(true)
    expect(isBlackKey(10)).toBe(true)
  })

  it('identifies white keys correctly', () => {
    // C D E F G A B
    expect(isBlackKey(0)).toBe(false)
    expect(isBlackKey(2)).toBe(false)
    expect(isBlackKey(4)).toBe(false)
    expect(isBlackKey(5)).toBe(false)
    expect(isBlackKey(7)).toBe(false)
    expect(isBlackKey(9)).toBe(false)
    expect(isBlackKey(11)).toBe(false)
  })
})

describe('generatePianoKeys', () => {
  it('generates 36 keys for 3 octaves', () => {
    const keys = generatePianoKeys(3, 3)
    expect(keys).toHaveLength(36)
  })

  it('starts with C3 and ends with B5', () => {
    const keys = generatePianoKeys(3, 3)
    const first = keys[0]!
    const last = keys[keys.length - 1]!
    expect(first.note).toEqual({ pitchClass: 0, octave: 3 })
    expect(last.note).toEqual({ pitchClass: 11, octave: 5 })
  })

  it('first key is white (C)', () => {
    const keys = generatePianoKeys(3, 3)
    expect(keys[0]!.isBlack).toBe(false)
  })

  it('second key is black (C#)', () => {
    const keys = generatePianoKeys(3, 3)
    expect(keys[1]!.isBlack).toBe(true)
  })

  it('has 21 white keys in 3 octaves', () => {
    const keys = generatePianoKeys(3, 3)
    const whites = keys.filter((k) => !k.isBlack)
    expect(whites).toHaveLength(21)
  })

  it('has 15 black keys in 3 octaves', () => {
    const keys = generatePianoKeys(3, 3)
    const blacks = keys.filter((k) => k.isBlack)
    expect(blacks).toHaveLength(15)
  })

  it('assigns sequential indices', () => {
    const keys = generatePianoKeys(3, 3)
    keys.forEach((k, i) => {
      expect(k.index).toBe(i)
    })
  })

  it('assigns correct whiteKeyIndex for black keys', () => {
    const keys = generatePianoKeys(3, 1)
    // C# (index 1) should reference C (whiteKeyIndex 0)
    const cSharp = keys[1]!
    expect(cSharp.isBlack).toBe(true)
    expect(cSharp.whiteKeyIndex).toBe(0)

    // D# (index 3) should reference D (whiteKeyIndex 1)
    const dSharp = keys[3]!
    expect(dSharp.isBlack).toBe(true)
    expect(dSharp.whiteKeyIndex).toBe(1)
  })
})

describe('whiteKeyCount', () => {
  it('returns 21 for 3 octaves', () => {
    expect(whiteKeyCount(3)).toBe(21)
  })

  it('returns 7 for 1 octave', () => {
    expect(whiteKeyCount(1)).toBe(7)
  })
})

describe('pitch class coverage', () => {
  it('each octave covers all 12 pitch classes', () => {
    const keys = generatePianoKeys(3, 1)
    const pitchClasses = keys.map((k) => k.note.pitchClass)
    const unique = new Set(pitchClasses)
    expect(unique.size).toBe(12)
    for (let i = 0; i < 12; i++) {
      expect(unique.has(i as PitchClass)).toBe(true)
    }
  })
})
