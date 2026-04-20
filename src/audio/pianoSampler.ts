/**
 * Piano audio engine — real piano samples via Tone.js.
 *
 * Uses the Salamander Grand Piano samples hosted on a CDN. Tone.js's
 * Sampler only needs a sparse set of recorded notes (roughly one per
 * major third) and pitch-shifts to fill the gaps, keeping download
 * size small (~2MB) while sounding like a real piano.
 *
 * The sampler is created lazily on first user interaction (required
 * by browser autoplay policies — AudioContext can't start without a
 * user gesture).
 */

import * as Tone from 'tone'
import type { Note } from '../music/notes'
import { formatPitchClass } from '../music/notes'

const SAMPLE_BASE_URL =
  'https://tonejs.github.io/audio/salamander/'

/**
 * Sparse sample map — Tone.js interpolates between these.
 * Keys are note names (e.g. "C4"), values are filenames.
 * Covering C2–C7 gives good quality across our 3-octave range.
 */
const SAMPLE_MAP: Record<string, string> = {
  A0: 'A0.mp3',
  C1: 'C1.mp3',
  'D#1': 'Ds1.mp3',
  'F#1': 'Fs1.mp3',
  A1: 'A1.mp3',
  C2: 'C2.mp3',
  'D#2': 'Ds2.mp3',
  'F#2': 'Fs2.mp3',
  A2: 'A2.mp3',
  C3: 'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
  'D#5': 'Ds5.mp3',
  'F#5': 'Fs5.mp3',
  A5: 'A5.mp3',
  C6: 'C6.mp3',
  'D#6': 'Ds6.mp3',
  'F#6': 'Fs6.mp3',
  A6: 'A6.mp3',
  C7: 'C7.mp3',
}

let sampler: Tone.Sampler | null = null
let isLoaded = false
let loadPromise: Promise<void> | null = null

/**
 * Initialize the piano sampler. Must be called from a user gesture
 * (click/tap) to satisfy browser autoplay policies. Returns a promise
 * that resolves when samples are loaded and ready to play.
 */
export async function initPiano(): Promise<void> {
  if (isLoaded) return
  if (loadPromise) return loadPromise

  loadPromise = new Promise<void>((resolve) => {
    sampler = new Tone.Sampler({
      urls: SAMPLE_MAP,
      baseUrl: SAMPLE_BASE_URL,
      release: 1,
      onload: () => {
        isLoaded = true
        resolve()
      },
    }).toDestination()
  })

  await Tone.start()
  return loadPromise
}

/** Whether the sampler has finished loading. */
export function isPianoReady(): boolean {
  return isLoaded
}

/**
 * Format a Note into the string Tone.js expects: "C4", "F#3", etc.
 */
function noteToToneName(note: Note): string {
  return `${formatPitchClass(note.pitchClass)}${note.octave}`
}

/**
 * Play a single note. Duration is in seconds (default 0.8s).
 * Silently does nothing if the sampler isn't loaded yet.
 */
export function playNote(note: Note, duration: number = 0.8): void {
  if (!sampler || !isLoaded) return
  const name = noteToToneName(note)
  sampler.triggerAttackRelease(name, duration)
}

/**
 * Play multiple notes simultaneously (a chord).
 */
export function playChord(notes: readonly Note[], duration: number = 1.2): void {
  if (!sampler || !isLoaded) return
  const names = notes.map(noteToToneName)
  sampler.triggerAttackRelease(names, duration)
}

/**
 * Play notes one at a time with a delay between each (arpeggio).
 * Returns a promise that resolves when all notes have been triggered.
 */
export function playArpeggio(
  notes: readonly Note[],
  noteDuration: number = 0.6,
  delayBetween: number = 0.15,
): void {
  if (!sampler || !isLoaded) return
  const now = Tone.now()
  notes.forEach((note, i) => {
    const name = noteToToneName(note)
    sampler!.triggerAttackRelease(name, noteDuration, now + i * delayBetween)
  })
}

/**
 * Play a sequence of chords with a delay between each.
 * Each chord is an array of notes played simultaneously.
 * Used for playing back a progression.
 */
export function playChordSequence(
  chords: readonly (readonly Note[])[],
  chordDuration: number = 1.0,
  delayBetween: number = 1.2,
): void {
  if (!sampler || !isLoaded) return
  const now = Tone.now()
  chords.forEach((chord, i) => {
    const names = chord.map(noteToToneName)
    sampler!.triggerAttackRelease(names, chordDuration, now + i * delayBetween)
  })
}

/**
 * Set the master volume. Value in decibels (-60 to 0).
 */
export function setVolume(db: number): void {
  if (sampler) {
    sampler.volume.value = db
  }
}
