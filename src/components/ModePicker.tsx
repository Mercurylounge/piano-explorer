import './ModePicker.css'

export type AppMode = 'browse' | 'explore' | 'learn'

type Props = {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
}

export default function ModePicker({ mode, onModeChange }: Props) {
  return (
    <div className="mode-picker">
      <span className="mode-picker__label">Mode</span>
      <button
        className={`mode-picker__btn${mode === 'browse' ? ' mode-picker__btn--selected' : ''}`}
        onClick={() => onModeChange('browse')}
      >
        Browse
      </button>
      <button
        className={`mode-picker__btn${mode === 'explore' ? ' mode-picker__btn--selected' : ''}`}
        onClick={() => onModeChange('explore')}
      >
        Explore
      </button>
      <button
        className={`mode-picker__btn${mode === 'learn' ? ' mode-picker__btn--selected' : ''}`}
        onClick={() => onModeChange('learn')}
      >
        Learn
      </button>
    </div>
  )
}
