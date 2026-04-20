/**
 * Saved progressions — save, load, copy, download, delete.
 */

import { useCallback, useEffect, useState } from 'react'
import type { RememberedChord } from '../state/AppState'
import {
  loadSavedProgressions,
  saveProgression,
  deleteProgression,
  progressionToClipboardText,
  progressionToJson,
  downloadJson,
  type SavedProgression,
} from '../state/savedProgressions'
import './SavedProgressions.css'

type Props = {
  currentProgression: readonly RememberedChord[]
  onLoad: (chords: readonly RememberedChord[]) => void
}

export default function SavedProgressions({
  currentProgression,
  onLoad,
}: Props) {
  const [saved, setSaved] = useState<SavedProgression[]>([])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    setSaved(loadSavedProgressions())
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }, [])

  const handleSave = useCallback(() => {
    if (!saveName.trim() || currentProgression.length === 0) return
    saveProgression(saveName.trim(), currentProgression)
    setSaved(loadSavedProgressions())
    setSaveName('')
    setShowSaveDialog(false)
    showToast('Saved!')
  }, [saveName, currentProgression, showToast])

  const handleDelete = useCallback((id: string) => {
    deleteProgression(id)
    setSaved(loadSavedProgressions())
  }, [])

  const handleCopy = useCallback(async (chords: readonly RememberedChord[]) => {
    const text = progressionToClipboardText(chords)
    await navigator.clipboard.writeText(text)
    showToast('Copied!')
  }, [showToast])

  const handleDownload = useCallback((name: string, chords: readonly RememberedChord[]) => {
    const json = progressionToJson(name, chords)
    const filename = `${name.replace(/[^a-zA-Z0-9]/g, '-')}.json`
    downloadJson(filename, json)
  }, [])

  const hasProgression = currentProgression.length > 0

  return (
    <div className="saved-progressions">
      <div className="saved-progressions__header">
        <span className="saved-progressions__title">Saved Progressions</span>
        <div className="saved-progressions__actions">
          {hasProgression && (
            <>
              <button
                className="saved-progressions__btn saved-progressions__btn--primary"
                onClick={() => setShowSaveDialog(!showSaveDialog)}
              >
                Save
              </button>
              <button
                className="saved-progressions__btn"
                onClick={() => handleCopy(currentProgression)}
              >
                Copy
              </button>
              <button
                className="saved-progressions__btn"
                onClick={() => handleDownload('progression', currentProgression)}
              >
                Download
              </button>
            </>
          )}
          {toast && <span className="saved-progressions__toast">{toast}</span>}
        </div>
      </div>

      {showSaveDialog && (
        <div className="save-dialog">
          <input
            className="save-dialog__input"
            type="text"
            placeholder="Progression name..."
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            autoFocus
          />
          <button className="saved-progressions__btn saved-progressions__btn--primary" onClick={handleSave}>
            Save
          </button>
          <button className="saved-progressions__btn" onClick={() => setShowSaveDialog(false)}>
            Cancel
          </button>
        </div>
      )}

      <div className="saved-progressions__list">
        {saved.length === 0 ? (
          <div className="saved-progressions__empty">
            No saved progressions yet
          </div>
        ) : (
          saved.map((prog) => (
            <div key={prog.id} className="saved-progression-item">
              <div
                className="saved-progression-item__info"
                onClick={() => onLoad(prog.chords)}
              >
                <div className="saved-progression-item__name">{prog.name}</div>
                <div className="saved-progression-item__chords">
                  {prog.chords.map((c) => c.symbol).join(' → ')}
                </div>
              </div>
              <div className="saved-progression-item__actions">
                <button
                  className="saved-progression-item__btn"
                  onClick={() => handleCopy(prog.chords)}
                >
                  Copy
                </button>
                <button
                  className="saved-progression-item__btn"
                  onClick={() => handleDownload(prog.name, prog.chords)}
                >
                  JSON
                </button>
                <button
                  className="saved-progression-item__btn saved-progression-item__btn--delete"
                  onClick={() => handleDelete(prog.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
