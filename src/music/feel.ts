/**
 * The feel layer — theory-grounded descriptions of chord moves.
 *
 * Each entry explains WHY a chord or a move between chords produces the
 * effect it does, grounded in actual music theory: intervals, voice
 * leading, functional harmony, cadence types, the circle of fifths.
 * The felt effect follows from the theory rather than hovering above it.
 *
 * Every entry has a short `label` (a name or mini-title, like "Authentic
 * cadence" or "Relative minor substitution") and a longer `description`
 * that names the mechanism and connects it to the perceived effect. The
 * label is for compact UI (suggestion cards); the description is for the
 * main explanation panel.
 *
 * Adding entries is a single-row change. Quality of writing and accuracy
 * of the theory matter more than coverage — a shallow, correctly-grounded
 * table is worth more than an exhaustive mediocre one.
 */

import type { ChordQuality } from './chords'
import type { KeyMode } from './keys'

export type MoveDescription = {
  readonly label: string
  readonly description: string
}

export type ChordDescription = {
  readonly label: string
  readonly description: string
}

const MAJOR_MOVES: Readonly<Record<string, MoveDescription>> = {
  // From I
  'I→IV': {
    label: 'Subdominant motion',
    description:
      "Tonic to subdominant. IV shares one note with I (I's root is IV's fifth), and unlike V it doesn't contain the leading tone. Without that half-step pull back to the tonic, the effect is expansion without urgency — your ear notices the shift but isn't tugged anywhere.",
  },
  'I→V': {
    label: 'Tonic to dominant',
    description:
      'Moving from I to V introduces the leading tone — the 7th scale degree, a half step below the tonic. Once the leading tone is present, your ear "wants" to hear it resolve upward to the tonic. V is stable on its own but, heard after I, it carries expectation: it sets up its own resolution.',
  },
  'I→vi': {
    label: 'Relative minor substitution',
    description:
      "vi shares two of three notes with I (the 3rd and 5th of I are the root and 3rd of vi). The bass drops a third and the chord flips from major to minor, but most of the harmony stays put. That's why I → vi feels like the same world seen from a different angle rather than a departure.",
  },
  'I→iii': {
    label: 'Mediant substitution',
    description:
      "iii shares two of three notes with I (I's 3rd and 5th are iii's root and 3rd). Like vi, it's reachable by minimal voice-leading — but iii's bass is a major third from I rather than a minor third, which gives it a brighter, more ambiguous mood than the committed melancholy of vi.",
  },
  'I→ii': {
    label: 'Tonic to supertonic',
    description:
      'The root drops one scale degree from a major chord to a minor chord. ii is the "predominant" function — most often used to approach V, not as a destination on its own. Alone it feels like a sideways step rather than a move through functional harmony.',
  },
  'I→vii°': {
    label: 'Tonic to leading-tone chord',
    description:
      "vii° is a diminished triad built on the 7th scale degree — the leading tone. It shares two notes with V (its 3rd and 5th are V's 5th and 7th), which is why it's sometimes called a rootless V7. Moving from stable I to unstable vii° briefly tilts the ground: the diminished 5th is a tritone, the most dissonant interval in the system.",
  },

  // From IV
  'IV→I': {
    label: 'Plagal cadence',
    description:
      'The "amen" cadence. IV → I resolves without the leading-tone pull of V → I. The root still moves down a fifth — the strongest root motion in tonal music — but without the half-step resolution, so it feels gentle rather than definitive. Hymns end on this cadence; the tension is in the bass motion, not in any interval pulling home.',
  },
  'IV→V': {
    label: 'Pre-dominant to dominant',
    description:
      "IV and V are adjacent scale degrees; root moves up a whole step. Both are 'pre-tonic' functions but V has a stronger pull to I because it contains the leading tone. IV → V is the gentler pre-dominant handing off to the urgent dominant — gathering momentum before resolution.",
  },
  'IV→vi': {
    label: 'Subdominant to relative minor',
    description:
      "Root drops a third. IV and vi share one note (IV's 3rd is vi's 5th), so the shift from major to minor is felt through the bass and the changed bass context rather than through entirely new notes.",
  },
  'IV→ii': {
    label: 'Subdominant to supertonic',
    description:
      'Root drops a third. Both IV and ii function as pre-tonic chords (they typically precede V), so this move stays inside the same harmonic region — more rearranging furniture than moving rooms.',
  },
  'IV→iii': {
    label: 'Subdominant to mediant',
    description:
      "Root drops a step from a stable major chord to an ambiguous minor chord. IV's openness quietly folds in on itself, giving way to iii's inwardness.",
  },

  // From V
  'V→I': {
    label: 'Authentic cadence',
    description:
      "The strongest resolution in Western tonal music. V contains the leading tone — the 7th scale degree, a half step below the tonic. That half step is the smallest possible motion in the system, and the ear perceives it as the strongest 'pull.' Delivering the resolution satisfies an expectation built by centuries of music you've heard; the sense of homecoming isn't mystical, it's a physical interval resolving.",
  },
  'V→vi': {
    label: 'Deceptive cadence',
    description:
      "Your ear expects V → I. Instead the root moves up a whole step to vi, which shares the 3rd and 5th of I — two of the three notes you expected are still there, just rearranged with a different bass. That's why this is 'deceptive,' not 'surprising': the expected notes are present, but the chord has changed underneath them.",
  },
  'V→IV': {
    label: 'V → IV',
    description:
      "Rare in classical harmony because it 'violates' the circle-of-fifths direction — dominants normally resolve forward to the tonic, not backward to the subdominant. Common in blues and rock, where the rules bend. Your ear hears V as tension and expects resolution; moving to IV instead feels defiant or like a deliberate refusal.",
  },
  'V→ii': {
    label: 'V → ii',
    description:
      "Backing off the peak. V pulls toward I via the leading tone; moving to ii releases that pull without resolving it. Unusual in Western harmony because it undoes the tension V created.",
  },

  // From vi
  'vi→IV': {
    label: 'Pop-punk turn',
    description:
      "The relative minor giving way to the subdominant. Root drops a third. vi and IV share one note (IV's 3rd is vi's 5th); both contain the scale, but vi is minor and IV is major, so the mood brightens without leaving the key. This move is the core of the ubiquitous I-V-vi-IV progression.",
  },
  'vi→ii': {
    label: 'vi → ii',
    description:
      "Two minor chords a fifth apart. Root motion is strong (circle of fifths), but both chords sit in the 'inward' side of the key, so the move feels like drifting between shades of melancholy rather than moving through functional harmony.",
  },
  'vi→V': {
    label: 'vi → V',
    description:
      "The relative minor stepping down to the dominant. Root drops a whole tone. vi carries emotional weight and V carries functional tension — combining them gathers the minor's feeling into forward motion.",
  },
  'vi→I': {
    label: 'Minor to tonic lift',
    description:
      'The mirror of I → vi. Bass moves up a minor third; most of the notes stay the same. The chord shifts from minor to major without real effort, which is why it feels like a slow emergence rather than a dramatic arrival.',
  },
  'vi→iii': {
    label: 'vi → iii',
    description:
      "Two minor chords a fourth apart. Strong circle-of-fifths root motion, but both chords live on the 'inward' side of the key — more melancholy with forward motion than a functional change.",
  },

  // From ii
  'ii→V': {
    label: 'ii-V setup',
    description:
      "The backbone of jazz harmony. ii's root is a perfect fourth below V's root (or fifth above — same interval, opposite direction). Circle-of-fifths root motion is the strongest possible root motion in tonal music, so ii → V feels inevitable. When V then resolves to I, you've completed ii-V-I, the most common three-chord progression in jazz.",
  },
  'ii→I': {
    label: 'Supertonic to tonic',
    description:
      "ii is the 'predominant' function — usually a setup for V, not a direct return to I. Going straight from ii to I skips the dominant and sounds understated, because the root moves by only a step rather than the strong fifth motion of V → I.",
  },
  'ii→vi': {
    label: 'ii → vi',
    description:
      'Two minor chords, circle-of-fifths root motion. The inquisitive supertonic settling into the pensive submediant — both sit on the minor side of the key, so the move is horizontal rather than functional.',
  },
  'ii→IV': {
    label: 'ii → IV',
    description:
      'Root rises a third from a minor pre-tonic to a major pre-tonic. Both chords are in the same harmonic region (both precede V), so this is a coloristic shift rather than a progression — low stakes, soft light.',
  },

  // From iii
  'iii→vi': {
    label: 'iii → vi',
    description:
      'Two minor chords a fourth apart. Strong circle-of-fifths root motion, staying on the minor side of the key. Common in progressions that want to feel pensive but forward-moving.',
  },
  'iii→IV': {
    label: 'iii → IV',
    description:
      "Root moves up a step from a minor chord to a major chord. iii is the most 'ambiguous' diatonic chord — it shares notes with both I and V and commits to neither. Stepping up to IV is one of the clearest ways out of its ambiguity.",
  },
  'iii→I': {
    label: 'iii → I',
    description:
      'Root drops a third. iii and I share two notes (I\'s 3rd and 5th are iii\'s root and 3rd). Moving from iii to I feels like a settling — the ambiguous mediant resolving into the unambiguous tonic.',
  },
  'iii→ii': {
    label: 'iii → ii',
    description:
      'Two minor chords, root moving down a whole step. Both inward-sounding, but ii has a clearer function (predominant) while iii is structurally ambiguous — the move feels like an ambiguous thought becoming a more deliberate one.',
  },
}

