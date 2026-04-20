/**
 * Progression-level analysis.
 *
 * Everything in keys.ts and progressions.ts operates on one or two
 * chords at a time. This file looks at the full sequence and answers
 * three questions:
 *
 *   1. What key is the user actually in? (inferKeyFromProgression)
 *      Single-chord inference treats each chord as the I of its own
 *      key, which is fine for isolated chords but becomes silly after
 *      C → G → Am (where "the key" shifts with every click). We fix
 *      this by trying all 24 major/minor keys and picking the one
 *      where the most of the user's chords are diatonic. Short
 *      sequences are genuinely ambiguous — but this simple scoring is
 *      surprisingly effective for anything longer than two chords.
 *
 *   2. What are the Roman numerals of the sequence in that key?
 *      (sequenceRomans)
 *
 *   3. Does the sequence contain any named pattern we recognise?
 *      (matchProgressionPatterns) e.g. "I-V-vi-IV" (pop-punk),
 *      "ii-V-I" (jazz turnaround), "i-VII-VI-V" (Andalusian cadence).
 *      Each pattern carries its own theory-grounded description.
 *
 * The top-level analyzeProgression() function wraps all three.
 */

import {
  reduceToTriad,
  diatonicChords,
  romanNumeralExtended,
  type KeyMode,
  type MusicalKey,
} from './keys'
import type { PitchClass } from './notes'
import type { RememberedChord } from '../state/AppState'

export type ProgressionPattern = {
  readonly name: string
  readonly pattern: readonly string[]
  readonly mode: KeyMode
  readonly description: string
}

/**
 * The curated library of named progressions, with theory-grounded
 * descriptions. Each entry is a specific Roman-numeral pattern in a
 * specific mode. Adding a new entry is a single-row change.
 */
