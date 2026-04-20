import { describe, expect, it } from 'vitest'
import {
  analyzeProgression,
  describeProgression,
  inferKeyFromProgression,
  matchProgressionPatterns,
  sequenceRomans,
} from './progressionAnalysis'
import { parsePitchClass } from './notes'
import type { RememberedChord } from '../state/AppState'
import type { ChordQuality } from './chords'

function chord(root: string, quality: ChordQuality, symbol: string): RememberedChord {
  return { root: parsePitchClass(root), quality, symbol, name: `${symbol} chord`, voicedNotes: [] }
}

describe('inferKeyFromProgression', () => {
  it('picks C major for a I-IV-V-I sequence in C', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
    ]
    const key = inferKeyFromProgression(sequence)
    expect(key).toEqual({ tonic: parsePitchClass('C'), mode: 'major' })
  })

  it('picks G major for a I-IV-V-I sequence in G', () => {
    const sequence = [
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
      chord('D', 'maj', 'D'),
      chord('G', 'maj', 'G'),
    ]
    const key = inferKeyFromProgression(sequence)
    expect(key).toEqual({ tonic: parsePitchClass('G'), mode: 'major' })
  })

  it('picks A minor for an i-iv-V-i sequence in A minor', () => {
    const sequence = [
      chord('A', 'min', 'Am'),
      chord('D', 'min', 'Dm'),
      chord('E', 'maj', 'E'),
      chord('A', 'min', 'Am'),
    ]
    const key = inferKeyFromProgression(sequence)
    expect(key?.mode).toBe('minor')
    expect(key?.tonic).toBe(parsePitchClass('A'))
  })

  it('recognises a pop-punk progression as major with the first-chord tonic', () => {
    // C F Am F — all diatonic to C major; C as the first chord should anchor the key
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
    ]
    const key = inferKeyFromProgression(sequence)
    expect(key).toEqual({ tonic: parsePitchClass('C'), mode: 'major' })
  })

  it('returns null for an empty sequence', () => {
    expect(inferKeyFromProgression([])).toBeNull()
  })
})

describe('sequenceRomans', () => {
  it('labels a C major I-IV-V-I', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    expect(sequenceRomans(sequence, key)).toEqual(['I', 'IV', 'V', 'I'])
  })

  it('labels a C major I-V-vi-IV', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    expect(sequenceRomans(sequence, key)).toEqual(['I', 'V', 'vi', 'IV'])
  })

  it('labels non-diatonic chords with borrowed Roman numerals', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('Bb', 'maj', 'Bb'), // borrowed ♭VII in C major
      chord('Eb', 'maj', 'Eb'), // borrowed ♭III in C major
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    expect(sequenceRomans(sequence, key)).toEqual(['I', '♭VII', '♭III'])
  })
})

describe('matchProgressionPatterns', () => {
  it('matches the pop-punk I-V-vi-IV pattern', () => {
    const patterns = matchProgressionPatterns(['I', 'V', 'vi', 'IV'], 'major')
    const names = patterns.map((p) => p.name)
    expect(names).toContain('I-V-vi-IV (pop-punk / "four chord")')
  })

  it('matches the doo-wop I-vi-IV-V pattern', () => {
    const patterns = matchProgressionPatterns(['I', 'vi', 'IV', 'V'], 'major')
    const names = patterns.map((p) => p.name)
    expect(names).toContain('I-vi-IV-V (doo-wop / 50s)')
  })

  it('matches ii-V-I as a sub-sequence within a longer progression', () => {
    const patterns = matchProgressionPatterns(
      ['I', 'ii', 'V', 'I'],
      'major',
    )
    const names = patterns.map((p) => p.name)
    expect(names).toContain('ii-V-I (jazz turnaround)')
    // The final V → I within that is also an authentic cadence
    expect(names).toContain('Authentic cadence')
  })

  it('matches the Andalusian cadence i-VII-VI-V in minor', () => {
    const patterns = matchProgressionPatterns(
      ['i', 'VII', 'VI', 'V'],
      'minor',
    )
    const names = patterns.map((p) => p.name)
    expect(names).toContain('Andalusian cadence')
  })

  it('puts the most recent cadence first in the results', () => {
    // I-V-vi-IV-V-I — two patterns, the V-I at the end should appear first
    const patterns = matchProgressionPatterns(
      ['I', 'V', 'vi', 'IV', 'V', 'I'],
      'major',
    )
    // Authentic cadence (V-I) ends at index 5 (most recent)
    expect(patterns[0]?.name).toBe('Authentic cadence')
  })

  it('returns an empty array when no patterns match', () => {
    const patterns = matchProgressionPatterns(['?', '?'], 'major')
    expect(patterns).toEqual([])
  })
})

