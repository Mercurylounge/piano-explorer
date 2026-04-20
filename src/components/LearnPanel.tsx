/**
 * Learn panel — guided learning path and quiz mode.
 *
 * Learn tab: click a chord card to start practising it. You find the
 * notes on the keyboard. Hint explains the theory formula, not just
 * the answer. Get it right to mark as practised.
 *
 * Quiz tab: app names a random chord, you find it on the keyboard.
 * Retry button lets you clear and try again after a wrong answer.
 */

import { useCallback, useEffect, useState } from 'react'
import { LEARNING_PATH, randomQuizChord, type LearningChord } from '../music/learningPath'
import { chordPitchClasses } from '../music/chordVoicing'
import { theoryHint } from '../music/theoryHint'
import type { ChordQuality } from '../music/chords'
import type { PitchClass } from '../music/notes'
import {
  loadProgress,
  saveProgress,
  markChordPractised,
  recordQuizAnswer,
  unlockLevel,
  resetProgress,
  type Progress,
} from '../state/progress'
import './LearnPanel.css'

type LearnTab = 'learn' | 'quiz'

type Props = {
  onChordSelect: (root: PitchClass, quality: ChordQuality) => void
  /** The pitch classes the user has clicked on the keyboard. */
  clickedPitchClasses: ReadonlySet<PitchClass>
  /** Resets the clicked keys and browse selection. */
  onClearClicks: () => void
}

