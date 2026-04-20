import { describe, expect, it } from 'vitest'
import {
  formatChordName,
  formatChordSymbol,
  formatPitchClassInKey,
} from './display'
import {
  diatonicChords,
  extendedChordQuality,
  inferKey,
  preferFlats,
  reduceToTriad,
  romanNumeral,
  romanNumeralExtended,
} from './keys'
import { parsePitchClass } from './notes'

describe('diatonicChords — major keys', () => {
  it('builds the seven diatonic chords of C major', () => {
    const chords = diatonicChords({ tonic: parsePitchClass('C'), mode: 'major' })
    const pairs = chords.map((c) => `${c.roman}:${c.root}:${c.quality}`)
    expect(pairs).toEqual([
      'I:0:maj',
      'ii:2:min',
      'iii:4:min',
      'IV:5:maj',
      'V:7:maj',
      'vi:9:min',
      'vii°:11:dim',
    ])
  })

  it('builds the seven diatonic chords of G major', () => {
    const chords = diatonicChords({ tonic: parsePitchClass('G'), mode: 'major' })
    expect(chords.map((c) => c.roman)).toEqual([
      'I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°',
    ])
    expect(chords[0]?.root).toBe(parsePitchClass('G'))
    expect(chords[4]?.root).toBe(parsePitchClass('D')) // V of G
    expect(chords[4]?.quality).toBe('maj')
  })
})

describe('diatonicChords — minor keys', () => {
  it('builds the seven diatonic chords of A natural minor', () => {
    const chords = diatonicChords({ tonic: parsePitchClass('A'), mode: 'minor' })
    const pairs = chords.map((c) => `${c.roman}:${c.quality}`)
    expect(pairs).toEqual([
      'i:min',
      'ii°:dim',
      'III:maj',
      'iv:min',
      'v:min',
      'VI:maj',
      'VII:maj',
    ])
    // A minor and C major share the same notes, so A minor's III = C major
    expect(chords[2]?.root).toBe(parsePitchClass('C'))
  })
})

describe('romanNumeral', () => {
  it('identifies triads in their key', () => {
    const C = { tonic: parsePitchClass('C'), mode: 'major' } as const
    expect(romanNumeral(C, parsePitchClass('C'), 'maj')).toBe('I')
    expect(romanNumeral(C, parsePitchClass('F'), 'maj')).toBe('IV')
    expect(romanNumeral(C, parsePitchClass('G'), 'maj')).toBe('V')
    expect(romanNumeral(C, parsePitchClass('A'), 'min')).toBe('vi')
  })

  it('reduces extended chords to their base triad for matching', () => {
    const C = { tonic: parsePitchClass('C'), mode: 'major' } as const
    expect(romanNumeral(C, parsePitchClass('C'), 'maj7')).toBe('I')
    expect(romanNumeral(C, parsePitchClass('G'), '7')).toBe('V')
    expect(romanNumeral(C, parsePitchClass('A'), 'min7')).toBe('vi')
  })

  it('returns null for non-diatonic chords', () => {
    const C = { tonic: parsePitchClass('C'), mode: 'major' } as const
    // Bb is not in C major
    expect(romanNumeral(C, parsePitchClass('Bb'), 'maj')).toBeNull()
    // E major is not in C major (E minor is iii)
    expect(romanNumeral(C, parsePitchClass('E'), 'maj')).toBeNull()
  })

  it('returns null for sus and power chords (no triad match)', () => {
    const C = { tonic: parsePitchClass('C'), mode: 'major' } as const
    expect(romanNumeral(C, parsePitchClass('C'), 'sus4')).toBeNull()
    expect(romanNumeral(C, parsePitchClass('C'), '5')).toBeNull()
  })
})

describe('reduceToTriad', () => {
  it('reduces extended major forms to maj', () => {
    expect(reduceToTriad('maj')).toBe('maj')
    expect(reduceToTriad('maj7')).toBe('maj')
    expect(reduceToTriad('maj6')).toBe('maj')
    expect(reduceToTriad('add9')).toBe('maj')
  })

  it('reduces extended minor forms to min', () => {
    expect(reduceToTriad('min')).toBe('min')
    expect(reduceToTriad('min7')).toBe('min')
    expect(reduceToTriad('minMaj7')).toBe('min')
  })

  it('reduces dominant 7 to maj', () => {
    expect(reduceToTriad('7')).toBe('maj')
  })

  it('reduces diminished forms to dim', () => {
    expect(reduceToTriad('dim')).toBe('dim')
    expect(reduceToTriad('dim7')).toBe('dim')
    expect(reduceToTriad('min7b5')).toBe('dim')
  })

  it('returns null for sus/power chords', () => {
    expect(reduceToTriad('sus2')).toBeNull()
    expect(reduceToTriad('sus4')).toBeNull()
    expect(reduceToTriad('5')).toBeNull()
  })
})

