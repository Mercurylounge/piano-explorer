/**
 * Progress tracking — persisted in localStorage.
 *
 * Tracks which chords the user has practised and their quiz score.
 */

const STORAGE_KEY = 'piano-explorer-progress'

export type Progress = {
  /** Chord symbols the user has practised (clicked through in learn mode). */
  practisedChords: string[]
  /** Number of correct quiz answers. */
  quizCorrect: number
  /** Number of total quiz attempts. */
  quizTotal: number
  /** Highest level unlocked (0-indexed). */
  highestLevel: number
}

function defaultProgress(): Progress {
  return {
    practisedChords: [],
    quizCorrect: 0,
    quizTotal: 0,
    highestLevel: 0,
  }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress()
    return { ...defaultProgress(), ...JSON.parse(raw) }
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // localStorage may be unavailable
  }
}

export function markChordPractised(progress: Progress, symbol: string): Progress {
  if (progress.practisedChords.includes(symbol)) return progress
  return { ...progress, practisedChords: [...progress.practisedChords, symbol] }
}

export function recordQuizAnswer(progress: Progress, correct: boolean): Progress {
  return {
    ...progress,
    quizCorrect: progress.quizCorrect + (correct ? 1 : 0),
    quizTotal: progress.quizTotal + 1,
  }
}

export function unlockLevel(progress: Progress, level: number): Progress {
  if (level <= progress.highestLevel) return progress
  return { ...progress, highestLevel: level }
}

export function resetProgress(): Progress {
  const fresh = defaultProgress()
  saveProgress(fresh)
  return fresh
}