describe('analyzeProgression — end to end', () => {
  it('returns key, romans, and patterns for a full pop-punk sequence', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
    ]
    const analysis = analyzeProgression(sequence)
    expect(analysis.key?.mode).toBe('major')
    expect(analysis.key?.tonic).toBe(parsePitchClass('C'))
    expect(analysis.romans).toEqual(['I', 'V', 'vi', 'IV'])
    expect(analysis.patterns.map((p) => p.name)).toContain(
      'I-V-vi-IV (pop-punk / "four chord")',
    )
  })

  it('finds a deceptive cadence within a longer sequence', () => {
    // C F C G Am — the final G → Am is V → vi, a deceptive cadence
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
      chord('A', 'min', 'Am'),
    ]
    const analysis = analyzeProgression(sequence)
    expect(analysis.romans).toEqual(['I', 'IV', 'I', 'V', 'vi'])
    expect(analysis.patterns.map((p) => p.name)).toContain('Deceptive cadence')
  })

  it('analyses single-chord sequences with the inferred key', () => {
    const analysis = analyzeProgression([chord('C', 'maj', 'C')])
    expect(analysis.key).toEqual({ tonic: parsePitchClass('C'), mode: 'major' })
    expect(analysis.romans).toEqual(['I'])
    expect(analysis.patterns).toEqual([]) // no patterns match a single chord
  })

  it('returns empty analysis for empty sequences', () => {
    const analysis = analyzeProgression([])
    expect(analysis.key).toBeNull()
    expect(analysis.romans).toEqual([])
    expect(analysis.patterns).toEqual([])
    expect(analysis.critique).toBeNull()
  })

  it('includes critique for sequences of 3+ chords', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
    ]
    const analysis = analyzeProgression(sequence)
    expect(analysis.critique).not.toBeNull()
    expect(analysis.critique!.summary).toContain('4-chord')
    expect(analysis.critique!.observations.length).toBeGreaterThan(0)
  })

  it('returns null critique for sequences under 3 chords', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
    ]
    const analysis = analyzeProgression(sequence)
    expect(analysis.critique).toBeNull()
  })
})

describe('describeProgression', () => {
  it('notes authentic cadence when ending V → I', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'IV', 'V', 'I']
    const critique = describeProgression(sequence, key, romans)
    const joined = critique.observations.join(' ')
    expect(joined).toMatch(/authentic cadence/i)
  })

  it('notes functional completeness when all functions present', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('D', 'min', 'Dm'),
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'ii', 'V', 'I']
    const critique = describeProgression(sequence, key, romans)
    const joined = critique.observations.join(' ')
    expect(joined).toMatch(/tonic.*subdominant.*dominant/i)
  })

  it('notes absence of dominant when no V or vii appears', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('A', 'min', 'Am'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'IV', 'vi']
    const critique = describeProgression(sequence, key, romans)
    const joined = critique.observations.join(' ')
    expect(joined).toMatch(/no dominant/i)
  })

  it('notes diatonic purity when all chords are in key', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'vi', 'IV']
    const critique = describeProgression(sequence, key, romans)
    const joined = critique.observations.join(' ')
    expect(joined).toMatch(/diatonic/i)
  })

  it('notes borrowed chords when present', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('Bb', 'maj', 'Bb'),
      chord('F', 'maj', 'F'),
      chord('C', 'maj', 'C'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', '♭VII', 'IV', 'I']
    const critique = describeProgression(sequence, key, romans)
    const joined = critique.observations.join(' ')
    expect(joined).toMatch(/borrowed/i)
  })

  it('includes an emotional summary', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'V', 'vi', 'IV']
    const critique = describeProgression(sequence, key, romans)
    expect(critique.emotionalSummary.length).toBeGreaterThan(50)
    // Should mention the minor chord's role
    expect(critique.emotionalSummary).toMatch(/minor|shadow|weight/i)
  })

  it('emotional summary notes deceptive cadence for V → vi ending', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('G', 'maj', 'G'),
      chord('A', 'min', 'Am'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'IV', 'V', 'vi']
    const critique = describeProgression(sequence, key, romans)
    expect(critique.emotionalSummary).toMatch(/deceptive/i)
  })

  it('emotional summary notes authentic cadence for V → I ending', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('F', 'maj', 'F'),
      chord('G', 'maj', 'G'),
      chord('C', 'maj', 'C'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'IV', 'V', 'I']
    const critique = describeProgression(sequence, key, romans)
    expect(critique.emotionalSummary).toMatch(/leading tone|resolves|arrival/i)
  })

  it('emotional summary notes minor-key character', () => {
    const sequence = [
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
      chord('C', 'maj', 'C'),
      chord('G', 'maj', 'G'),
    ]
    const key = { tonic: parsePitchClass('A'), mode: 'minor' as const }
    const romans = ['i', 'VI', 'III', 'VII']
    const critique = describeProgression(sequence, key, romans)
    // Minor key with mostly major chords — should note the contrast
    expect(critique.emotionalSummary).toMatch(/minor|stormy|bright/i)
  })

  it('notes unresolved ending when not ending on tonic', () => {
    const sequence = [
      chord('C', 'maj', 'C'),
      chord('A', 'min', 'Am'),
      chord('F', 'maj', 'F'),
    ]
    const key = { tonic: parsePitchClass('C'), mode: 'major' as const }
    const romans = ['I', 'vi', 'IV']
    const critique = describeProgression(sequence, key, romans)
    const joined = critique.observations.join(' ')
    expect(joined).toMatch(/doesn't end on the tonic/i)
  })
})