export const NAMED_PROGRESSIONS: readonly ProgressionPattern[] = [
  // Cadences (2 chords) — the smallest recognisable patterns
  {
    name: 'Authentic cadence',
    pattern: ['V', 'I'],
    mode: 'major',
    description:
      'The strongest cadence in Western tonal music. V contains the leading tone (7th scale degree, a half step below the tonic); moving to I resolves that half step upward by the smallest possible interval, which the ear perceives as the strongest possible pull home.',
  },
  {
    name: 'Plagal cadence',
    pattern: ['IV', 'I'],
    mode: 'major',
    description:
      'The "amen" cadence. IV → I resolves without a leading tone — the root still drops a fifth (strong root motion), but no half-step pull makes it softer and more settled than V → I. Hymns and folk songs use this cadence when they want arrival without drama.',
  },
  {
    name: 'Deceptive cadence',
    pattern: ['V', 'vi'],
    mode: 'major',
    description:
      'Your ear expects V → I. Instead the root moves up a whole step to vi, which shares I\'s 3rd and 5th — two of the three notes you expected are there, just rearranged with a different bass. That\'s why it\'s "deceptive" rather than surprising: the expected notes landed, but the chord changed underneath them.',
  },
  {
    name: 'Half cadence',
    pattern: ['I', 'V'],
    mode: 'major',
    description:
      'Pausing on the dominant rather than resolving to the tonic. The leading tone is introduced but unresolved, so the phrase ends with a question mark instead of a period. Common in classical phrase structure, where question-answer pairs alternate V endings and I endings.',
  },
  {
    name: 'Minor authentic cadence',
    pattern: ['V', 'i'],
    mode: 'minor',
    description:
      'V is borrowed from harmonic minor (raised 7th), which gives it a leading tone. That half step pulls hard to i, same mechanism as V → I in major — but landing on a minor tonic adds operatic weight. This is the cadence that defines most classical endings.',
  },
  {
    name: 'Natural minor cadence',
    pattern: ['VII', 'i'],
    mode: 'minor',
    description:
      'Natural minor has no leading tone — the 7th scale degree is flat. So VII → i resolves by whole step instead of half step, producing a modal, folk-like cadence rather than the dramatic pull of a borrowed major V.',
  },

  // Three-chord patterns
  {
    name: 'ii-V-I (jazz turnaround)',
    pattern: ['ii', 'V', 'I'],
    mode: 'major',
    description:
      'The single most common progression in jazz. Both root motions are circle-of-fifths (ii → V → I), the strongest possible root motion in tonal music. ii sets up V (prepares the dominant), V contains the leading tone and resolves to I. Every jazz standard eats and breathes this three-chord motion.',
  },
  {
    name: 'I-IV-V',
    pattern: ['I', 'IV', 'V'],
    mode: 'major',
    description:
      'The foundation of folk, country, and early rock. Uses all three primary functions — tonic (I), subdominant (IV), dominant (V). No minor chords, no deception, just the core building blocks of major-key harmony.',
  },
  {
    name: 'I-V-IV',
    pattern: ['I', 'V', 'IV'],
    mode: 'major',
    description:
      '"Blues-rock" root motion. The V → IV reversal (normally forbidden in classical harmony because it defies circle-of-fifths direction) is central to blues and rock. The progression feels defiant because V, which classically wants to resolve home, goes backward instead.',
  },

  // Four-chord patterns — the famous ones
  {
    name: 'I-V-vi-IV (pop-punk / "four chord")',
    pattern: ['I', 'V', 'vi', 'IV'],
    mode: 'major',
    description:
      'The four most common chords in modern pop — Axis of Awesome famously mashed up 40+ songs over this pattern. I (home) → V (suspense) → vi (wistful relative minor) → IV (open, non-cadential). The sequence feels cyclical rather than resolving, which is why it sustains so well in long-form songs.',
  },
  {
    name: 'I-vi-IV-V (doo-wop / 50s)',
    pattern: ['I', 'vi', 'IV', 'V'],
    mode: 'major',
    description:
      'The "Stand By Me" progression. Cycles through tonic, relative minor, subdominant, and dominant — covering all three primary functions. Stable → wistful → open → anticipatory → back to stable. Its balance of tension and release is why it dominated mid-century pop.',
  },
  {
    name: 'vi-IV-I-V',
    pattern: ['vi', 'IV', 'I', 'V'],
    mode: 'major',
    description:
      'A rotation of the pop-punk progression that starts on the relative minor. The same chord cycle, but because the progression opens on vi, the whole loop feels melancholy-leaning from the start.',
  },
  {
    name: 'I-vi-ii-V (jazz turnaround)',
    pattern: ['I', 'vi', 'ii', 'V'],
    mode: 'major',
    description:
      'The classic jazz turnaround — used at the end of a chorus to reset back to the top. Every root motion except the first is circle-of-fifths (vi → ii → V → I), so the progression feels like it\'s winding up and about to resolve.',
  },
  {
    name: 'I-IV-I-V',
    pattern: ['I', 'IV', 'I', 'V'],
    mode: 'major',
    description:
      'A folk/country staple. Alternates tonic with subdominant and dominant. The double return to I makes it feel rooted and repetitive in a good way — it\'s the harmonic structure of countless folk songs and early rock tunes.',
  },

  // Minor-key four-chord patterns
  {
    name: 'Andalusian cadence',
    pattern: ['i', 'VII', 'VI', 'V'],
    mode: 'minor',
    description:
      'Flamenco\'s signature move. Four chords descending by step in natural minor — each root moves down a whole tone. The bass line\'s steady descent creates a dramatic, almost operatic feel; the final V (a borrowed major dominant) builds tension that usually loops back to i.',
  },
  {
    name: 'i-VI-III-VII (epic minor)',
    pattern: ['i', 'VI', 'III', 'VII'],
    mode: 'minor',
    description:
      'The "epic minor" progression — used in everything from film scores to power ballads. Cycles through the minor tonic and the three major chords of natural minor (VI, III, VII), so the minor key frames the progression but the chords themselves are mostly bright. Feels stormy but rising.',
  },
  {
    name: 'i-iv-VII-III',
    pattern: ['i', 'iv', 'VII', 'III'],
    mode: 'minor',
    description:
      'A minor-key cycle that keeps moving by strong root motions (fifths and fourths). Unlike the "epic minor" pattern, this one stays rooted in the darker chords of the key — iv stays minor, VII and III give just enough brightness to keep the progression moving forward.',
  },
  {
    name: 'i-VII-VI-VII',
    pattern: ['i', 'VII', 'VI', 'VII'],
    mode: 'minor',
    description:
      'A minor-key rock staple. Alternates the minor tonic with two major chords from natural minor, using VII as a pivot. Feels restless because it keeps circling back through VII rather than resolving cleanly.',
  },
]