const MINOR_MOVES: Readonly<Record<string, MoveDescription>> = {
  // From i
  'i→iv': {
    label: 'Minor subdominant',
    description:
      'Both chords are minor. Root moves down a fifth (the strongest root motion in tonal music). iv is the minor-key parallel of IV in major, but because the tonic is already minor, the move settles deeper into the key rather than brightening or opening.',
  },
  'i→v': {
    label: 'Minor dominant',
    description:
      "In natural minor, v is a minor chord — it doesn't contain a leading tone (the 7th scale degree is flat, not raised). Without that half-step pull, v doesn't have the urgent gravity that a major V does; it's a melancholy cousin of the dominant function, common in folk and modal music.",
  },
  'i→V': {
    label: 'Minor to borrowed V',
    description:
      "Classical music nearly always borrows a major V in a minor key, using the harmonic minor scale's raised 7th. That raised 7th is the leading tone, and its half-step pull to the tonic is what gives minor-key cadences their dramatic operatic weight. V is 'wrong' for natural minor, but the leading tone is essential to the cadence.",
  },
  'i→VI': {
    label: 'Minor to ♭VI',
    description:
      'VI is a major chord built on the 6th scale degree of natural minor — flat 6 in major-key terms. Bass drops a minor third and the mode flips to major underneath shared notes. The sky briefly opens, but within a minor key, so the hope is overcast.',
  },
  'i→VII': {
    label: 'Minor to ♭VII',
    description:
      "VII is a major chord on the flat 7th of natural minor. This is 'modal minor' at its most recognisable — no leading tone, no pull back to the tonic, just two chord colours alternating. Classic rock lives here: 'Stairway to Heaven' opens with i → VII → VI.",
  },
  'i→III': {
    label: 'Minor to relative major',
    description:
      "III is the relative major — a major chord a minor third above the tonic. Shares two notes with i (i's 3rd and 5th are III's root and 3rd). Moving from i to III is the same 'same world, different angle' shift as I → vi in major, but in reverse: stepping from minor warmth into major warmth.",
  },
  'i→ii°': {
    label: 'Minor to diminished ii',
    description:
      'ii° is the only diminished chord in natural minor. It contains a tritone (the diminished 5th), the most dissonant interval in the tonal system. Moving from stable i to unstable ii° adds immediate tension — your ear feels the ground shift because the chord has no resting place of its own.',
  },

  // From iv
  'iv→i': {
    label: 'Minor plagal cadence',
    description:
      'Same mechanics as IV → I in major: root drops a fifth, no leading tone, gentle resolution without the half-step pull of V → i. Because the tonic is already minor, it feels quieter and more inward than a major-key plagal cadence.',
  },
  'iv→v': {
    label: 'iv → v',
    description:
      'Both minor chords, root moving up a whole step. Similar to IV → V in major but without the bright dominant payoff — just two minor chords stacking tension in the same upward direction.',
  },
  'iv→VII': {
    label: 'iv → ♭VII',
    description:
      "Root drops a step from a minor chord to a major chord. In natural minor this is moving from the 'inward' minor iv toward one of the open, modal major chords. Feels like drifting toward air without leaving the key.",
  },

  // From v / V
  'v→i': {
    label: 'Natural minor cadence',
    description:
      "v → i without a leading tone — the 7th stays flat. The result is a modal, gentler cadence that sounds 'ancient' to ears trained on classical harmony. Folk and modal jazz use this cadence; classical music almost always uses the borrowed major V instead.",
  },
  'V→i': {
    label: 'Minor authentic cadence',
    description:
      "The dramatic version. V is borrowed from harmonic minor (raised 7th) so it has a leading tone — that half step pulls hard to the tonic. The mechanics are identical to V → I in major, but landing on a minor chord gives the resolution weight and gravity. This is the cadence that defines most classical endings and most opera.",
  },

  // From VI
  'VI→VII': {
    label: 'VI → ♭VII',
    description:
      "Two major chords rising out of the minor — the 'epic' move in minor-key rock. Root moves up a whole step. Both chords are bright (major) but the key is dark (minor), so the contrast feels cinematic and rising without changing keys.",
  },
  'VI→i': {
    label: 'VI → i',
    description:
      'Bass drops a minor third from a major chord back to the minor tonic. Two shared notes soften the landing — feels like settling back into the minor after a brief opening.',
  },
  'VI→iv': {
    label: 'VI → iv',
    description:
      'Root drops a step from a major chord to a minor chord. Like stepping from twilight back into the dim interior of the key.',
  },

  // From VII
  'VII→i': {
    label: 'Modal resolution',
    description:
      "In natural minor, VII has no leading tone — its root is the flat 7th, a whole step below the tonic. So VII → i doesn't feel like classical resolution (half-step pull); it feels like modal resolution — smoother, less urgent, more folk-like. The whole-step motion is what gives it the open, ancient quality.",
  },
  'VII→VI': {
    label: 'VII → VI',
    description:
      'Descending stepwise motion between two major chords in a minor key. Common in minor-key rock; the Andalusian cadence (i-VII-VI-V) starts with exactly this motion. Feels like a slow descent through bright-but-cold colours.',
  },

  // From III
  'III→VI': {
    label: 'III → VI',
    description:
      'Both chords are major — in natural minor, III and VI are the two major triads. Root moves up a perfect fourth (circle-of-fifths motion). A lateral move within the brighter side of the key.',
  },
  'III→i': {
    label: 'III → i',
    description:
      'Root drops a third from the relative major back to the minor tonic. Mirror image of i → III. Whatever brightness III offered was a visit; you\'re back home.',
  },
  'III→iv': {
    label: 'III → iv',
    description:
      'Root moves up a step from a major chord to a minor chord in natural minor. The warmth of III dims into the more inward iv — a small descent in mood despite rising bass.',
  },
}