export default function LearnPanel({
  onChordSelect,
  clickedPitchClasses,
  onClearClicks,
}: Props) {
  const [tab, setTab] = useState<LearnTab>('learn')
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [selectedLevel, setSelectedLevel] = useState(0)

  // Learn practice state
  const [practiceChord, setPracticeChord] = useState<LearningChord | null>(null)
  const [practiceResult, setPracticeResult] = useState<'correct' | 'wrong' | null>(null)
  const [showingHint, setShowingHint] = useState(false)

  // Quiz state
  const [quizChord, setQuizChord] = useState<LearningChord | null>(null)
  const [quizResult, setQuizResult] = useState<'correct' | 'wrong' | null>(null)
  const [quizChecked, setQuizChecked] = useState(false)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const clearAll = useCallback(() => {
    onClearClicks()
  }, [onClearClicks])

  // Start practising a chord
  const startPractice = useCallback((chord: LearningChord) => {
    clearAll()
    setPracticeChord(chord)
    setPracticeResult(null)
    setShowingHint(false)
  }, [clearAll])

  const checkPractice = useCallback(() => {
    if (!practiceChord) return
    const expected = chordPitchClasses(practiceChord.root, practiceChord.quality)
    const correct =
      clickedPitchClasses.size === expected.size &&
      [...expected].every((pc) => clickedPitchClasses.has(pc))

    setPracticeResult(correct ? 'correct' : 'wrong')
    if (correct) {
      setProgress((prev) => {
        const updated = markChordPractised(prev, practiceChord.symbol)
        const level = LEARNING_PATH[selectedLevel]
        if (level) {
          const allPractised = level.chords.every((c) =>
            updated.practisedChords.includes(c.symbol),
          )
          if (allPractised && selectedLevel < LEARNING_PATH.length - 1) {
            return unlockLevel(updated, selectedLevel + 1)
          }
        }
        return updated
      })
    }
  }, [practiceChord, clickedPitchClasses, selectedLevel])

  // Theory hint — show formula explanation, NOT the keys
  const handleShowHint = useCallback(() => {
    setShowingHint(true)
  }, [])

  // Show answer on keyboard (only after hint)
  const handleShowAnswer = useCallback(() => {
    if (!practiceChord) return
    onChordSelect(practiceChord.root, practiceChord.quality)
  }, [practiceChord, onChordSelect])

  // Retry — clear keys, keep same chord
  const handlePracticeRetry = useCallback(() => {
    clearAll()
    setPracticeResult(null)
  }, [clearAll])

  const exitPractice = useCallback(() => {
    setPracticeChord(null)
    setPracticeResult(null)
    setShowingHint(false)
    clearAll()
  }, [clearAll])

  const startQuiz = useCallback(() => {
    clearAll()
    const chord = randomQuizChord(progress.highestLevel)
    setQuizChord(chord)
    setQuizResult(null)
    setQuizChecked(false)
  }, [progress.highestLevel, clearAll])

  const checkQuizAnswer = useCallback(() => {
    if (!quizChord || quizChecked) return
    const expected = chordPitchClasses(quizChord.root, quizChord.quality)
    const correct =
      clickedPitchClasses.size === expected.size &&
      [...expected].every((pc) => clickedPitchClasses.has(pc))

    setQuizResult(correct ? 'correct' : 'wrong')
    setQuizChecked(true)
    setProgress((prev) => recordQuizAnswer(prev, correct))
  }, [quizChord, clickedPitchClasses, quizChecked])

  // Retry quiz — clear keys, same chord
  const handleQuizRetry = useCallback(() => {
    clearAll()
    setQuizResult(null)
    setQuizChecked(false)
  }, [clearAll])

  const handleReset = useCallback(() => {
    setProgress(resetProgress())
    setSelectedLevel(0)
    setPracticeChord(null)
    setPracticeResult(null)
    setQuizChord(null)
    setQuizResult(null)
    clearAll()
  }, [clearAll])

  // Clear keyboard when switching tabs
  const handleTabChange = useCallback((newTab: LearnTab) => {
    setTab(newTab)
    clearAll()
    setPracticeChord(null)
    setPracticeResult(null)
    setShowingHint(false)
    if (newTab === 'quiz') {
      const chord = randomQuizChord(progress.highestLevel)
      setQuizChord(chord)
      setQuizResult(null)
      setQuizChecked(false)
    }
  }, [clearAll, progress.highestLevel])

  const level = LEARNING_PATH[selectedLevel]

  return (
    <div className="learn-panel">
      {/* Tab bar */}
      <div className="learn-panel__tabs">
        <button
          className={`learn-panel__tab${tab === 'learn' ? ' learn-panel__tab--selected' : ''}`}
          onClick={() => handleTabChange('learn')}
        >
          Learn
        </button>
        <button
          className={`learn-panel__tab${tab === 'quiz' ? ' learn-panel__tab--selected' : ''}`}
          onClick={() => handleTabChange('quiz')}
        >
          Quiz
        </button>
      </div>

      {tab === 'learn' && level && (
        <>
          {/* Level selector */}
          <div className="learn-levels">
            {LEARNING_PATH.map((lvl, i) => {
              const locked = i > progress.highestLevel
              return (
                <button
                  key={i}
                  className={`learn-level-btn${selectedLevel === i ? ' learn-level-btn--selected' : ''}${locked ? ' learn-level-btn--locked' : ''}`}
                  onClick={() => { if (!locked) { setSelectedLevel(i); exitPractice() } }}
                  disabled={locked}
                >
                  {i + 1}. {lvl.name}
                </button>
              )
            })}
          </div>

          {/* Level info */}
          <div className="learn-level-info">
            <div className="learn-level-info__name">{level.name}</div>
            <div className="learn-level-info__description">{level.description}</div>
          </div>

          {/* Practice mode */}
          {practiceChord ? (
            <div className="quiz">
              <div className="quiz__prompt">
                Play: {practiceChord.symbol}
              </div>

              {/* Theory hint — formula explanation */}
              {showingHint && (
                <div className="quiz__hint">
                  {theoryHint(practiceChord.root, practiceChord.quality).split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              )}

              <div className="quiz__result">
                {practiceResult === 'correct' && (
                  <span className="quiz__result--correct">Correct! Chord practised.</span>
                )}
                {practiceResult === 'wrong' && (
                  <span className="quiz__result--wrong">Not quite — try again or check the hint</span>
                )}
              </div>

              <div className="quiz__actions">
                {practiceResult === 'correct' ? (
                  <button className="quiz__btn quiz__btn--primary" onClick={exitPractice}>
                    Done
                  </button>
                ) : (
                  <>
                    <button
                      className="quiz__btn quiz__btn--primary"
                      onClick={checkPractice}
                      disabled={clickedPitchClasses.size === 0}
                    >
                      Check
                    </button>
                    {practiceResult === 'wrong' && (
                      <button className="quiz__btn" onClick={handlePracticeRetry}>
                        Try again
                      </button>
                    )}
                    {!showingHint && (
                      <button className="quiz__btn" onClick={handleShowHint}>
                        Hint
                      </button>
                    )}
                    {showingHint && (
                      <button className="quiz__btn" onClick={handleShowAnswer}>
                        Show on keyboard
                      </button>
                    )}
                  </>
                )}
                <button className="quiz__btn" onClick={exitPractice}>
                  Back
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Chord cards */}
              <div className="learn-chords">
                {level.chords.map((chord) => {
                  const practised = progress.practisedChords.includes(chord.symbol)
                  return (
                    <div
                      key={chord.symbol}
                      className={`learn-chord-card${practised ? ' learn-chord-card--practised' : ''}`}
                      onClick={() => startPractice(chord)}
                    >
                      <div className="learn-chord-card__header">
                        <span className="learn-chord-card__symbol">{chord.symbol}</span>
                        {practised && <span className="learn-chord-card__check">Practised</span>}
                      </div>
                      <div className="learn-chord-card__tip">
                        {practised ? 'Click to practice again' : 'Click to practice'}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Practice progression */}
              <div className="learn-progression">
                <div className="learn-progression__label">Try this progression</div>
                <div className="learn-progression__chords">
                  {level.progression.join(' → ')}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'quiz' && (
        <div className="quiz">
          {quizChord ? (
            <>
              <div className="quiz__prompt">
                Find: {quizChord.symbol}
              </div>
              <div className="quiz__instruction">
                Click the correct keys on the keyboard, then check your answer
              </div>

              <div className="quiz__result">
                {quizResult === 'correct' && (
                  <span className="quiz__result--correct">Correct!</span>
                )}
                {quizResult === 'wrong' && (
                  <span className="quiz__result--wrong">
                    Not quite — try again or show the answer
                  </span>
                )}
              </div>

              <div className="quiz__actions">
                {!quizChecked ? (
                  <button
                    className="quiz__btn quiz__btn--primary"
                    onClick={checkQuizAnswer}
                    disabled={clickedPitchClasses.size === 0}
                  >
                    Check
                  </button>
                ) : quizResult === 'correct' ? (
                  <button
                    className="quiz__btn quiz__btn--primary"
                    onClick={startQuiz}
                  >
                    Next
                  </button>
                ) : (
                  <>
                    <button className="quiz__btn" onClick={handleQuizRetry}>
                      Try again
                    </button>
                    <button
                      className="quiz__btn"
                      onClick={() => onChordSelect(quizChord.root, quizChord.quality)}
                    >
                      Show answer
                    </button>
                    <button
                      className="quiz__btn quiz__btn--primary"
                      onClick={startQuiz}
                    >
                      Next
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <button className="quiz__btn quiz__btn--primary" onClick={startQuiz}>
              Start Quiz
            </button>
          )}

          <div className="quiz__score">
            {progress.quizTotal > 0 && (
              <>Score: {progress.quizCorrect}/{progress.quizTotal} ({Math.round((progress.quizCorrect / progress.quizTotal) * 100)}%)</>
            )}
          </div>
        </div>
      )}

      {/* Progress stats */}
      <div className="learn-stats">
        <div className="learn-stat">
          <div className="learn-stat__value">{progress.practisedChords.length}</div>
          <div className="learn-stat__label">Chords learned</div>
        </div>
        <div className="learn-stat">
          <div className="learn-stat__value">{progress.highestLevel + 1}/{LEARNING_PATH.length}</div>
          <div className="learn-stat__label">Levels unlocked</div>
        </div>
        <div className="learn-stat">
          <div className="learn-stat__value">{progress.quizCorrect}</div>
          <div className="learn-stat__label">Quiz correct</div>
        </div>
        <div className="learn-stat">
          <button className="quiz__btn" onClick={handleReset} style={{ fontSize: 11, padding: '4px 10px' }}>
            Reset progress
          </button>
        </div>
      </div>
    </div>
  )
}