/**
 * Infer the most likely key for a sequence of chords. Tries all 24
 * major/minor keys and picks the one with the best diatonic fit, with
 * a small tiebreaker for keys where the first or last chord is the I.
 */
export function inferKeyFromProgression(
  chords: readonly RememberedChord[],
): MusicalKey | null {
  if (chords.length === 0) return null

  let bestKey: MusicalKey | null = null
  let bestScore = -1

  for (let tonic = 0; tonic < 12; tonic++) {
    for (const mode of ['major', 'minor'] as const) {
      const key: MusicalKey = { tonic: tonic as PitchClass, mode }
      const diatonic = diatonicChords(key)
      let score = 0

      for (const chord of chords) {
        const reduced = reduceToTriad(chord.quality)
        if (reduced === null) continue
        const match = diatonic.find(
          (d) => d.root === chord.root && d.quality === reduced,
        )
        if (match) score += 1
      }

      // Tiebreak 1: prefer keys where the first chord is the I
      const first = chords[0]
      if (first) {
        const firstReduced = reduceToTriad(first.quality)
        if (
          firstReduced !== null &&
          first.root === tonic &&
          diatonic[0]?.quality === firstReduced
        ) {
          score += 0.5
        }
      }

      // Tiebreak 2: prefer keys where the last chord is the I
      const last = chords[chords.length - 1]
      if (last && last !== first) {
        const lastReduced = reduceToTriad(last.quality)
        if (
          lastReduced !== null &&
          last.root === tonic &&
          diatonic[0]?.quality === lastReduced
        ) {
          score += 0.3
        }
      }

      if (score > bestScore) {
        bestScore = score
        bestKey = key
      }
    }
  }

  return bestKey
}

/**
 * Compute the Roman numeral of each chord in the sequence, in the
 * given key. Non-diatonic chords get borrowed Roman numerals (♭VII,
 * ♭III, etc.) rather than "?", so a sequence like C → G → Bb reads
 * as I → V → ♭VII rather than losing track of the Bb.
 */
export function sequenceRomans(
  chords: readonly RememberedChord[],
  key: MusicalKey,
): string[] {
  return chords.map(
    (chord) => romanNumeralExtended(key, chord.root, chord.quality) ?? '?',
  )
}

/**
 * Find every named pattern that appears as a contiguous substring of
 * the Roman numeral sequence, for the given mode. Returned in order
 * from most-recent-ending to least-recent-ending, with ties broken by
 * pattern length (longer = more specific).
 */
export function matchProgressionPatterns(
  romans: readonly string[],
  mode: KeyMode,
): ProgressionPattern[] {
  const matches: Array<{ pattern: ProgressionPattern; endIndex: number }> = []
  const candidates = NAMED_PROGRESSIONS.filter((p) => p.mode === mode)

  for (const candidate of candidates) {
    if (candidate.pattern.length > romans.length) continue
    for (let i = 0; i <= romans.length - candidate.pattern.length; i++) {
      let allMatch = true
      for (let j = 0; j < candidate.pattern.length; j++) {
        if (romans[i + j] !== candidate.pattern[j]) {
          allMatch = false
          break
        }
      }
      if (allMatch) {
        matches.push({
          pattern: candidate,
          endIndex: i + candidate.pattern.length - 1,
        })
      }
    }
  }

  // Sort: most recently ending first, then longer patterns before shorter
  matches.sort((a, b) => {
    if (b.endIndex !== a.endIndex) return b.endIndex - a.endIndex
    return b.pattern.pattern.length - a.pattern.pattern.length
  })

  // Deduplicate — if two patterns with the same name both matched, keep one
  const seen = new Set<string>()
  const unique: ProgressionPattern[] = []
  for (const m of matches) {
    if (seen.has(m.pattern.name)) continue
    seen.add(m.pattern.name)
    unique.push(m.pattern)
  }

  return unique
}

