/**
 * Audio controls — play chord, arpeggiate, volume slider.
 *
 * Initializes the piano sampler on first interaction (browser
 * autoplay policy requires a user gesture before audio can start).
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  initPiano,
  isPianoReady,
  playChord,
  playArpeggio,
  setVolume,
} from '../audio/pianoSampler'
import type { Note } from '../music/notes'
import './AudioControls.css'

type Props = {
  /** The notes to play (current chord voicing with octaves). */
  chordNotes: readonly Note[]
  /** Whether auto-play is enabled (play chord on selection change). */
  autoPlay: boolean
  onAutoPlayToggle: () => void
}

export default function AudioControls({
  chordNotes,
  autoPlay,
  onAutoPlayToggle,
}: Props) {
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(isPianoReady())
  const [volume, setVolumeState] = useState(75)
  const prevChordRef = useRef<string>('')

  const ensureReady = useCallback(async () => {
    if (isPianoReady()) {
      setReady(true)
      return true
    }
    setLoading(true)
    await initPiano()
    setReady(true)
    setLoading(false)
    return true
  }, [])

  // Auto-play when chord changes
  useEffect(() => {
    if (!autoPlay || chordNotes.length === 0) return
    const key = chordNotes.map((n) => `${n.pitchClass}:${n.octave}`).join(',')
    if (key === prevChordRef.current) return
    prevChordRef.current = key

    if (isPianoReady()) {
      playChord(chordNotes)
    }
  }, [chordNotes, autoPlay])

  const handlePlayChord = async () => {
    if (chordNotes.length === 0) return
    await ensureReady()
    playChord(chordNotes)
  }

  const handlePlayArpeggio = async () => {
    if (chordNotes.length === 0) return
    await ensureReady()
    playArpeggio(chordNotes)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value)
    setVolumeState(val)
    // Convert 0-100 to -40..0 dB (log scale feel)
    const db = val === 0 ? -Infinity : -40 + (val / 100) * 40
    setVolume(db)
  }

  const hasChord = chordNotes.length > 0

  return (
    <div className="audio-controls">
      <button
        className="audio-controls__btn"
        onClick={handlePlayChord}
        disabled={!hasChord}
      >
        Play
      </button>
      <button
        className="audio-controls__btn"
        onClick={handlePlayArpeggio}
        disabled={!hasChord}
      >
        Arpeggio
      </button>
      <button
        className={`audio-controls__btn${autoPlay ? ' audio-controls__btn--active' : ''}`}
        onClick={async () => {
          await ensureReady()
          onAutoPlayToggle()
        }}
      >
        Auto
      </button>
      <div className="audio-controls__volume">
        <span className="audio-controls__volume-label">Vol</span>
        <input
          type="range"
          className="audio-controls__volume-slider"
          min={0}
          max={100}
          value={volume}
          onChange={handleVolumeChange}
        />
      </div>
      {loading && (
        <span className="audio-controls__status">Loading samples...</span>
      )}
      {!ready && !loading && (
        <span className="audio-controls__status">Click Play to load</span>
      )}
    </div>
  )
}