describe('romanNumeralExtended — borrowed chords', () => {
  const C = { tonic: parsePitchClass('C'), mode: 'major' } as const

  it('matches diatonic chords exactly like romanNumeral', () => {
    expect(romanNumeralExtended(C, parsePitchClass('C'), 'maj')).toBe('I')
    expect(romanNumeralExtended(C, parsePitchClass('G'), 'maj')).toBe('V')
    expect(romanNumeralExtended(C, parsePitchClass('A'), 'min')).toBe('vi')
  })

  it('labels ♭VII in major (Bb in C major)', () => {
    expect(romanNumeralExtended(C, parsePitchClass('Bb'), 'maj')).toBe('♭VII')
  })

  it('labels ♭III in major (Eb in C major)', () => {
    expect(romanNumeralExtended(C, parsePitchClass('Eb'), 'maj')).toBe('♭III')
  })

  it('labels ♭VI in major (Ab in C major)', () => {
    expect(romanNumeralExtended(C, parsePitchClass('Ab'), 'maj')).toBe('♭VI')
  })

  it('labels II (secondary dominant) for D major in C major', () => {
    expect(romanNumeralExtended(C, parsePitchClass('D'), 'maj')).toBe('II')
  })

  it('does not give diatonic minor-key chords spurious accidentals', () => {
    const Am = { tonic: parsePitchClass('A'), mode: 'minor' } as const
    // C major is the natural III in A minor
    expect(romanNumeralExtended(Am, parsePitchClass('C'), 'maj')).toBe('III')
    // F major is the natural VI in A minor
    expect(romanNumeralExtended(Am, parsePitchClass('F'), 'maj')).toBe('VI')
    // G major is the natural VII in A minor
    expect(romanNumeralExtended(Am, parsePitchClass('G'), 'maj')).toBe('VII')
  })

  it('labels borrowed V (major) in a minor key', () => {
    const Am = { tonic: parsePitchClass('A'), mode: 'minor' } as const
    // E major is the borrowed major V from harmonic minor
    expect(romanNumeralExtended(Am, parsePitchClass('E'), 'maj')).toBe('V')
  })
})

describe('preferFlats', () => {
  it('prefers flats for F, Bb, Eb, Ab, Db major', () => {
    for (const tonic of ['F', 'Bb', 'Eb', 'Ab', 'Db']) {
      const key = { tonic: parsePitchClass(tonic), mode: 'major' as const }
      expect(preferFlats(key)).toBe(true)
    }
  })

  it('prefers sharps for C, G, D, A, E, B major', () => {
    for (const tonic of ['C', 'G', 'D', 'A', 'E', 'B']) {
      const key = { tonic: parsePitchClass(tonic), mode: 'major' as const }
      expect(preferFlats(key)).toBe(false)
    }
  })

  it('prefers flats for minor keys whose relative major uses flats', () => {
    expect(preferFlats({ tonic: parsePitchClass('D'), mode: 'minor' })).toBe(true)
    expect(preferFlats({ tonic: parsePitchClass('G'), mode: 'minor' })).toBe(true)
    expect(preferFlats({ tonic: parsePitchClass('C'), mode: 'minor' })).toBe(true)
  })

  it('prefers sharps for A minor (no accidentals) and sharp minors', () => {
    expect(preferFlats({ tonic: parsePitchClass('A'), mode: 'minor' })).toBe(false)
    expect(preferFlats({ tonic: parsePitchClass('E'), mode: 'minor' })).toBe(false)
    expect(preferFlats({ tonic: parsePitchClass('B'), mode: 'minor' })).toBe(false)
  })
})

describe('formatPitchClassInKey', () => {
  it('spells A# as Bb in F major', () => {
    const F = { tonic: parsePitchClass('F'), mode: 'major' } as const
    expect(formatPitchClassInKey(parsePitchClass('A#'), F)).toBe('Bb')
  })

  it('spells Bb as A# in B major', () => {
    const B = { tonic: parsePitchClass('B'), mode: 'major' } as const
    expect(formatPitchClassInKey(parsePitchClass('Bb'), B)).toBe('A#')
  })

  it('leaves natural pitch classes alone regardless of key', () => {
    const F = { tonic: parsePitchClass('F'), mode: 'major' } as const
    const G = { tonic: parsePitchClass('G'), mode: 'major' } as const
    expect(formatPitchClassInKey(parsePitchClass('C'), F)).toBe('C')
    expect(formatPitchClassInKey(parsePitchClass('C'), G)).toBe('C')
  })
})

describe('formatChordSymbol', () => {
  it('formats borrowed ♭VII in F major as Eb, not D#', () => {
    const F = { tonic: parsePitchClass('F'), mode: 'major' } as const
    expect(formatChordSymbol(parsePitchClass('Eb'), 'maj', F)).toBe('Eb')
  })

  it('formats a minor 7 chord with flat spelling in a flat key', () => {
    const Bb = { tonic: parsePitchClass('Bb'), mode: 'major' } as const
    expect(formatChordSymbol(parsePitchClass('D'), 'min7', Bb)).toBe('Dm7')
    expect(formatChordSymbol(parsePitchClass('Eb'), 'maj', Bb)).toBe('Eb')
  })

  it('formats sharp-key chords with sharps', () => {
    const E = { tonic: parsePitchClass('E'), mode: 'major' } as const
    expect(formatChordSymbol(parsePitchClass('F#'), 'min', E)).toBe('F#m')
  })

  it('formats chord names (with quality text) for a flat key', () => {
    const F = { tonic: parsePitchClass('F'), mode: 'major' } as const
    expect(formatChordName(parsePitchClass('Bb'), 'maj', F)).toBe('Bb major')
  })
})