export type ProgressionCritique = {
  readonly summary: string
  readonly observations: readonly string[]
  /** A 2-3 sentence emotional reading of the progression, grounded in
   * the theory: names the mechanism first, then connects it to the
   * felt effect. Never "this sounds sad" — always "this sounds sad
   * because the root drops to vi and the major 3rd becomes minor." */
  readonly emotionalSummary: string
}

// ── Whole-progression analysis ──────────────────────────────────────

/** Classify a Roman numeral into its harmonic function. */
function harmonicFunction(
  roman: string,
): 'tonic' | 'subdominant' | 'dominant' | 'borrowed' {
  const base = roman.replace(/[♭♯°]/g, '')
  if (base === 'I' || base === 'i' || base === 'vi' || base === 'iii' || base === 'III' || base === 'VI') return 'tonic'
  if (base === 'IV' || base === 'iv' || base === 'ii' || base === 'II') return 'subdominant'
  if (base === 'V' || base === 'v' || base === 'vii' || base === 'VII') return 'dominant'
  return 'borrowed'
}

/** Classify the interval between two roots. */
function rootMotionType(
  from: PitchClass,
  to: PitchClass,
): 'fifth' | 'fourth' | 'step' | 'third' | 'tritone' | 'unison' {
  const interval = ((to - from) % 12 + 12) % 12
  if (interval === 0) return 'unison'
  if (interval === 7 || interval === 5) return 'fifth'  // up 5th or down 4th (= up 5th)
  if (interval === 1 || interval === 2 || interval === 10 || interval === 11) return 'step'
  if (interval === 3 || interval === 4 || interval === 8 || interval === 9) return 'third'
  return 'tritone'
}

/**
 * Generate a critical analysis of the whole progression. Examines
 * resolution, root motion patterns, diatonic vs chromatic content,
 * functional balance, and tension arc. Only meaningful for sequences
 * of 3+ chords.
 */
