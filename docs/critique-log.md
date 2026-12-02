# Critique log

The brief asked for Sugar Push to be built first, critiqued from seven viewpoints, and fixed before the other patterns were built. This log records that pass and the later cycles. It was written by the builder (an AI agent) critiquing its own work from each perspective. **It is not a substitute for review by real dancers, instructors or accessibility testers.**

## Cycle 1 — Sugar Push (before the other patterns)

| Viewpoint | Finding | Fix |
| --- | --- | --- |
| **Beginner student** | The big “Start” HUD and a heavy torso capsule dominated the floor; it was hard to see which foot moved. | Smaller word-style HUD (`is-word`). Torso redrawn as a thin shoulder bar plus chevron. The moving foot glows, and a thin arrow shows its path. |
| **Leader** | Small leader steps (count 1 back, 2 in place) were hidden under the start markers and labels. | Start markers show only near beat 0 (or in path mode). The slot label moved into the legend. |
| **Follower** | The anchor stance looked cramped; L and R prints overlapped in 3rd position. | Anchor lateral spacing widened to 0.13 m with the back foot turned out 15°. Positions stay inside the 3rd-position description. |
| **Instructor** | Rotation arcs appeared for the 15° anchor turnout, implying a body turn. Rotation text said “15° clockwise — foot only”. | Arcs are drawn only for torso turns ≥ 40°. Turnout text now reads “Toes angle ~15° (turnout) — body does not turn”. |
| **Visual designer** | Footprint silhouette looked like a blob. SVG text scaled with zoom. Duplicate `<defs>` ids between floor and legend. | Redrew the anatomical sole (cubic path with ellipse toes). Added the `--u` constant-screen-size system with non-scaling hairlines. Moved all defs into a single `GlobalDefs`. |
| **Accessibility reviewer** | Roles relied on colour alone; there was no text equivalent for the floor. | Roles also differ by pattern: leader prints are hatched with a square heel, follower prints are dotted with a round heel. Added an aria-live step description, per-role count tables and a text instruction for every event. |
| **Mobile user** | Header showed both the Menu button and the full nav; the legend squeezed the floor. | Nav collapses at ≤1080 px. The legend reflows under the controls at ≤960 px, with a mini-legend inside the floor. Portrait phones default to leader-oriented view (rotation only). |

## Cycle 2 — all core patterns (contact sheets)

- **Whip.** After the swivel, the follower's R foot pointed the wrong way. Added an explicit pivot event at beat 4.6. The validator now allows off-rhythm pivots and a foot rotation rate up to 720°/beat.
- **Connection.** Glyphs became huge when zoomed. All overlays now scale with `u`, and text labels are shown only for compression, stretch, leverage and release.
- **Contact sheets.** Trails cluttered the small cells. Contact cells drop the trail and use larger cells.

## Cycle 3 — Level 3 and new pages

- **Language.** Left Side Pass text used gendered pronouns; all pattern text is now role-neutral. A unit test enforces this.
- **Builder.** Rigid alignment matched the leader frame but left follower feet a few cm off, so merged playback showed small teleports. `mergeChain` now stitches compatible joins. Incompatible joins remain visible jumps on purpose.
- **Lesson 00.** The slot demo was cropped so tightly that the slot edges were not visible. The fit now includes the slot band.
- **Practice Studio.** A huge “Start” overlapped the floor, and the setup selects overflowed their columns. Fixed with a smaller “Ready” label and full-width controls.
- **axe.** Faint text (keyboard hints) failed WCAG AA contrast, and the scrollable legend was not keyboard-focusable. Raised `--faint` in both themes and made the legend focusable.

## Open items found but not fixed

- In the closed-position start of *Throwout from Closed*, the “Leader start” label overlaps the follower's prints.
- Practice Studio shows each chain link in its own frame; across a link change the dancers can shift a few centimetres.
