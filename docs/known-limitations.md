# Known limitations

## Content

- **No instructor review.** Every pattern is Draft, Source-reviewed or Cross-referenced at best. Nothing is Instructor-reviewed.
- **Distances and angles are estimates.** Sources describe direction and timing far more than distance. Step lengths, the leader's detour off the slot in passes, and closed-position offsets in the whip and throwout were chosen for clarity.
- **One convention per pattern.** Alternatives are listed on each page but not animated. Examples: Roundalab's tap on 3 in the sugar push, the coaster anchor, the follower's French cross vs a plain triple, and turn timing in the sugar tuck.
- **Level 3 is thin.** Sources mostly give names, counts and turn directions; the inside and outside whip turns rest on one detailed source each.
- **Styling is not modelled.** Heel and toe leads, rolling through the foot, body flight and arm styling are not shown.
- **Connection is a summary.** The connection layer shows hand points and a phase label (compression, stretch, …), not forces or the hand's height.
- Common mistakes are listed only where a source states them, so several patterns have none.

## Full-body layer

- **Not instructor-reviewed.** Body, hand and connection layers are Documented, Representative or Unresolved; no human instructor has checked them.
- **Seven patterns only.** Starter step, Sugar Push, Left Side Pass, Right Side Pass / Underarm Turn, Sugar Tuck and Basic Whip have body tracks. Other patterns keep footwork views; figure views are off and labelled.
- **Qualitative heights and angles.** No source gives elbow angles, shoulder rotation or hand heights as numbers. The drawn values are representative.
- **One body size.** Both roles are drawn at 1.72 m. Height differences between partners (which change hand heights and arm angles) are not modelled.
- **Free hands** have no WCS source; they are drawn relaxed and low and labelled approximate.
- **Two-hand, cross-hand holds and hand changes** are supported by the data model but no authored pattern uses them yet.
- **Connection is qualitative.** Compression and stretch are shown as states, never as forces.
- **Whip footwork widened.** Some Basic Whip foot positions were moved a few centimetres to stop the drawn bodies overlapping (listed in `full-body-choreography-validation.md`).
- **Sugar Tuck reach.** During the held turn the joined hands sit at the edge of both dancers' reach (validator warnings, not errors).

## Technical

- **Builder alignment.** The Builder aligns on the leader's frame. For compatible joins, follower feet can be a few centimetres off and are stitched smoothly. Repeated left side passes drift the follower by about 0.26 m over two passes, because the pass end positions are estimates.
- **Practice Studio.** Each repetition is drawn in its own frame, so the view can shift slightly between patterns.
- **Wake lock.** Uses the Screen Wake Lock API where available; unsupported browsers show a note.
- **Spoken counts.** Uses the browser's speech synthesis; voices and latency vary by device.
- **Browser coverage.** Tested in Chrome only. Safari and Firefox should work (standard APIs) but were not tested.
- **Overlapping text.** The “Leader start” label can overlap prints in closed-position starts.
- **Local data only.** `localStorage` is per browser; there is no sync or export.
