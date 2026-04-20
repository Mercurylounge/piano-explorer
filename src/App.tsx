import PianoKeyboard from './components/PianoKeyboard'
import type { PianoKey } from './music/piano'
import { formatPitchClass } from './music/notes'
import './App.css'

function App() {
  const handleKeyClick = (key: PianoKey) => {
    console.log(`Clicked: ${formatPitchClass(key.note.pitchClass)}${key.note.octave}`)
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Piano Explorer</h1>
        <p>Learn chords, hear them, understand them</p>
      </header>

      <div className="app__keyboard-wrapper">
        <PianoKeyboard onKeyClick={handleKeyClick} />
      </div>
    </div>
  )
}

export default App