const STATIC_CHORD_FEEL: Readonly<Record<string, ChordDescription>> = {
  maj: {
    label: 'Major triad',
    description:
      'Root, major 3rd, perfect 5th. The major 3rd (4 semitones) is what your ear reads as "bright" — it\'s wide enough to feel stable and open rather than compressed. No leading tone, no unresolved interval, no tension. Major triads are harmonic resting places.',
  },
  min: {
    label: 'Minor triad',
    description:
      'Root, minor 3rd, perfect 5th. The only difference from major is the 3rd: three semitones instead of four. That one semitone is what makes minor chords sound "inward" — the minor 3rd is a slightly compressed interval your ear reads as more introspective. The stability is still there (the 5th is unchanged), just in a different mood.',
  },
  dim: {
    label: 'Diminished triad',
    description:
      'Root, minor 3rd, diminished (flat) 5th. The diminished 5th is a tritone — historically called "the devil in music" for its dissonance. It\'s the most unstable interval in the tonal system, so diminished chords feel like they need to resolve somewhere else. On their own, they don\'t sit still.',
  },
  aug: {
    label: 'Augmented triad',
    description:
      "Root, major 3rd, augmented (sharp) 5th. Two stacked major 3rds — every note is equidistant from its neighbours, so the chord has no clear 'home.' That symmetry is what makes augmented chords feel floating and dreamlike: your ear can't tell which note is the root.",
  },
  '7': {
    label: 'Dominant 7',
    description:
      'Major triad plus a minor 7th. The major 3rd and minor 7th together form a tritone — the most dissonant interval in tonal music. That tritone is what makes dominant 7 chords feel unresolved: your ear wants the tritone to collapse inward, which is exactly what happens when V7 resolves to I.',
  },
  maj7: {
    label: 'Major 7',
    description:
      "Major triad plus a major 7th. The major 7th is a half step below the root — the most dissonant interval inside the chord is a soft minor 2nd between the root and the 7th. That small, gentle dissonance is what gives maj7 its 'wistful' quality: stability with a tiny edge of tension.",
  },
  min7: {
    label: 'Minor 7',
    description:
      'Minor triad plus a minor 7th. Two minor 3rds stacked on top of each other. No tritone, no strong tension — just a soft, rounded sound. Common in jazz because it\'s harmonically rich without pushing anywhere in particular.',
  },
  sus: {
    label: 'Suspended',
    description:
      "The 3rd is replaced by the 2nd (sus2) or 4th (sus4). Without a 3rd, the chord has no major or minor character — the 3rd is what defines quality, and suspending it leaves the chord floating. Sus chords sound like questions because they literally lack the note that would answer them.",
  },
}

