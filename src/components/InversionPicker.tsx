/**
 * Inversion and hand picker — lets the user switch between root
 * position and inversions, and toggle left/right hand fingering.
 */

import type { InversionName } from '../music/inversions'
import type { Hand } from '../music/fingering'
import './InversionPicker.css'

type Props = {
  availableInversions: readonly InversionName[]
  selectedInversion: InversionName
  onInversionChange: (inv: InversionName) => void
  selectedHand: Hand
  onHandChange: (hand: Hand) => void
}

const INVERSION_LABELS: Record<InversionName, string> = {
  root: 'Root',
  '1st': '1st',
  '2nd': '2nd',
  '3rd': '3rd',
}

export default function InversionPicker({
  availableInversions,
  selectedInversion,
  onInversionChange,
  selectedHand,
  onHandChange,
}: Props) {
  return (
    <div className="inversion-picker">
      <div className="inversion-picker__group">
        <span className="inversion-picker__label">Position</span>
        {availableInversions.map((inv) => (
          <button
            key={inv}
            className={`inversion-picker__btn${selectedInversion === inv ? ' inversion-picker__btn--selected' : ''}`}
            onClick={() => onInversionChange(inv)}
          >
            {INVERSION_LABELS[inv]}
          </button>
        ))}
      </div>

      <div className="inversion-picker__group">
        <span className="inversion-picker__label">Hand</span>
        <button
          className={`inversion-picker__btn${selectedHand === 'right' ? ' inversion-picker__btn--selected' : ''}`}
          onClick={() => onHandChange('right')}
        >
          Right
        </button>
        <button
          className={`inversion-picker__btn${selectedHand === 'left' ? ' inversion-picker__btn--selected' : ''}`}
          onClick={() => onHandChange('left')}
        >
          Left
        </button>
      </div>
    </div>
  )
}
