/**
 * Explore mode readout — shows chord identification results
 * from the notes the user has clicked on the keyboard.
 * Includes an "Add to progression" button when a chord is identified.
 */

import { identifyChord, type ChordMatch, type ChordQuality } from '../music/chords'
import { formatPitchClass, type PitchClass } from '../music/notes'
import { describeChord } from '../music/feel'
import './ExploreReadout.css'

type Props = {
  selectedPitchClasses: ReadonlySet<PitchClass>
  onClear: () => void
  onAddToProgression: (root: PitchClass, quality: ChordQuality) => void
}

export default function ExploreReadout({
  selectedPitchClasses,
  onClear,
  onAddToProgression,
}: Props) {
  if (selectedPitchClasses.size === 0) {
    return (
      <div className="explore-readout">
        <div className="explore-readout__empty">
          Click keys on the keyboard to build a chord
        </div>
      </div>
    )
  }

  const noteNames = [...selectedPitchClasses].map((pc) => formatPitchClass(pc))
  const matches: ChordMatch[] = identifyChord(selectedPitchClasses)

  const primaryMatch = matches[0]
  const secondaryMatches = matches.slice(1, 3)
  const chordFeel = primaryMatch ? describeChord(primaryMatch.formula.quality) : null

  return (
    <div className="explore-readout">
      <div className="explore-readout__notes">
        Notes: {noteNames.join(' — ')}
      </div>

      {matches.length === 0 ? (
        <div className="explore-readout__empty" style={{ marginTop: 8 }}>
          {selectedPitchClasses.size < 2
            ? 'Add more notes to identify a chord'
            : 'No matching chord found'}
        </div>
      ) : (
        <div className="explore-readout__matches">
          {primaryMatch && (
            <>
              <div className="explore-readout__match">
                {primaryMatch.symbol} — {primaryMatch.name}
              </div>
              {primaryMatch.confidence === 'partial' && (
                <div className="explore-readout__confidence">partial match</div>
              )}
              {chordFeel && (
                <div style={{ fontSize: 13, color: '#888', maxWidth: 600, lineHeight: 1.5, marginTop: 4 }}>
                  {chordFeel.description}
                </div>
              )}
            </>
          )}
          {secondaryMatches.map((match, i) => (
            <div key={i} className="explore-readout__match--secondary">
              also: {match.symbol} ({match.name})
              {match.confidence === 'partial' && ' — partial'}
            </div>
          ))}
        </div>
      )}

      <div className="explore-readout__actions">
        {primaryMatch && (
          <button
            className="explore-readout__add-btn"
            onClick={() => onAddToProgression(primaryMatch.root, primaryMatch.formula.quality)}
          >
            Add {primaryMatch.symbol} to progression
          </button>
        )}
        <button className="explore-readout__clear" onClick={onClear}>
          Clear
        </button>
      </div>
    </div>
  )
}
