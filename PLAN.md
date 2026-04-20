# Piano Explorer — Development Plan

## Completed Phases

- [x] **Phase 1** — Project scaffold (Vite + React 19 + TypeScript strict), music engine copied from chord-explorer (notes, chords, keys, feel, progressions, progression analysis, display), 162 tests passing
- [x] **Phase 2** — Piano keyboard UI (3 octaves C3–B5, true-to-life styling, key highlighting, responsive)
- [x] **Phase 3** — Chord browser (root picker, quality picker with beginner/all toggle, chord readout, root note in orange, single-octave highlighting)
- [x] **Phase 4** — Audio playback (real Salamander piano samples via Tone.js, play/arpeggio/auto-play, volume control, click keys for individual notes)
- [x] **Phase 5** — Inversions + fingering (root/1st/2nd/3rd inversion, finger numbers 1-5, left/right hand toggle)
- [x] **Phase 6** — Interactive keyboard mode (Browse/Explore toggle, click keys to build chords, chord identification with alternate matches)
- [x] **Phase 7** — Suggestions + progressions (suggestion tree with full theory + emotional descriptions, progression history with undo/play/clear, pattern matching, character analysis, octave picker, explore mode add-to-progression with accurate voicing)

## Upcoming

- [ ] **Phase 8** — Learning features (guided path, quiz mode, progressive difficulty, progress tracking)
- [ ] **Phase 9** — Polish, save/export, PWA + deploy (localStorage, JSON export, offline support, GitHub Pages)

## Future Ideas

- More named progression patterns
- Richer emotional analysis
- Chord search — type a chord name to jump to it
- Import progressions from JSON
- Scale visualization on the keyboard
- Two-hand mode (left hand + right hand simultaneously)

## Stats

- 193 tests passing
- 29 chord qualities, 18 named progression patterns, 50+ curated move descriptions
- Real Salamander Grand Piano samples
- Zero external music libraries (Tone.js for audio only)