describe('extendedChordQuality — major key', () => {
  it('returns triads at triad richness', () => {
    const expected = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim']
    for (let d = 1; d <= 7; d++) {
      expect(extendedChordQuality(d, 'major', 'triad')).toBe(expected[d - 1])
    }
  })

  it('returns 7th chords at 7th richness', () => {
    const expected = ['maj7', 'min7', 'min7', 'maj7', '7', 'min7', 'min7b5']
    for (let d = 1; d <= 7; d++) {
      expect(extendedChordQuality(d, 'major', '7th')).toBe(expected[d - 1])
    }
  })

  it('returns 9th chords with correct capping', () => {
    // iii and vii are capped
    expect(extendedChordQuality(1, 'major', '9th')).toBe('maj9')
    expect(extendedChordQuality(2, 'major', '9th')).toBe('min9')
    expect(extendedChordQuality(3, 'major', '9th')).toBe('min7')  // capped
    expect(extendedChordQuality(4, 'major', '9th')).toBe('maj9')
    expect(extendedChordQuality(5, 'major', '9th')).toBe('9')
    expect(extendedChordQuality(6, 'major', '9th')).toBe('min9')
    expect(extendedChordQuality(7, 'major', '9th')).toBe('min7b5') // capped
  })

  it('returns 11th chords with correct capping', () => {
    // I capped at maj9 (11th clashes with 3rd), iii capped at min7
    expect(extendedChordQuality(1, 'major', '11th')).toBe('maj9')  // capped
    expect(extendedChordQuality(2, 'major', '11th')).toBe('min11')
    expect(extendedChordQuality(3, 'major', '11th')).toBe('min7')  // capped
    expect(extendedChordQuality(5, 'major', '11th')).toBe('11')
    expect(extendedChordQuality(6, 'major', '11th')).toBe('min11')
  })

  it('returns 13th chords with correct capping', () => {
    expect(extendedChordQuality(1, 'major', '13th')).toBe('maj13')
    expect(extendedChordQuality(2, 'major', '13th')).toBe('min13')
    expect(extendedChordQuality(3, 'major', '13th')).toBe('min7')  // capped
    expect(extendedChordQuality(5, 'major', '13th')).toBe('13')
    expect(extendedChordQuality(6, 'major', '13th')).toBe('min9')  // capped
    expect(extendedChordQuality(7, 'major', '13th')).toBe('min7b5') // capped
  })
})

describe('extendedChordQuality — minor key', () => {
  it('returns 7th chords at 7th richness', () => {
    const expected = ['min7', 'min7b5', 'maj7', 'min7', 'min7', 'maj7', '7']
    for (let d = 1; d <= 7; d++) {
      expect(extendedChordQuality(d, 'minor', '7th')).toBe(expected[d - 1])
    }
  })

  it('returns 9th chords with correct capping', () => {
    expect(extendedChordQuality(1, 'minor', '9th')).toBe('min9')
    expect(extendedChordQuality(2, 'minor', '9th')).toBe('min7b5') // capped
    expect(extendedChordQuality(3, 'minor', '9th')).toBe('maj9')
    expect(extendedChordQuality(5, 'minor', '9th')).toBe('min7')   // capped
    expect(extendedChordQuality(7, 'minor', '9th')).toBe('9')
  })

  it('returns 13th chords with correct capping', () => {
    expect(extendedChordQuality(1, 'minor', '13th')).toBe('min13')
    expect(extendedChordQuality(3, 'minor', '13th')).toBe('maj13')
    expect(extendedChordQuality(4, 'minor', '13th')).toBe('min13')
  })
})

describe('extendedChordQuality — invalid degree', () => {
  it('throws for degree 0', () => {
    expect(() => extendedChordQuality(0, 'major', 'triad')).toThrow()
  })

  it('throws for degree 8', () => {
    expect(() => extendedChordQuality(8, 'major', 'triad')).toThrow()
  })
})

describe('inferKey', () => {
  it('infers a major key from a major chord', () => {
    expect(inferKey(parsePitchClass('C'), 'maj')).toEqual({ tonic: 0, mode: 'major' })
    expect(inferKey(parsePitchClass('G'), 'maj7')).toEqual({ tonic: 7, mode: 'major' })
  })

  it('infers a major key from a dominant 7', () => {
    expect(inferKey(parsePitchClass('G'), '7')).toEqual({ tonic: 7, mode: 'major' })
  })

  it('infers a minor key from a minor chord', () => {
    expect(inferKey(parsePitchClass('A'), 'min')).toEqual({ tonic: 9, mode: 'minor' })
    expect(inferKey(parsePitchClass('E'), 'min7')).toEqual({ tonic: 4, mode: 'minor' })
  })
})
