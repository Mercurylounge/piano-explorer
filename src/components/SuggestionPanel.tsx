/**
 * Suggestion panel — shows progression history, pattern matches,
 * "what to play next" suggestions, and character analysis.
 *
 * The user adds chords to a progression by clicking "Add to progression"
 * while in Browse mode. The panel then shows:
 * - The progression so far (with Roman numerals)
 * - Any named patterns detected (e.g. "I-V-vi-IV")
 * - Character analysis (for 3+ chords)
 * - Suggested next chords with full theory + emotional descriptions
 */

import { useMemo } from 'react'
import type { RememberedChord } from '../state/AppState'
import { analyzeProgression } from '../music/progressionAnalysis'
import { suggestNext } from '../music/progressions'
import type { Suggestion } from '../music/progressions'
import { CHORD_FORMULAS, type ChordQuality } from '../music/chords'
import type { PitchClass } from '../music/notes'
import { formatChordSymbol } from '../music/display'
import './SuggestionPanel.css'

type Props = {
  progression: readonly RememberedChord[]
  onChordSelect: (root: PitchClass, quality: ChordQuality) => void
  onClearProgression: () => void
  onUndoLast: () => void
  onPlayProgression: () => void
}

export default function SuggestionPanel({
  progression,
  onChordSelect,
  onClearProgression,
  onUndoLast,
  onPlayProgression,
}: Props) {
  const analysis = useMemo(
    () => analyzeProgression(progression),
    [progression],
  )

  // Generate suggestions based on the last chord in the progression
  const suggestions: Suggestion[] = useMemo(() => {
    if (progression.length === 0) return []
    const lastChord = progression[progression.length - 1]!
    const formula = CHORD_FORMULAS.find((f) => f.quality === lastChord.quality)
    if (!formula) return []

    return suggestNext(
      {
        root: lastChord.root,
        formula,
        symbol: lastChord.symbol,
        name: lastChord.name,
        confidence: 'exact',
        missingIntervals: [],
      },
      analysis.key,
    )
  }, [progression, analysis.key])

  return (
    <div className="suggestion-panel">
      {/* Progression history */}
      <div className="suggestion-panel__header">Progression</div>
      <div className="progression-history">
        {progression.length === 0 ? (
          <span className="progression-history__empty">
            Add chords to build a progression
          </span>
        ) : (
          <>
            {progression.map((chord, i) => (
              <span key={i} style={{ display: 'contents' }}>
                {i > 0 && <span className="progression-history__arrow">&rarr;</span>}
                <span className="progression-history__chord">
                  <span className="progression-history__symbol">
                    {analysis.key
                      ? formatChordSymbol(chord.root, chord.quality, analysis.key)
                      : chord.symbol}
                  </span>
                  {analysis.romans[i] && (
                    <span className="progression-history__roman">
                      {analysis.romans[i]}
                    </span>
                  )}
                </span>
              </span>
            ))}
            <div className="progression-history__actions">
              <button
                className="progression-history__action-btn"
                onClick={onPlayProgression}
                title="Play progression"
              >
                Play
              </button>
              <button
                className="progression-history__action-btn"
                onClick={onUndoLast}
                title="Remove last chord"
              >
                Undo
              </button>
              <button
                className="progression-history__action-btn"
                onClick={onClearProgression}
                title="Clear all"
              >
                Clear
              </button>
            </div>
          </>
        )}
      </div>

      {/* Pattern matches */}
      {analysis.patterns.length > 0 && (
        <div className="progression-patterns">
          {analysis.patterns.map((pattern, i) => (
            <div key={i} className="progression-pattern">
              <div className="progression-pattern__name">
                {pattern.name}
              </div>
              <div className="progression-pattern__description">
                {pattern.description}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Character analysis (3+ chords) */}
      {analysis.critique && (
        <div className="progression-character">
          <div className="progression-character__title">Character</div>
          <div className="progression-character__summary">
            {analysis.critique.summary}
          </div>
          <div className="progression-character__emotional">
            {analysis.critique.emotionalSummary}
          </div>
          {analysis.critique.observations.map((obs, i) => (
            <div key={i} className="progression-character__observation">
              {obs}
            </div>
          ))}
        </div>
      )}

      {/* Suggestions with full descriptions */}
      {suggestions.length > 0 && (
        <>
          <div className="suggestion-panel__header">Try next</div>
          <div className="suggestions-grid">
            {suggestions.map((suggestion, i) => (
              <div
                key={i}
                className="suggestion-card"
                onClick={() => onChordSelect(suggestion.root, suggestion.quality)}
              >
                <div className="suggestion-card__header">
                  <span className="suggestion-card__symbol">
                    {suggestion.symbol}
                  </span>
                  <span className="suggestion-card__roman">
                    {suggestion.roman}
                  </span>
                </div>
                <div className="suggestion-card__label">
                  {suggestion.move.label}
                </div>
                <div className="suggestion-card__description">
                  {suggestion.move.description}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