export function describeProgression(
  sequence: readonly RememberedChord[],
  key: MusicalKey,
  romans: readonly string[],
): ProgressionCritique {
  const observations: string[] = []

  // 1. Root motion profile
  const motions = { fifth: 0, fourth: 0, step: 0, third: 0, tritone: 0, unison: 0 }
  for (let i = 0; i < sequence.length - 1; i++) {
    const type = rootMotionType(sequence[i]!.root, sequence[i + 1]!.root)
    motions[type]++
  }
  const totalMotions = sequence.length - 1
  const fifthCount = motions.fifth
  const stepCount = motions.step
  const thirdCount = motions.third

  if (fifthCount > totalMotions / 2) {
    observations.push(
      `Root motion is predominantly by 4ths and 5ths (${fifthCount} of ${totalMotions} moves). This is the strongest root motion in tonal harmony — the circle of fifths — and gives the progression a sense of inevitability and forward drive.`,
    )
  } else if (stepCount > totalMotions / 2) {
    observations.push(
      `Root motion is mostly step-wise (${stepCount} of ${totalMotions} moves). Step-wise bass motion creates smooth voice leading between chords, producing a flowing, linear quality rather than the dramatic leaps of circle-of-fifths motion.`,
    )
  } else if (thirdCount > totalMotions / 2) {
    observations.push(
      `Root motion is primarily by thirds (${thirdCount} of ${totalMotions} moves). Third-related chords share two of three notes, so the harmony shifts colour without much actual voice movement — the effect is kaleidoscopic rather than directional.`,
    )
  } else if (totalMotions > 0) {
    observations.push(
      `Root motion is mixed — a combination of 5ths, steps, and 3rds. This variety keeps the ear engaged because no single type of motion dominates; each move feels different from the last.`,
    )
  }

  // 2. Functional balance
  const functions = { tonic: 0, subdominant: 0, dominant: 0, borrowed: 0 }
  for (const roman of romans) {
    functions[harmonicFunction(roman)]++
  }

  if (functions.dominant === 0 && functions.subdominant > 0) {
    observations.push(
      `No dominant-function chords (V or vii) appear. Without the leading tone that dominant chords carry, the progression avoids the strongest form of tension — it moves and breathes, but never insists on resolution. This gives it a modal or folk-like quality.`,
    )
  } else if (functions.subdominant === 0 && functions.dominant > 0) {
    observations.push(
      `No subdominant-function chords (IV or ii) appear. The progression moves between tonic and dominant territory without the "preparation" that subdominant chords provide, creating a more direct, binary feel — home or away, with no middle ground.`,
    )
  } else if (functions.tonic > 0 && functions.subdominant > 0 && functions.dominant > 0) {
    observations.push(
      `All three harmonic functions are represented — tonic (${functions.tonic}), subdominant (${functions.subdominant}), and dominant (${functions.dominant}). This functional completeness gives the progression a balanced, self-contained quality: it sets up tension, sustains it, and resolves it.`,
    )
  }

  // 3. Diatonic vs chromatic content
  const diatonicCount = romans.filter((r) => harmonicFunction(r) !== 'borrowed').length
  const borrowedCount = functions.borrowed
  if (borrowedCount > 0) {
    const pct = Math.round((borrowedCount / romans.length) * 100)
    observations.push(
      `${borrowedCount} of ${romans.length} chords (${pct}%) are borrowed from outside the key. These non-diatonic chords add colour and surprise — each one momentarily steps outside the expected harmonic field, which draws attention and creates contrast against the diatonic chords around them.`,
    )
  } else if (romans.length >= 3) {
    observations.push(
      `Every chord is diatonic to ${key.mode === 'major' ? 'the major' : 'the natural minor'} key — no borrowed or chromatic chords. The harmonic palette stays within one tonal world, which produces coherence and predictability. This isn't a weakness: the strongest pop and folk progressions are often entirely diatonic.`,
    )
  }

  // 4. Resolution / cadence analysis
  const lastTwo = romans.slice(-2)
  const firstRoman = romans[0]
  if (lastTwo.length === 2) {
    const [penultimate, final] = lastTwo
    if (
      (penultimate === 'V' && (final === 'I' || final === 'i')) ||
      (penultimate === 'V' && final === 'I')
    ) {
      observations.push(
        `The progression ends with an authentic cadence (V → I) — the strongest possible resolution. The leading tone in V resolves upward by half step to the tonic, and the bass drops a fifth. This ending signals closure; if the progression loops, each cycle restarts from a place of arrival.`,
      )
    } else if (penultimate === 'IV' && (final === 'I' || final === 'i')) {
      observations.push(
        `The progression ends with a plagal cadence (IV → I). Without a leading tone, this resolution is softer than V → I — more "amen" than "arrival." It settles rather than insists.`,
      )
    } else if (final === 'V' || final === 'v') {
      observations.push(
        `The progression ends on a dominant chord (${final}), leaving the leading tone unresolved. This creates a half cadence — the harmonic equivalent of a question mark. If the progression loops, this dominant ending creates strong forward momentum back to the top.`,
      )
    } else if (final !== 'I' && final !== 'i') {
      observations.push(
        `The progression doesn't end on the tonic — it stops on ${final}. This unresolved ending keeps tension alive; rather than arriving home, the progression stays in motion. In a loop, this avoidance of resolution is what makes the cycle feel perpetual.`,
      )
    }
  }

  // 5. Cyclicity — does the last chord set up the first?
  if (romans.length >= 3 && firstRoman) {
    const lastRoman = romans[romans.length - 1]
    if (
      (lastRoman === 'V' && (firstRoman === 'I' || firstRoman === 'i')) ||
      (lastRoman === 'IV' && (firstRoman === 'I' || firstRoman === 'i'))
    ) {
      observations.push(
        `The last chord (${lastRoman}) naturally leads back to the first (${firstRoman}), making this a strong loop — each cycle resolves as it restarts. This self-perpetuating quality is why progressions like this work for extended vamps and song sections.`,
      )
    }
  }

  // Build summary
  const chordCount = sequence.length
  const uniqueRomans = [...new Set(romans)]
  let summary: string
  if (diatonicCount === romans.length) {
    summary = `A ${chordCount}-chord diatonic progression in ${key.mode}, using ${uniqueRomans.length} distinct scale degrees (${uniqueRomans.join(', ')}).`
  } else {
    summary = `A ${chordCount}-chord progression in ${key.mode} with ${borrowedCount} borrowed chord${borrowedCount > 1 ? 's' : ''}, using ${uniqueRomans.length} distinct degrees (${uniqueRomans.join(', ')}).`
  }

  // Build emotional summary — synthesize the structural findings into
  // a felt reading, always grounding the emotion in the mechanism.
  const emotionalSummary = buildEmotionalSummary(
    romans, key, functions, motions, totalMotions, borrowedCount,
  )

  return { summary, observations, emotionalSummary }
}

