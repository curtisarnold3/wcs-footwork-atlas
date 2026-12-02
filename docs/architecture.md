# Architecture

## Principles

1. **One engine, data-driven.** Patterns are plain data (`PatternDefinition`). There is no component per pattern. Renderer, count tables, print sheets, contact sheets, Practice and Builder all read the same data through the same pure functions.
2. **Deterministic.** `poseAt(pattern, role, beat)` is a pure function of its inputs. Timing comes from one `Transport` per player, and the metronome schedules audio against that same transport.
3. **No mirroring, ever.** Views use rotation plus uniform scale and translation only. The y-flip in `toScreen` is just the SVG screen convention (world y is up, SVG y is down). It is applied identically everywhere, so handedness is preserved. Unit and e2e tests check this.
4. **Roles authored separately.** Leader and follower timelines are written independently. Nothing derives one from the other.

## Coordinate system

- Units are metres.
- The slot runs along **x**. The leader's home end is −x (home −0.6) and the follower's is +x (+0.6).
- **+y** is the left of a dancer facing +x.
- Angles are in degrees: 0 = facing +x, counter-clockwise positive, seen from above. Angles are stored **unwrapped** (a whip ends at −360), so rotation direction and amount are never ambiguous.
- Beat 0 is the start state. A step "on 3" lands at beat 3, and "&" lands at x.5.

## Data model (`src/engine/types.ts`)

- `StepEvent` — one foot action for one role:
  - Positions and angles: `from`/`to`, `footAngleFrom/To`, `bodyAngleFrom/To`.
  - Motion: `rotation` (cw/ccw/none), `action` (step/touch/tap/pivot/hold/replace), `interpolation`.
  - Timing: `startBeat` → `beat` (landing), plus `transferBeat` and `weight`.
  - Text: `direction`, `placement`, `instruction` (the text equivalent) and an optional `cue`.
- `PatternBoundary` — start/end dancer states, hand hold, each role's free foot, and the partner relation. Used for chaining.
- `ConnectionEvent` — kind (compression, stretch, release, raise…), hold and note over a beat range.
- `PatternDefinition` — the events plus all page content: summary, geometry, partnership, mistakes with source ids, drills, convention, uncertainties, sources, variations, status.

### Authoring (`src/engine/builder.ts`, `src/data/helpers.ts`)

Pattern files use a compact `StepSpec` DSL in the dancer's own frame. Each step can be written as:

- `move: [fwd, left]` — offset from the current position;
- `toFoot` — position relative to the other foot;
- `to` — an absolute floor position.

`buildTimeline` resolves each spec to absolute coordinates. It fills in `from` from the running state, infers rotation direction when omitted, and records weight. `definePattern` builds both roles and the boundaries. Shared helpers include `leaderAnchor`, `followerAnchor` and `anchorStance`.

## Engine modules

| Module | Responsibility |
| --- | --- |
| `sampler.ts` | `poseAt` (interpolation, weight shift over the last 45% of the move), `connectionAt`, step-mode stops, trail, upcoming prints, fit points |
| `validate.ts` | ~25 error checks + warnings (see below); `compatible()` for transitions |
| `transport.ts` | Linear-beat clock; play/pause/seek, BPM 40–140, speeds 0.25–1, loop, loop range, count-in |
| `chain.ts` | `alignTo` (rigid transform), `buildChain` + compatibility, `mergeChain` (continuous beat, stitched joins), seeded `randomSequence` |
| `view.ts` | Orientation rotation, `toScreen`, fit-to-aspect, zoom/pan |
| `labels.ts` | Trail label placement that never moves the prints |
| `geometry.ts` | Vector maths, easing, arcs |

### Validators

**Errors:**

- Rhythm order and rhythm end.
- Role tags.
- Events inside the duration; no overlap; start/transfer inside the movement window; event order.
- No teleporting (`from` equals the current position); no foot-angle or body-angle jumps.
- Maximum step length.
- A weighted foot may not move; pivots and holds may not translate.
- Rotation present, in the stated direction, and below the maximum rate.
- Every rhythm subdivision present, with matching labels; no off-rhythm events except pivots.
- End position and end weight match the end state.
- Connection ranges valid.
- Status may not be *Instructor-reviewed*.

**Warnings:**

- Unweighted pivots.
- Wide stance.
- Role sync.
- Too few sources.

## Rendering (`src/components/floor`)

- `Floor.tsx` renders a single SVG. Layers in draw order: grid → slot band → start markers → paths → numbered trail → upcoming (dashed) prints → connection → dancers (prints, torso bar and chevron, travel arrow, move arrow, toe tick, rotation arc).
- `--u` is the number of SVG units per CSS pixel. It keeps hairlines, labels and markers a constant screen size at any zoom.
- `GlobalDefs.tsx` holds the shared patterns and markers, so there are no duplicate ids.
- `Footprint.tsx`: anatomical right-foot path; the left foot is its reflected *shape* only, never a mirrored choreography. States: weighted (solid) / unweighted (outline) / partial / history (faded) / upcoming (dashed) / ghost. Moving feet glow.

## Player and pages

- `useTransport` owns a `Transport` plus a `Metronome` and drives a rAF loop. It pauses when the tab is hidden.
- `Player.tsx` is shared by pattern pages, lessons and the Builder.
- Practice Studio renders each chain link on the shared floor in that link's own beat space.
- Preferences, favorites and progress live in `PrefsProvider` and are persisted via `storage.ts`.

## Build and deploy

- Vite with route-level code splitting (lazy pages).
- Static output in `dist/`; `vercel.json` adds the SPA rewrite.
