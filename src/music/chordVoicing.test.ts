import { describe, it, expect } from 'vitest'
import { buildChordNotes, chordPitchClasses } from './chordVoicing'
import type { PitchClass } from './notes'

describe('buildChordNotes', () => {
  it('builds C major in octave 4', () => {
    const notes = buildChordNotes(0 as PitchClass, 'maj', 4)
    expect(notes).toEqual([
      { pitchClass: 0, octave: 4 },  // C
      { pitchClass: 4, octave: 4 },  // E
      { pitchClass: 7, octave: 4 },  // G
    ])
  })

  it('builds A minor in octave 4', () => {
    const notes = buildChordNotes(9 as PitchClass, 'min', 4)
    expect(notes).toEqual([
      { pitchClass: 9, octave: 4 },  // A
      { pitchClass: 0, octave: 5 },  // C (wraps to next octave)
      { pitchClass: 4, octave: 5 },  // E
    ])
  })

  it('builds Cmaj7 with four notes', () => {
    const notes = buildChordNotes(0 as PitchClass, 'maj7', 4)
    expect(notes).toHaveLength(4)
    expect(notes[0]).toEqual({ pitchClass: 0, octave: 4 })  // C
    expect(notes[1]).toEqual({ pitchClass: 4, octave: 4 })  // E
    expect(notes[2]).toEqual({ pitchClass: 7, octave: 4 })  // G
    expect(notes[3]).toEqual({ pitchClass: 11, octave: 4 }) // B
  })

  it('handles octave wrapping for high roots', () => {
    // B major: B(11), D#(3), F#(6) — D# and F# wrap
    const notes = buildChordNotes(11 as PitchClass, 'maj', 4)
    expect(notes[0]).toEqual({ pitchClass: 11, octave: 4 }) // B
    expect(notes[1]).toEqual({ pitchClass: 3, octave: 5 })  // D#
    expect(notes[2]).toEqual({ pitchClass: 6, octave: 5 })  // F#
  })
})

describe('chordPitchClasses', () => {
  it('returns pitch classes for C major', () => {
    const pcs = chordPitchClasses(0 as PitchClass, 'maj')
    expect(pcs).toEqual(new Set([0, 4, 7]))
  })

  it('returns pitch classes for A minor', () => {
    const pcs = chordPitchClasses(9 as PitchClass, 'min')
    expect(pcs).toEqual(new Set([9, 0, 4]))
  })

  it('returns empty set for unknown quality', () => {
    const pcs = chordPitchClasses(0 as PitchClass, 'notAQuality' as any)
    expect(pcs.size).toBe(0)
  })
})
