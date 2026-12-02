# Testing report

Run on 2026-12-02 on macOS with system Chrome.

| Suite | Command | Result |
| --- | --- | --- |
| Typecheck (strict TS) | `npx tsc -b` | clean |
| Unit + data + integration (Vitest, jsdom) | `npm test` | **91 passed** (5 files; 59 original + 32 full-body) |
| Browser e2e (Playwright, system Chrome) | `npm run test:e2e` | **118 passed, 6 skipped** (once-only tests skipped on 3 of 4 viewports; run twice in a row, both green) |
| Production build | `npm run build` | passes |

## Full-body layer (added with Beyond the Footprints)

- `tests/unit/body.test.ts`: every body track passes `validateBody` with zero errors. The validator samples every 0.05 beat for limb lengths, joint limits, planted-foot sliding, teleports, hand jumps, turn direction, torso/head clipping, hands through heads, double-booked hands and detached connections. It also checks that every cited source is registered, that no status claims instructor review, and that all seven core patterns are covered.
- `tests/unit/body-chain.test.ts`: six Builder sequences merge into one body track with zero errors and one continuous lead-hand link (no release at the joins). Hand-hold compatibility holds for every pair of core patterns, and a missing track is reported, not guessed.
- e2e: new pages render without errors or overflow on 4 viewports (`/beyond`, a module, the hand explorer, a body contact sheet). Switching between all figure views keeps the count. Split panes show two figure views. Patterns without a track disable figure views and say so. Hand-explorer event buttons and follow-hand work. Contact-sheet view switching works. Builder chains keep figure views. axe finds no serious violations on a Beyond module or the hand explorer.
- Visual review: full-body contact sheets for all seven patterns in 3D, Side and Overhead (`BODY=1 node scripts/contact-sheets.mjs`), plus phone-width checks of the pattern page. Two issues found and fixed: the view bar overflowed on phones, and role tags overlapped when the dancers pass.
- Known warning: Sugar Tuck `connection-reach` warnings during the held turn (documented in `full-body-choreography-validation.md`).

## What is covered

**Choreography data** (`src/data/validation.test.ts`): every one of the 20 patterns passes the validators with zero errors. There are two documented warnings, explained in the validation report.

**Validator negative cases** (`tests/unit/engine.test.ts`): deliberately broken copies of real patterns must raise the matching error. Cases covered:

- An event outside the duration.
- A teleporting foot.
- A missing subdivision.
- The wrong rotation direction.
- A weighted foot moving.
- An end-state mismatch.
- A role-tag mix-up.
- Claiming *Instructor-reviewed*.

**Sampler:**

- Deterministic output.
- Start and end states match exactly for every pattern and role.
- Weight always stays within [0, 1].
- Continuity: no foot moves more than 12 cm per 0.02 beat, and no torso jump at all.
- The moving foot is flagged mid-step and lands on the count.

**Transport:**

- Beat rate is correct.
- Stops at the end, or wraps when looping.
- Range loop.
- Changing BPM keeps the position; BPM is clamped to 40–140.
- Count-in.
- Slow motion.

**Chaining:**

- Rigid transform only, checked by a handedness test.
- Two left side passes return both dancers home.
- An open → closed join is flagged.
- The merged chain has a continuous beat with no teleports.
- Random sequences are reproducible and fully compatible.

**Views:** handedness is preserved in all four orientations, and leader-oriented view points the leader up the screen.

**Labels:** minimum spacing is kept, and prints are never moved.

**Text equivalents:** every count has an instruction; net-rotation and turnout wording is checked.

**Content rules:**

- Core patterns have at least two sources.
- Level 3 patterns are Draft and document their convention.
- Roles are not mirror images.
- No gendered pronouns.
- Pattern ids are unique.

**Integration (jsdom):**

- The pattern page renders all sections.
- Clicking a count in the table updates the floor description.
- Switching role mode keeps the count.
- The Builder flags an incompatible join.

**E2E, each on four viewports (1280×860, 820×1180, 390×844, 844×390):**

- 13 routes load without console errors or horizontal overflow.

**E2E, desktop only:**

- axe (WCAG 2 A/AA) finds no serious or critical violations on 5 key pages.
- Keyboard stepping, and switching role keeps the count.
- Play advances the beat.
- Rendered geometry check: the leader's L foot stays on the leader's left in all four orientations.
- Library filter and favorites persistence.
- Builder randomize.
- Lesson completion.
- Light theme and high contrast.

## Visual review

- Contact sheets of every count were generated (`node scripts/contact-sheets.mjs`) and inspected for all core patterns and all Level 3 patterns.
- Screenshots were inspected for Home, Library, pattern pages (all role and viz modes), Practice (idle and mid-session), Builder, Lessons, Reference and About, plus print sheets and mobile portrait.

**Deviation:** the app's `preview_start` tool launched a different project's server, so the dev server was run directly with Vite on :5193 and inspected with the in-app browser and Playwright scripts.

## What the tests do NOT prove

- **That the footwork is what an instructor would teach.** Tests check internal consistency and that the encoding matches the chosen convention. The convention itself comes from reading sources and is unverified by a human expert.
- Distances, angles and closed-position offsets are estimates.
- Audio timing accuracy on real devices, wake lock behaviour on iOS and Android, and screen-reader usability with real assistive-technology users were not tested.
- No testing on Safari or Firefox (Chrome only).
