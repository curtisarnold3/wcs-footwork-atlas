# SLOT — The West Coast Swing Visual Footwork Atlas

An interactive, overhead footwork atlas for West Coast Swing. You see every count of every pattern from directly above: anatomical left and right footprints, which foot carries weight, which way each dancer faces and turns, travel paths, and the hand connection. Leader and follower are always shown as separate roles; the app never assumes one is the mirror of the other.

> **A study aid, not a teacher.** Every pattern was encoded from published sources, using one documented convention per pattern. No pattern has been reviewed by a human instructor yet, and none is marked *Instructor-reviewed*. Automated checks prove the data is internally consistent. **They do not prove the dance instruction is correct.**

## Features

- **Learn.** Level 0 (reading the floor) and Level 1 (footwork fundamentals) lessons, each with an interactive drill.
- **Pattern Library.** 20 patterns with filters, search and mini path previews:
  - 7 foundation drills.
  - 7 core Level 2 patterns: Sugar Push, Left Side Pass, Underarm Turn, Right Side Pass, Sugar Tuck, Basic Whip.
  - 6 Level 3 Draft variations.
- **Pattern pages** have these sections:
  - Overview and simplified geometry.
  - Interactive footwork player.
  - Per-role count tables; clicking a count moves the floor to it.
  - Connection timeline.
  - Common mistakes (only where a source states them).
  - Drills.
  - Printable leader, follower and combined sheets, plus a contact sheet of every count.
  - Sources, the chosen convention, open uncertainties and the validation report.
- **Player.**
  - Roles: both / leader / follower. Switching keeps the current count.
  - Modes: animate / step / trail / path.
  - Four orientations, all rotation only and never mirrored.
  - Zoom, pan and full screen.
  - Tempo 40–140 BPM plus slow motion. Loop the whole pattern or a selected range.
  - Web Audio metronome with subdivisions and spoken counts.
  - Full keyboard control.
- **Practice Studio.**
  - Playlists with a repetition count, count-in and big touch controls.
  - A count readable from across a room.
  - Spoken transition announcements, screen wake lock, session timer and practice history.
- **Pattern Builder.** Chains patterns on one continuous beat using a rigid transform. Incompatible transitions are flagged in red, not hidden. Also offers a seeded random compatible sequence and preset combinations.
- **Beyond the Footprints (full body).** Articulated stick figures for both roles, drawn from the same footwork data on the same clock, for Starter Step, Sugar Push, Left Side Pass, Right Side Pass / Underarm Turn, Sugar Tuck and Basic Whip:
  - views: footprints, overhead figures, front, side, interactive 3D (presets, orbit, follow modes), combined, hands focus and synchronized split screen;
  - hand-connection engine (which hands, when, how high; connect / raise / lower / release events) with qualitative compression and stretch;
  - body-part isolation, follow-the-hand paths, trails and ghosts;
  - count-by-count body instructions per role, a hand explorer (`/patterns/:id/hands`) and printable full-body contact sheets (`/patterns/:id/body-sheet`);
  - curriculum modules 01–08 at `/beyond`;
  - Practice Studio body views with partner display and spoken body cues; Builder chains carry body tracks and flag hand-hold mismatches.
  Every layer is marked Documented, Representative or Unresolved; none is instructor-reviewed.
- **Favorites, Reference and About.** Favorites and history, a glossary and quick reference, and the full source list.
- **Accessibility.**
  - Dark (default), light and high-contrast themes; text size and reduced motion settings.
  - Roles are told apart by pattern as well as colour: leader prints are hatched with a square heel, follower prints are dotted with a round heel.
  - Screen-reader text for every movement.
  - Responsive from 320 px phones to desktop, in portrait and landscape.
- **Privacy.** No backend and no accounts. Everything is stored in `localStorage` under `slot.v1.*`.

## Running it

```bash
npm install
```

```bash
npm run dev          # http://localhost:5193
```

```bash
npm run validate     # typecheck + unit/data tests
```

```bash
npm run test:e2e     # builds, serves on :4193, runs Playwright in system Chrome
```

```bash
npm run build        # production build into dist/
```

Contact sheets for visual review (needs the dev server running):

```bash
node scripts/contact-sheets.mjs            # every pattern → contact-sheets/
```

## Deploying

`vercel.json` is set up for a static Vite SPA: build `npm run build`, output `dist/`, an SPA rewrite and immutable caching for `/assets`. No environment variables are needed. **Nothing has been pushed or deployed.**

## Documentation

| Doc | What it covers |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | Data model, engine, rendering, timing |
| [docs/choreography-validation.md](docs/choreography-validation.md) | Per-pattern sources, convention, uncertainties, status |
| [docs/full-body-choreography-validation.md](docs/full-body-choreography-validation.md) | Full-body layer: per-pattern conventions, keyframes, hand events, uncertainties, checks |
| [docs/full-body-research-notes.md](docs/full-body-research-notes.md) | Upper-body and connection research with source keys |
| [docs/research-notes.md](docs/research-notes.md) | Raw research with source keys |
| [docs/critique-log.md](docs/critique-log.md) | Sugar Push seven-viewpoint critiques (footwork, then full body) and the fixes |
| [docs/testing-report.md](docs/testing-report.md) | What is tested and what is not |
| [docs/known-limitations.md](docs/known-limitations.md) | Known gaps |
| [docs/instructor-review-guide.md](docs/instructor-review-guide.md) | How a qualified instructor can review and promote patterns |
| [docs/future-recommendations.md](docs/future-recommendations.md) | Next steps |

## Stack

React 18, React Router 6, TypeScript (strict), Vite, hand-written SVG and CSS, Vitest + Testing Library, Playwright + axe-core. Fonts are self-hosted via Fontsource (Inter, JetBrains Mono, Fraunces; SIL OFL). There are no runtime dependencies beyond React, React DOM and React Router.