// ── Emotional summary generation ─────────────────────────────────────

/** Count how many chords use minor quality (lowercase roman). */
function minorChordCount(romans: readonly string[]): number {
  return romans.filter((r) => {
    const base = r.replace(/[♭♯°]/g, '')
    return base === base.toLowerCase()
  }).length
}

function buildEmotionalSummary(
  romans: readonly string[],
  key: MusicalKey,
  functions: { tonic: number; subdominant: number; dominant: number; borrowed: number },
  _motions: { fifth: number; step: number; third: number; tritone: number },
  _totalMotions: number,
  borrowedCount: number,
): string {
  const lastRoman = romans[romans.length - 1]
  const firstRoman = romans[0]
  const endsOnTonic = lastRoman === 'I' || lastRoman === 'i'
  const endsOnDominant = lastRoman === 'V' || lastRoman === 'v'
  const penultimate = romans.length >= 2 ? romans[romans.length - 2] : null
  const hasAuthenticCadence = penultimate === 'V' && endsOnTonic
  const hasDeceptive = penultimate === 'V' && (lastRoman === 'vi' || lastRoman === 'VI')
  const hasDominant = functions.dominant > 0
  const minorCount = minorChordCount(romans)
  const majorCount = romans.length - minorCount
  const isCyclic =
    (lastRoman === 'V' && (firstRoman === 'I' || firstRoman === 'i')) ||
    (lastRoman === 'IV' && (firstRoman === 'I' || firstRoman === 'i'))

  const parts: string[] = []

  // Opening — overall character based on mode + minor/major balance
  if (key.mode === 'minor') {
    if (majorCount > minorCount) {
      parts.push(
        `Despite the minor key, most chords here are major — the progression borrows brightness from the natural minor's relative major chords (III, VI, VII). The effect is stormy but rising: the minor tonic anchors the mood, but the major chords keep lifting away from it.`,
      )
    } else {
      parts.push(
        `Rooted in minor, the progression stays in darker harmonic territory. The minor tonic and its minor neighbours keep the colour weighted toward tension and introspection — the ear never fully relaxes because the major-key "home" feeling is absent.`,
      )
    }
  } else {
    if (minorCount === 0 && !hasDominant) {
      parts.push(
        `All major chords with no dominant tension — the progression breathes without any half-step pull demanding resolution. The effect is open and pastoral: it moves, but nothing in the harmony insists on arriving anywhere.`,
      )
    } else if (minorCount === 0) {
      parts.push(
        `Entirely major chords with dominant tension driving it forward. The absence of minor colour keeps the mood bright and direct — this is the harmonic palette of anthems, hymns, and classic rock.`,
      )
    } else if (minorCount >= majorCount) {
      parts.push(
        `The major key frames the progression, but minor chords dominate the interior — the ear registers the key as bright, but the moment-to-moment experience leans melancholy. This contrast between the key's promise and the chords' delivery is what gives the progression its emotional pull.`,
      )
    } else {
      parts.push(
        `A mix of major and minor chords within the major key. The minor chords (${romans.filter(r => { const b = r.replace(/[♭♯°]/g, ''); return b === b.toLowerCase() }).join(', ')}) provide shadow against the major chords' brightness — the progression has both warmth and weight.`,
      )
    }
  }

  // Resolution character
  if (hasAuthenticCadence) {
    parts.push(
      `The V → I ending resolves the leading tone by half step — the strongest closure in tonal harmony. Each time the progression completes, the ear experiences arrival: tension built, tension released.`,
    )
  } else if (hasDeceptive) {
    parts.push(
      `The V → vi ending is a deceptive cadence: the ear expects resolution to I, but the root moves up a step to vi instead. Two of I's three notes are still present in vi, so it's not surprise — it's misdirection. The emotional effect is a catch in the throat, a promise of home that detours into something more bittersweet.`,
    )
  } else if (endsOnDominant && isCyclic) {
    parts.push(
      `Ending on V leaves the leading tone hanging — unresolved tension that propels the ear back to the top of the loop. This is the harmonic engine of a vamp: the progression can't stop because V always demands I, and I is always the next beat.`,
    )
  } else if (!endsOnTonic) {
    parts.push(
      `The progression doesn't resolve to the tonic — it stays suspended on ${lastRoman}. This avoidance of closure keeps emotional tension alive; the listener is carried forward without the satisfaction of landing, which is why progressions like this sustain so well under vocals or extended instrumental sections.`,
    )
  }

  // Chromatic colour
  if (borrowedCount > 0) {
    parts.push(
      `The borrowed chord${borrowedCount > 1 ? 's' : ''} (${romans.filter(r => harmonicFunction(r) === 'borrowed').join(', ')}) ${borrowedCount > 1 ? 'step' : 'steps'} outside the diatonic field — each one is a moment where the expected tonal world bends. These chords draw the ear precisely because they don't belong; they create contrast and specificity that purely diatonic progressions can't achieve.`,
    )
  }

  return parts.join(' ')
}

export type ProgressionAnalysis = {
  readonly sequence: readonly RememberedChord[]
  readonly key: MusicalKey | null
  readonly romans: readonly string[]
  readonly patterns: readonly ProgressionPattern[]
  readonly critique: ProgressionCritique | null
}

/**
 * Top-level analysis of a chord sequence. Returns the inferred key,
 * the Roman numeral labels of each chord in that key, and any named
 * patterns that match. Works for any sequence length ≥ 1; single-chord
 * sequences get a key inferred from that chord and an empty pattern
 * list (patterns are at least 2 chords long, so none will match).
 */
export function analyzeProgression(
  sequence: readonly RememberedChord[],
): ProgressionAnalysis {
  if (sequence.length === 0) {
    return { sequence, key: null, romans: [], patterns: [], critique: null }
  }
  const key = inferKeyFromProgression(sequence)
  if (!key) {
    return { sequence, key: null, romans: [], patterns: [], critique: null }
  }
  const romans = sequenceRomans(sequence, key)
  const patterns = matchProgressionPatterns(romans, key.mode)
  const critique =
    sequence.length >= 3
      ? describeProgression(sequence, key, romans)
      : null
  return { sequence, key, romans, patterns, critique }
}
