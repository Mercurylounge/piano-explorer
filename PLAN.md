# Piano Explorer — Development Plan

## Completed Phases

- [x] **Phase 1** — Project scaffold (Vite + React 19 + TypeScript strict), music engine from chord-explorer
- [x] **Phase 2** — Piano keyboard UI (3 octaves C3–B5, true-to-life styling, responsive)
- [x] **Phase 3** — Chord browser (root/quality picker, beginner/all toggle, root in orange, single-octave highlighting)
- [x] **Phase 4** — Audio playback (real Salamander piano samples via Tone.js, play/arpeggio/auto-play, volume)
- [x] **Phase 5** — Inversions + fingering (root/1st/2nd/3rd inversion, finger numbers 1-5, left/right hand)
- [x] **Phase 6** — Interactive keyboard mode (Browse/Explore toggle, chord identification)
- [x] **Phase 7** — Suggestions + progressions (theory descriptions, progression history with undo/play/clear, pattern matching, character analysis, octave picker, explore mode add-to-progression)
- [x] **Phase 8** — Learning features (6-level guided path, practice mode requiring manual input, theory-based hints, quiz with retry, localStorage progress tracking)
- [x] **Phase 9** — Polish, save/export, PWA + deploy (save/load/delete progressions, clipboard copy, JSON download, PWA manifest + service worker, GitHub Pages deployment)

## Deployment

- **GitHub repo:** Mercurylounge/piano-explorer (public)
- **Live URL:** https://mercurylounge.github.io/piano-explorer/
- **How to redeploy:** `npm run build && npx gh-pages -d dist`
- **Vite base:** `/piano-explorer/` (set in vite.config.ts for GitHub Pages subdirectory)

## Future Ideas

- More named progression patterns
- Richer emotional analysis
- Chord search — type a chord name to jump to it
- Import progressions from JSON
- Scale visualization on the keyboard
- Two-hand mode (left hand + right hand simultaneously)
- MIDI keyboard input
- More learning levels (extended chords, jazz voicings)

## Stats

- 193 tests passing
- 29 chord qualities, 18 named progression patterns, 50+ curated move descriptions
- 6 learning levels, quiz mode with progress tracking
- Real Salamander Grand Piano samples
- Zero external music libraries (Tone.js for audio only)
