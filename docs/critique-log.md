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

## Cycle 4 — Full body: Sugar Push reference, then every core pattern

Sugar Push was built first as the full-body reference and checked in overhead, front, side and 3D before other tracks were written. As before, this is the builder critiquing its own work; it is not a review by dancers or instructors.

| Viewpoint | Finding | Fix |
| --- | --- | --- |
| **Beginner student** | At the anchor the arms stuck out horizontally, which reads as "hold your arm up". | Arm reach was too short: hand length raised from 0.045 H to 0.06 H, small forward shoulder protraction allowed (≤ 5 cm), anchor lean reduced. Hands now hang low with soft elbows. |
| **Leader** | Hand labels "L" and "R" on joined hands cluttered the connection; body-contact labels were cryptic codes. | Labels hidden on connected hands; the connection ring carries "L–R". Body contacts spelled out ("Leader R → back"). |
| **Follower** | During the underarm turn the joined hand passed through the follower's head. | Added a raised key in front of the follower at 3.8 and raised the hand from 2.5 with clearance; the validator now fails any hand or forearm through a head. |
| **Instructor** | Cue labels for triples showed "3" and "5" instead of the counts as taught. | Cue labels now read "3&" and "5&6"; count tables show both. |
| **Visual designer** | 3D heads were clipped at the top; camera buttons covered the figures; the nose tick crossed the head. | Follow camera keeps ≥ 2.5 m in frame; orbit/tilt/zoom collapsed into a "⋯" menu; nose tick starts at the head outline. |
| **Accessibility reviewer** | Figure views had no text equivalent for the hands. | Live region and step text include a plain description of every connection (`describeHands`); each view's SVG has a label. |
| **Mobile user** | The view bar and camera controls crowded the stage. | View bar wraps; camera presets and follow mode are two compact selects. |

Later patterns, found with the validator and contact sheets:

- **Pelvis teleport** on long steps (body jumped between feet). Pelvis now eases across the whole step; teleport tolerance documented at 0.15 m per sample.
- **Free hands jumping** during fast turns. Free hands tuck in according to turn speed.
- **Whip torsos overlapping.** The existing footwork estimates put the two centres 10–13 cm apart during 3&4. Widened the estimates (listed in `full-body-choreography-validation.md`); footwork tests still pass.
- **Whip elbow folding past its limit** and **detached contacts** at the release. Shoulder contact starts at 3.2; contacts release from 5.3 over 0.6 beat with the release point frozen.
- **Whip lead hand inside the leader's torso** during the swivel. Added offset keys at 4.35/4.6 and a leader-front anchor at 4.8–5.3.
- **Builder chains** released and re-caught the lead hands at every join. Continuing holds are now merged across joins; a unit test checks six sequences.

## Open items found but not fixed

- In the closed-position start of *Throwout from Closed*, the “Leader start” label overlaps the follower's prints.
- Practice Studio shows each chain link in its own frame; across a link change the dancers can shift a few centimetres.
