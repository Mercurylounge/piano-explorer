# Piano Explorer

Interactive piano chord learning app — React 19 + TypeScript strict + Vite + Vitest.

## Project conventions

- **Vibe-coding mode**: user directs and reviews, Claude writes the code.
- **Music engine** (`src/music/`) is pure TypeScript with no React — fully Vitest-tested, no external music libraries. Shared lineage with chord-explorer.
- **React UI** (`src/components/`) uses Context + `useReducer` for state.
- Tests colocated next to source files.
- TypeScript strict with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
- Theory descriptions lead with the **mechanism** (leading tone, tritone, voice leading) and let the emotional effect follow.
- Minimize decisions asked of the user — pick sensible defaults, only escalate choices that meaningfully change the product.
- Piano UI should look true-to-life: realistic key proportions, raised black keys, proper shadows.
- Audio uses real piano samples (not synthesized tones).

## Plans and progress

- **Always save accepted plans to `PLAN.md`** in the project root. When a plan is agreed upon, write it to the file immediately — do not rely on conversation memory alone.
- **Update `PLAN.md`** when phases are completed (mark them done) or when the plan changes.
- The current plan and phase history live in `PLAN.md` — read it at the start of any session that continues this project.

## Scripts

- `npm run dev` — start dev server
- `npm test` — run Vitest
- `npm run typecheck` — TypeScript type checking
- `npm run build` — production build
