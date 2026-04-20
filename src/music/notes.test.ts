import { describe, expect, it } from 'vitest'
import {
  formatNote,
  formatPitchClass,
  intervalBetween,
  parseNote,
  parsePitchClass,
  semitonesBetween,
  transpose,
} from './notes'

describe('parsePitchClass', () => {
  it('parses natural notes', () => {
    expect(parsePitchClass('C')).toBe(0)
    expect(parsePitchClass('E')).toBe(4)
    expect(parsePitchClass('B')).toBe(11)
  })

  it('parses sharp notes', () => {
    expect(parsePitchClass('C#')).toBe(1)
    expect(parsePitchClass('F#')).toBe(6)
    expect(parsePitchClass('A#')).toBe(10)
  })

  it('parses flat notes as their enharmonic sharp equivalent', () => {
    expect(parsePitchClass('Db')).toBe(1)
    expect(parsePitchClass('Eb')).toBe(3)
    expect(parsePitchClass('Bb')).toBe(10)
  })

  it('throws on unknown names', () => {
    expect(() => parsePitchClass('H')).toThrow(/unknown pitch class/i)
    expect(() => parsePitchClass('')).toThrow()
  })
})

describe('parseNote', () => {
  it('parses natural and accidental notes with octaves', () => {
    expect(parseNote('C4')).toEqual({ pitchClass: 0, octave: 4 })
    expect(parseNote('F#3')).toEqual({ pitchClass: 6, octave: 3 })
    expect(parseNote('Bb2')).toEqual({ pitchClass: 10, octave: 2 })
  })

  it('parses negative octaves', () => {
    expect(parseNote('C-1')).toEqual({ pitchClass: 0, octave: -1 })
  })

  it('throws on invalid input', () => {
    expect(() => parseNote('H4')).toThrow()
    expect(() => parseNote('C')).toThrow()
    expect(() => parseNote('')).toThrow()
  })
})

describe('formatPitchClass / formatNote', () => {
  it('formats pitch classes with sharps', () => {
    expect(formatPitchClass(0)).toBe('C')
    expect(formatPitchClass(6)).toBe('F#')
    expect(formatPitchClass(11)).toBe('B')
  })

  it('formats notes as name + octave', () => {
    expect(formatNote({ pitchClass: 0, octave: 4 })).toBe('C4')
    expect(formatNote({ pitchClass: 6, octave: 3 })).toBe('F#3')
  })

  it('roundtrips through parse', () => {
    for (const name of ['C4', 'F#3', 'Bb2', 'G5', 'E2']) {
      expect(formatNote(parseNote(name))).toBe(
        name === 'Bb2' ? 'A#2' : name, // flats normalize to sharps
      )
    }
  })
})

describe('semitonesBetween', () => {
  it('measures intervals within an octave', () => {
    expect(semitonesBetween(parseNote('C4'), parseNote('E4'))).toBe(4)
    expect(semitonesBetween(parseNote('C4'), parseNote('G4'))).toBe(7)
  })

  it('is octave-aware', () => {
    expect(semitonesBetween(parseNote('E4'), parseNote('E5'))).toBe(12)
    expect(semitonesBetween(parseNote('C4'), parseNote('C3'))).toBe(-12)
  })

  it('handles cross-octave intervals', () => {
    expect(semitonesBetween(parseNote('C4'), parseNote('E5'))).toBe(16)
    expect(semitonesBetween(parseNote('A3'), parseNote('C4'))).toBe(3)
  })
})

describe('intervalBetween', () => {
  it('returns 0–11 regardless of order', () => {
    expect(intervalBetween(0, 4)).toBe(4) // C → E, major third
    expect(intervalBetween(4, 0)).toBe(8) // E → C going up, minor sixth
    expect(intervalBetween(0, 0)).toBe(0)
    expect(intervalBetween(0, 11)).toBe(11) // C → B, major seventh
  })

  it('wraps correctly across B → C', () => {
    expect(intervalBetween(11, 0)).toBe(1) // B → C, semitone up
    expect(intervalBetween(10, 2)).toBe(4) // A# → D, major third
  })
})

describe('transpose', () => {
  it('shifts within an octave', () => {
    expect(transpose(parseNote('C4'), 4)).toEqual(parseNote('E4'))
    expect(transpose(parseNote('E4'), -4)).toEqual(parseNote('C4'))
  })

  it('rolls octaves forward', () => {
    expect(transpose(parseNote('A4'), 3)).toEqual(parseNote('C5'))
    expect(transpose(parseNote('C4'), 12)).toEqual(parseNote('C5'))
  })

  it('rolls octaves backward', () => {
    expect(transpose(parseNote('C4'), -1)).toEqual(parseNote('B3'))
    expect(transpose(parseNote('C4'), -12)).toEqual(parseNote('C3'))
  })

  it('handles large shifts', () => {
    expect(transpose(parseNote('C4'), 24)).toEqual(parseNote('C6'))
    expect(transpose(parseNote('C4'), -25)).toEqual(parseNote('B1'))
  })
})
