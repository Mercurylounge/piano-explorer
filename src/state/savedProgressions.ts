/**
 * Saved progressions — localStorage CRUD.
 *
 * Users can save their chord progressions with a name, load them
 * back, copy to clipboard, or download as JSON.
 */

import type { RememberedChord } from './AppState'

const STORAGE_KEY = 'piano-explorer-saved-progressions'

export type SavedProgression = {
  readonly id: string
  readonly name: string
  readonly chords: readonly RememberedChord[]
  readonly createdAt: string
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function loadSavedProgressions(): SavedProgression[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function persist(progressions: SavedProgression[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressions))
  } catch {
    // localStorage may be unavailable
  }
}

export function saveProgression(
  name: string,
  chords: readonly RememberedChord[],
): SavedProgression {
  const progression: SavedProgression = {
    id: generateId(),
    name,
    chords,
    createdAt: new Date().toISOString(),
  }
  const all = loadSavedProgressions()
  all.push(progression)
  persist(all)
  return progression
}

export function deleteProgression(id: string): void {
  const all = loadSavedProgressions().filter((p) => p.id !== id)
  persist(all)
}

export function progressionToClipboardText(
  chords: readonly RememberedChord[],
): string {
  return chords.map((c) => c.symbol).join(' → ')
}

export function progressionToJson(
  name: string,
  chords: readonly RememberedChord[],
): string {
  return JSON.stringify(
    {
      name,
      chords: chords.map((c) => ({
        root: c.root,
        quality: c.quality,
        symbol: c.symbol,
        name: c.name,
      })),
    },
    null,
    2,
  )
}

export function downloadJson(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
