import { describe, it, expect } from 'vitest'
import { getInversions, inversionCount } from './inversions'
import type { PitchClass } from './notes'

describe('inversionCount', () => {
  it('returns 3 for triads', () => {
    expect(inversionCount('maj')).toBe(3)
    expect(inversionCount('min')).toBe(3)
    expect(inversionCount('dim')).toBe(3)
  })

  it('returns 4 for 7th chords', () => {
    expect(inversionCount('maj7')).toBe(4)
    expect(inversionCount('7')).toBe(4)
    expect(inversionCount('min7')).toBe(4)
  })

  it('returns 2 for power chords', () => {
    expect(inversionCount('5')).toBe(2)
  })
})

describe('getInversions', () => {
  it('returns 3 inversions for C major', () => {
    const inversions = getInversions(0 as PitchClass, 'maj', 4)
    expect(inversions).toHaveLength(3)
    expect(inversions[0]!.name).toBe('root')
    expect(inversions[1]!.name).toBe('1st')
    expect(inversions[2]!.name).toBe('2nd')
  })

  it('root position of C major is C-E-G', () => {
    const inversions = getInversions(0 as PitchClass, 'maj', 4)
    const root = inversions[0]!
    expect(root.notes.map((n) => n.pitchClass)).toEqual([0, 4, 7])
    expect(root.notes.map((n) => n.octave)).toEqual([4, 4, 4])
  })

  it('1st inversion of C major is E-G-C', () => {
    const inversions = getInversions(0 as PitchClass, 'maj', 4)
    const first = inversions[1]!
    expect(first.notes.map((n) => n.pitchClass)).toEqual([4, 7, 0])
    // E4-G4-C5 (C wraps to next octave)
    expect(first.notes[0]!.octave).toBe(4)
    expect(first.notes[1]!.octave).toBe(4)
    expect(first.notes[2]!.octave).toBe(5)
  })

  it('2nd inversion of C major is G-C-E', () => {
    const inversions = getInversions(0 as PitchClass, 'maj', 4)
    const second = inversions[2]!
    expect(second.notes.map((n) => n.pitchClass)).toEqual([7, 0, 4])
    // G4-C5-E5
    expect(second.notes[0]!.octave).toBe(4)
    expect(second.notes[1]!.octave).toBe(5)
    expect(second.notes[2]!.octave).toBe(5)
  })

  it('returns 4 inversions for Cmaj7', () => {
    const inversions = getInversions(0 as PitchClass, 'maj7', 4)
    expect(inversions).toHaveLength(4)
    expect(inversions[3]!.name).toBe('3rd')
  })

  it('3rd inversion of Cmaj7 starts on B', () => {
    const inversions = getInversions(0 as PitchClass, 'maj7', 4)
    const third = inversions[3]!
    // B is the 7th, so 3rd inversion bass note is B
    expect(third.notes[0]!.pitchClass).toBe(11)
  })

  it('notes always ascend in each inversion', () => {
    const inversions = getInversions(9 as PitchClass, 'min7', 4) // Am7
    for (const inv of inversions) {
      for (let i = 1; i < inv.notes.length; i++) {
        const prev = inv.notes[i - 1]!
        const curr = inv.notes[i]!
        const prevMidi = prev.octave * 12 + prev.pitchClass
        const currMidi = curr.octave * 12 + curr.pitchClass
        expect(currMidi).toBeGreaterThan(prevMidi)
      }
    }
  })

  it('rootIndex correctly identifies the root in each inversion', () => {
    const inversions = getInversions(0 as PitchClass, 'maj', 4) // C major
    // Root position: root is at index 0
    expect(inversions[0]!.rootIndex).toBe(0)
    expect(inversions[0]!.notes[inversions[0]!.rootIndex]!.pitchClass).toBe(0)
    // 1st inversion: root is at index 2 (last)
    expect(inversions[1]!.notes[inversions[1]!.rootIndex]!.pitchClass).toBe(0)
    // 2nd inversion: root is at index 1 (middle)
    expect(inversions[2]!.notes[inversions[2]!.rootIndex]!.pitchClass).toBe(0)
  })
})