function reduceFeelKey(quality: ChordQuality): string {
  switch (quality) {
    case 'maj':
    case 'maj6':
    case 'maj9':
    case 'sixNine':
    case 'add9':
      return 'maj'
    case 'min':
    case 'min6':
    case 'min9':
    case 'min11':
    case 'minMaj7':
      return 'min'
    case 'maj7':
    case 'maj13':
      return 'maj7'
    case 'min7':
    case 'min7b5':
    case 'min13':
      return 'min7'
    case '7':
    case '9':
    case '11':
    case '13':
    case '7b5':
    case '7b9':
    case '7sharp9':
      return '7'
    case '7sharp5':
      return 'aug'
    case 'dim':
    case 'dim7':
      return 'dim'
    case 'aug':
      return 'aug'
    case 'sus2':
    case 'sus4':
      return 'sus'
    case '5':
      return 'maj'
  }
}

/**
 * Describe the effect of moving from one chord to another within a key.
 * Returns a structured description with a short label (for compact UI)
 * and a longer, theory-grounded explanation. Falls back to generic
 * interval-based language for moves not in the curated table.
 */
export function describeMove(
  fromRoman: string,
  toRoman: string,
  mode: KeyMode,
): MoveDescription {
  const table = mode === 'major' ? MAJOR_MOVES : MINOR_MOVES
  const key = `${fromRoman}→${toRoman}`
  const curated = table[key]
  if (curated) return curated
  return genericMoveDescription(toRoman)
}

function genericMoveDescription(toRoman: string): MoveDescription {
  if (toRoman.includes('°')) {
    return {
      label: 'To diminished',
      description:
        'Moving toward a diminished chord — diminished chords contain a tritone (the diminished 5th), the most unstable interval in tonal music. The ground shifts because the chord has no resting place of its own; it wants to resolve elsewhere.',
    }
  }
  const hasLower = /[a-z]/.test(toRoman)
  return hasLower
    ? {
        label: 'To minor',
        description: `Moving to ${toRoman} — a minor chord. Minor chords have a minor 3rd (3 semitones from root) rather than a major 3rd (4 semitones). That one-semitone difference is what your ear reads as "inward" or "melancholy"; the compressed interval feels more introspective than open.`,
      }
    : {
        label: 'To major',
        description: `Moving to ${toRoman} — a major chord. Major chords have a major 3rd (4 semitones from root), which your ear perceives as stable and open. No tritone, no leading tone, no unresolved interval — major chords are harmonic resting places.`,
      }
}

/**
 * Describe a chord heard in isolation, with no previous context.
 */
export function describeChord(quality: ChordQuality): ChordDescription {
  const key = reduceFeelKey(quality)
  return (
    STATIC_CHORD_FEEL[key] ?? {
      label: 'Chord',
      description: 'A chord with its own voice — play and listen.',
    }
  )
}
