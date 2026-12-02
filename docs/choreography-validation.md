# Choreography validation report

_Generated from the pattern data by `scripts/gen-validation-doc.test.ts`. Do not edit by hand; edit the pattern files and regenerate._

**Read this first.** “Validated” here means the automated checks in `src/engine/validate.ts` found no internal inconsistency: feet alternate correctly, only free feet move, nothing teleports, every count is present, rotations are continuous and in the stated direction, and end states match. **That does not mean the dance instruction is correct.** Positions and distances are estimates built from written sources. No pattern has been reviewed by a qualified instructor, and none is marked Instructor-reviewed.

## Status meanings

- **Draft** — encoded from limited sources (often names, counts and turn directions only); the convention is the author’s best reading.
- **Source-reviewed** — checked against at least one written source with per-role footwork.
- **Cross-referenced** — checked against two or more independent sources; where they disagree, one convention is chosen and the alternatives are listed.
- **Instructor-reviewed** — reviewed by a qualified human instructor. *Not used anywhere yet; the validator rejects it.*

## Summary

| # | Pattern | Level | Beats | Status | Leader turn | Follower turn | Errors | Warnings | Sources |
|---|---|---|---|---|---|---|---|---|---|
| 02 | [Weight Transfer Drill](#weight-transfer) | 0 | 4 | Source-reviewed | No rotation | No rotation | 0 | 0 | 2 |
| 04 | [Walking Steps](#walking-steps) | 1 | 4 | Source-reviewed | No rotation | No rotation | 0 | 1 | 3 |
| 05 | [Triple Step](#triple-step) | 1 | 4 | Source-reviewed | No rotation | No rotation | 0 | 0 | 3 |
| 06 | [Anchor Step](#anchor-step) | 1 | 2 | Cross-referenced | No rotation | No rotation | 0 | 0 | 5 |
| 07 | [Starter Step](#starter-step) | 1 | 4 | Source-reviewed | No rotation | No rotation | 0 | 0 | 3 |
| 08 | [Six-Count Rhythm](#six-count-rhythm) | 1 | 6 | Source-reviewed | No rotation | No rotation | 0 | 0 | 4 |
| 09 | [Eight-Count Rhythm](#eight-count-rhythm) | 1 | 8 | Source-reviewed | No rotation | No rotation | 0 | 0 | 4 |
| 10 | [Sugar Push](#sugar-push) | 2 | 6 | Cross-referenced | No rotation | No rotation | 0 | 0 | 9 |
| 11 | [Left Side Pass](#left-side-pass) | 2 | 6 | Cross-referenced | 180° CCW | 180° CCW | 0 | 0 | 7 |
| 12 | [Right Side Pass — Underarm Turn](#underarm-turn) | 2 | 6 | Cross-referenced | 180° CW | 180° CCW | 0 | 0 | 6 |
| 12a | [Right Side Pass — Simple (hand low)](#right-side-pass) | 2 | 6 | Source-reviewed | 180° CW | 180° CCW | 0 | 0 | 6 |
| 13 | [Sugar Tuck](#sugar-tuck) | 2 | 6 | Cross-referenced | No rotation | 360° CW | 0 | 0 | 5 |
| 14 | [Basic Whip](#basic-whip) | 2 | 8 | Cross-referenced | 360° CW | 360° CW | 0 | 1 | 7 |
| 15 | [Left Side Pass with Inside Turn](#lsp-inside-turn) | 3 | 6 | Draft | 180° CCW | 540° CCW | 0 | 0 | 3 |
| 16 | [Passing Tuck](#passing-tuck) | 3 | 6 | Draft | 180° CCW | 180° CW | 0 | 0 | 2 |
| 17 | [Free Spin (from a Sugar Push)](#free-spin) | 3 | 6 | Draft | No rotation | 360° CW | 0 | 0 | 3 |
| 18 | [Throwout from Closed](#throwout-from-closed) | 3 | 6 | Draft | 90° CCW | 90° CCW | 0 | 0 | 4 |
| 19 | [Whip with Inside Turn](#whip-inside-turn) | 3 | 8 | Draft | 360° CW | No rotation | 0 | 0 | 2 |
| 20 | [Whip with Outside Turn](#whip-outside-turn) | 3 | 8 | Draft | 360° CW | 720° CW | 0 | 0 | 2 |

## <a id="weight-transfer"></a>02 · Weight Transfer Drill

**Status:** Source-reviewed · **Level:** 0 · **Rhythm:** 1, 2, 3, 4 · **Hold:** none → none

Change weight from one foot to the other in place. Watch each print go solid (weighted) and outline (free).

**Geometry.** Both dancers stay in place. Only the weight moves. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Side, to own left | Full weight → left | — | Shift all your weight onto the left foot |
| 2 | Right | Left | Side, to own right | Full weight → right | — | Shift all your weight onto the right foot |
| 3 | Left | Right | In place | Full weight → left | — | Back onto the left foot |
| 4 | Right | Left | In place | Full weight → right | — | Back onto the right foot |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Side, to own right | Full weight → right | — | Shift all your weight onto the right foot |
| 2 | Left | Right | Side, to own left | Full weight → left | — | Shift all your weight onto the left foot |
| 3 | Right | Left | In place | Full weight → right | — | Back onto the right foot |
| 4 | Left | Right | In place | Full weight → left | — | Back onto the left foot |

**Uncertainties / needs instructor review**

- In-place drills are teaching simplifications; step sizes are estimates.

**Notes**

- The rule “only the free foot can step” is checked automatically for every pattern in SLOT.

**Sources**

- [WCSO-L1] [West Coast Swing Online — First lesson (starting feet, rolling count)](https://www.westcoastswingonline.com/?p=72613)
- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)

**Automated checks:** no errors, no warnings.

## <a id="walking-steps"></a>04 · Walking Steps

**Status:** Source-reviewed · **Level:** 1 · **Rhythm:** 1, 2, 3, 4 · **Hold:** none → none

One step per beat. The follower walks forward toward the leader on 1 and 2 of almost every pattern; the leader’s first step usually goes back.

**Geometry.** Follower: two walks forward, two back. Leader: back, back, forward, forward (small). Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Small step back with the left foot |
| 2 | Right | Left | Back | Full weight → right | — | Small step back with the right foot |
| 3 | Left | Right | Forward | Full weight → left | — | Step forward with the left foot |
| 4 | Right | Left | Forward | Full weight → right | — | Step forward with the right foot |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | — | Walk forward on the left foot |
| 3 | Right | Left | Back | Full weight → right | — | Step back on the right foot |
| 4 | Left | Right | Back | Full weight → left | — | Step back on the left foot |

**Uncertainties / needs instructor review**

- In-place drills are teaching simplifications; step sizes are estimates.

**Notes**

- Followers walk forward on 1 and 2 of every basic pattern (WCSO first lesson, Westie Wiki).

**Sources**

- [WCSO-L1] [West Coast Swing Online — First lesson (starting feet, rolling count)](https://www.westcoastswingonline.com/?p=72613)
- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)

**Automated checks:** warning `wide-stance`: follower count 3 (beat 3): feet 0.92 m apart.

## <a id="triple-step"></a>05 · Triple Step

**Status:** Source-reviewed · **Level:** 1 · **Rhythm:** 1&2, 3&4 · **Hold:** none → none

Three weight changes in two beats: step on the beat, step on the “&”, step on the next beat. First in place, then travelling.

**Geometry.** In place, then a small forward travel. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | In place | Full weight → left | — | Left foot in place |
| & | Right | Left | In place | Full weight → right | — | Right foot in place |
| 2 | Left | Right | In place | Full weight → left | — | Left foot in place |
| 3 | Right | Left | Forward | Full weight → right | — | Right foot forward a little |
| & | Left | Right | Forward | Full weight → left | — | Left foot forward a little |
| 4 | Right | Left | Forward | Full weight → right | — | Right foot forward a little |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | In place | Full weight → right | — | Right foot in place |
| & | Left | Right | In place | Full weight → left | — | Left foot in place |
| 2 | Right | Left | In place | Full weight → right | — | Right foot in place |
| 3 | Left | Right | Forward | Full weight → left | — | Left foot forward a little |
| & | Right | Left | Forward | Full weight → right | — | Right foot forward a little |
| 4 | Left | Right | Forward | Full weight → left | — | Left foot forward a little |

**Uncertainties / needs instructor review**

- In-place drills are teaching simplifications; step sizes are estimates.

**Notes**

- Triples: three weight changes over two beats (Westiefied, West Coast Swing Online).

**Sources**

- [WCSO-L1] [West Coast Swing Online — First lesson (starting feet, rolling count)](https://www.westcoastswingonline.com/?p=72613)
- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)

**Automated checks:** no errors, no warnings.

## <a id="anchor-step"></a>06 · Anchor Step

**Status:** Cross-referenced · **Level:** 1 · **Rhythm:** 5&6 (or 7&8) · **Hold:** none → none

The anchor is a triple in 3rd position that settles the body back and stretches the connection. It does not travel.

**Geometry.** Feet in 3rd position, back foot behind the front heel. No travel. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 5 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- In-place drills are teaching simplifications; step sizes are estimates.

**Notes**

- All sources found describe 3rd position; 5th position is treated as a styling variant.
- Older curricula used a coaster step instead (Roundalab, Westie Wiki).

**Sources**

- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [WCSO-ANCH] [West Coast Swing Online — Mastering the Anchor Step](https://www.westcoastswingonline.com/mastering-the-anchor-step-in-west-coast-swing/)
- [WCSO-2495] [West Coast Swing Online — Anchor drills (3rd position, stretch)](https://www.westcoastswingonline.com/?p=2495)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)

**Automated checks:** no errors, no warnings.

## <a id="starter-step"></a>07 · Starter Step

**Status:** Source-reviewed · **Level:** 1 · **Rhythm:** 1&2, 3&4 · **Hold:** none → none

A four-count pair of triples used to start dancing before the first pattern. Conventions vary; this is the West Coast Swing Online version.

**Geometry.** In place; the second triple settles slightly back. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | In place | Full weight → left | — | Left foot in place |
| & | Right | Left | In place | Full weight → right | — | Right foot in place |
| 2 | Left | Right | In place | Full weight → left | — | Left foot in place |
| 3 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 4 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | In place | Full weight → right | — | Right foot in place |
| & | Left | Right | In place | Full weight → left | — | Left foot in place |
| 2 | Right | Left | In place | Full weight → right | — | Right foot in place |
| 3 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 4 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Starter conventions differ between schools: triple pair (WCSO), tap-step, walk-walk, closed-position (UCWDC).

**Notes**

- “Delayed starter” has no authoritative definition in the sources found.

**Sources**

- [WCSO-BEG] [West Coast Swing Online — West Coast Swing for Beginners](https://www.westcoastswingonline.com/west-coast-swing-for-beginners/)
- [WCSO-P2] [West Coast Swing Online — Basics part 2 (starter, throwout)](https://www.westcoastswingonline.com/west-coast-swing-basics-part-2/)
- [UCWDC] [UCWDC West Coast Swing Newcomer IV–II syllabus](https://www.ucwdc.org/wp-content/uploads/2023/01/UCWDC-West-Coast-IV_III_II_Final.pdf) — Names and counts only.

**Automated checks:** no errors, no warnings.

## <a id="six-count-rhythm"></a>08 · Six-Count Rhythm

**Status:** Source-reviewed · **Level:** 1 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** none → none

Walk, walk, triple, anchor — eight weight changes in six beats. The rhythm of the Sugar Push, side passes and tucks, danced in place.

**Geometry.** In place, ending in anchor stance. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Walk: left foot |
| 2 | Right | Left | In place | Full weight → right | — | Walk: right foot |
| 3 | Left | Right | Forward | Full weight → left | — | Triple: left |
| & | Right | Left | In place | Full weight → right | — | Triple: right |
| 4 | Left | Right | Forward | Full weight → left | — | Triple: left |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk: right foot |
| 2 | Left | Right | Forward | Full weight → left | — | Walk: left foot |
| 3 | Right | Left | In place | Full weight → right | — | Triple: right |
| & | Left | Right | Back | Full weight → left | — | Triple: left |
| 4 | Right | Left | Back | Full weight → right | — | Triple: right |
| 5 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- In-place drills are teaching simplifications; step sizes are estimates.

**Notes**

- Six-count patterns take 1½ bars of 4/4 music, so they drift against the musical phrase — that is normal.

**Sources**

- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)
- [NB] [notbroken.io — Five Basic Patterns (Thibault & Nicole)](https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)

**Automated checks:** no errors, no warnings.

## <a id="eight-count-rhythm"></a>09 · Eight-Count Rhythm

**Status:** Source-reviewed · **Level:** 1 · **Rhythm:** 1, 2, 3&4, 5, 6, 7&8 · **Hold:** none → none

The six-count rhythm with two extra walks (5, 6) between the triples. Used by the whip and other 8-count patterns.

**Geometry.** In place, ending in anchor stance. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Walk: left foot |
| 2 | Right | Left | In place | Full weight → right | — | Walk: right foot |
| 3 | Left | Right | Forward | Full weight → left | — | Triple: left |
| & | Right | Left | In place | Full weight → right | — | Triple: right |
| 4 | Left | Right | In place | Full weight → left | — | Triple: left |
| 5 | Right | Left | In place | Full weight → right | — | Walk: right foot |
| 6 | Left | Right | Forward | Full weight → left | — | Walk: left foot |
| 7 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 8 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk: right foot |
| 2 | Left | Right | Forward | Full weight → left | — | Walk: left foot |
| 3 | Right | Left | In place | Full weight → right | — | Triple: right |
| & | Left | Right | In place | Full weight → left | — | Triple: left |
| 4 | Right | Left | In place | Full weight → right | — | Triple: right |
| 5 | Left | Right | Back | Full weight → left | — | Walk: left foot |
| 6 | Right | Left | Back | Full weight → right | — | Walk: right foot |
| 7 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 8 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- In-place drills are teaching simplifications; step sizes are estimates.

**Notes**

- In 8-count patterns the follower’s count 4 often steps toward the leader (West Coast Swing Online, whip).

**Sources**

- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)
- [WCSO-WHIP] [West Coast Swing Online — Whip footwork and timing](https://www.westcoastswingonline.com/?p=45526)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)

**Automated checks:** no errors, no warnings.

## <a id="sugar-push"></a>10 · Sugar Push

**Status:** Cross-referenced · **Level:** 2 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

The follower walks toward the leader into compression and is sent back to the same end. Nobody turns; nobody passes.

**Geometry.** One straight line. The follower travels along the slot toward the leader and back; the leader rocks back, closes and steps forward in place. No rotation, no passing, both ends unchanged. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: L back (small), R in place, L close–R in place–L forward, anchor R-L-R. Follower: R forward, L forward, R forward (small)–L in place–R back, anchor L-R-L.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Small step back with the left foot |
| 2 | Right | Left | In place | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps in place; toes straighten to face the follower |
| 3 | Left | Right | Forward | Full weight → left | — | Left foot closes beside the right |
| & | Right | Left | In place | Full weight → right | — | Right foot steps in place |
| 4 | Left | Right | Forward | Full weight → left | — | Left foot steps forward a little |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Walk forward on the left foot |
| 3 | Right | Left | Forward | Full weight → right | — | Small step forward with the right, beside the left |
| & | Left | Right | In place | Full weight → left | — | Left foot steps in place |
| 4 | Right | Left | Back | Full weight → right | — | Right foot steps back toward your end |
| 5 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Step lengths are estimates — no source gives distances.
- Leader count 2: “small back” (Roundalab) vs “returns to its previous spot” (WCSO). Encoded as a step in place.
- Compression timing differs between sources (2 vs 3&).
- How far the follower travels forward varies with tempo and teacher.

**Variations (not shown)**

- **Tap-step 3–4** — Roundalab taps on 3 and steps on 4 instead of the triple. Same positions.
- **Two-hand hold** — Both hands joined; footwork unchanged.
- **Follower triple to leader’s right** — Roundalab option: the follower’s 3&4 drifts slightly to the leader’s right.

**Notes**

- Footwork convention: social WCS triple on 3&4 (Dr Matt, West Coast Swing Online, Wikipedia). Roundalab’s round-dance standard taps on 3 instead.
- Hold: one-hand, leader’s left to follower’s right. Two-hand holds are common and do not change the footwork.

**Sources**

- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)
- [NB] [notbroken.io — Five Basic Patterns (Thibault & Nicole)](https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/)
- [WCSO-PB] [West Coast Swing Online — Push break compression and release](https://www.westcoastswingonline.com/?p=102385)
- [WCSO-2495] [West Coast Swing Online — Anchor drills (3rd position, stretch)](https://www.westcoastswingonline.com/?p=2495)
- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)
- [WW-SP] [Westie Wiki — Sugar Push](https://westie.wiki/moves/sugar-push)
- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)

**Automated checks:** no errors, no warnings.

## <a id="left-side-pass"></a>11 · Left Side Pass

**Status:** Cross-referenced · **Level:** 2 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

The follower walks the length of the slot past the leader’s LEFT side; the leader steps off the slot, and both make a half turn counter-clockwise. Ends swap.

**Geometry.** The follower travels in a straight line the full length of the slot. The leader makes a small detour off the slot to the leader’s own right on 2–3, then returns. Each dancer turns ½ CCW. Ends swap. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: L back (starting CCW), R back-side off the slot to the right (¼ CCW), L side, R close, L forward back into the slot (½ CCW total), anchor R-L-R. Follower: R forward, L forward (starting CCW), R side, L cross in front, R back (½ CCW total, facing the leader), anchor L-R-L.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps back, starting to turn left (CCW) |
| 2 | Right | Left | Back-diagonal right | Full weight → right | 60° counter-clockwise (CCW) | Right foot steps back and out of the slot to your right; you now face across the slot |
| 3 | Left | Right | Side, to own left | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps to the side as the follower passes |
| & | Right | Left | In place | Full weight → right | 30° counter-clockwise (CCW) | Right foot closes toward the left |
| 4 | Left | Right | Forward-diagonal right | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps forward back onto the slot; you have turned a half turn |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | 45° counter-clockwise (CCW) | Walk forward on the left, starting to turn left (CCW) |
| 3 | Right | Left | Side, to own right | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps to the side, continuing to turn; you face the leader |
| & | Left | Right | Crosses in front | Full weight → left | 45° counter-clockwise (CCW) | Left foot crosses in front, continuing to turn |
| 4 | Right | Left | Back | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps back into the new end; you have turned a half turn and face the leader |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 60° counter-clockwise (CCW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- How far the leader steps off the slot is not given in any source (estimate: about 30 cm).
- How far the follower travels depends on tempo and slot length; positions are estimates.
- Some teachers give the leader “back, together, forward” on 1, 2, 4 (forum snippet) instead of the Roundalab side step.
- Follower 3&: French cross (Roundalab) vs simple triple or touch-turn.

**Variations (not shown)**

- **Simple triple** — The follower dances 3&4 as an ordinary triple while turning, without the crossing step.
- **Left side pass with inside turn** — Leader raises the hand on 2; the follower turns an extra full turn (see Level 3).

**Notes**

- Hold: leader’s left to follower’s right, hand low.
- The follower’s 3& is shown as a side step then a crossing step (Roundalab’s French cross); a simpler triple is a common variant.

**Sources**

- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [RDN-LSP] [rounddancing.net — The Left Side Pass](https://rounddancing.net/dance/articles/leftsidepass.html)
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WW-LSP] [Westie Wiki — Left Side Pass](https://westie.wiki/moves/left-side-pass)
- [NB] [notbroken.io — Five Basic Patterns (Thibault & Nicole)](https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)
- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)

**Automated checks:** no errors, no warnings.

## <a id="underarm-turn"></a>12 · Right Side Pass — Underarm Turn

**Status:** Cross-referenced · **Level:** 2 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

The follower passes the leader’s RIGHT side and turns under the raised joined hands. The two roles turn in OPPOSITE directions: leader ½ clockwise, follower ½ counter-clockwise. Ends swap.

**Geometry.** Mirror-free version of the side pass: the leader’s detour goes to their own left (+ one cross step), the follower walks a straight line down the slot. Leader ½ CW, follower ½ CCW. Ends swap. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: L back (raise hands), R cross in front toward the follower’s right (off the slot to the leader’s left, starting CW), L side, R close, L back onto the slot (½ CW), anchor. Follower: R forward, L forward (starting CCW), R side, L cross in front, R back (½ CCW), anchor.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Left foot steps back; raise the joined hands |
| 2 | Right | Left | Crosses in front | Full weight → right | 60° clockwise (CW) | Right foot crosses in front toward the follower’s right side (off the slot to your left), starting to turn right (CW) |
| 3 | Left | Right | Side, to own left | Full weight → left | 30° clockwise (CW) | Left foot steps to the side; you face across the slot |
| & | Right | Left | In place | Full weight → right | 45° clockwise (CW) | Right foot closes, continuing to turn right |
| 4 | Left | Right | Forward-diagonal left | Full weight → left | 45° clockwise (CW) | Left foot steps back onto the slot; you have turned a half turn clockwise |
| 5 | Right | Left | Back | Full weight → right | Foot swivels 60° clockwise (CW) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | 45° counter-clockwise (CCW) | Walk forward on the left, starting to turn left (CCW) under the arch |
| 3 | Right | Left | Side, to own right | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps to the side, continuing to turn |
| & | Left | Right | Crosses in front | Full weight → left | 45° counter-clockwise (CCW) | Left foot crosses in front, continuing to turn |
| 4 | Right | Left | Back | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps back; you have turned a half turn and face the leader |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 60° counter-clockwise (CCW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Westie Wiki says the follower “turns right”; Roundalab, rounddancing.net and Kaye West say left (CCW). CCW is used here.
- notbroken says the leader’s footwork matches the left side pass; Roundalab has the leader cross and turn CW. Roundalab is used.
- Off-slot distance and travel are estimates.

**Variations (not shown)**

- **Simple right side pass (hand low)** — Same footwork, hand kept low; the follower passes the leader’s right side without going under the arm. See the separate pattern page.
- **Roundalab handshake Right Side Pass** — Starts in a right-to-right handshake hold and changes to lead hands as the follower passes.

**Notes**

- Follower footwork is the same as in the left side pass (Dr Matt, Westie Wiki, Roundalab).
- Leader footwork follows Roundalab: the count-2 cross and a clockwise turn. notbroken describes the leader footwork as the same as the left side pass plus the turn.

**Sources**

- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WW-RSP] [Westie Wiki — Right Side Pass](https://westie.wiki/moves/right-side-pass)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)
- [NB] [notbroken.io — Five Basic Patterns (Thibault & Nicole)](https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)

**Automated checks:** no errors, no warnings.

## <a id="right-side-pass"></a>12a · Right Side Pass — Simple (hand low)

**Status:** Source-reviewed · **Level:** 2 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

The underarm-turn footwork with the hand kept low: the follower passes the leader’s right side without going under the arm. Leader ½ CW, follower ½ CCW.

**Geometry.** Identical floor geometry to the underarm turn; only the hand height differs. Same ends (each dancer finishes at their own end)

**Convention chosen.** Same as Underarm Turn, hand low.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Left foot steps back; keep the hand low |
| 2 | Right | Left | Crosses in front | Full weight → right | 60° clockwise (CW) | Right foot crosses in front toward the follower’s right side (off the slot to your left), starting to turn right (CW) |
| 3 | Left | Right | Side, to own left | Full weight → left | 30° clockwise (CW) | Left foot steps to the side; you face across the slot |
| & | Right | Left | In place | Full weight → right | 45° clockwise (CW) | Right foot closes, continuing to turn right |
| 4 | Left | Right | Forward-diagonal left | Full weight → left | 45° clockwise (CW) | Left foot steps back onto the slot; you have turned a half turn clockwise |
| 5 | Right | Left | Back | Full weight → right | Foot swivels 60° clockwise (CW) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | 45° counter-clockwise (CCW) | Walk forward on the left, starting to turn left (CCW) |
| 3 | Right | Left | Side, to own right | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps to the side, continuing to turn |
| & | Left | Right | Crosses in front | Full weight → left | 45° counter-clockwise (CCW) | Left foot crosses in front, continuing to turn |
| 4 | Right | Left | Back | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps back; you have turned a half turn and face the leader |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 60° counter-clockwise (CCW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Naming varies between sources (Westie Wiki vs Roundalab vs WCSO).

**Notes**

- Encoded as a variant of the underarm turn (same events, different hand cue).

**Sources**

- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WW-RSP] [Westie Wiki — Right Side Pass](https://westie.wiki/moves/right-side-pass)
- [DRM] [Dr Matt — West Coast Swing Basics](https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm)
- [NB] [notbroken.io — Five Basic Patterns (Thibault & Nicole)](https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)

**Automated checks:** no errors, no warnings.

## <a id="sugar-tuck"></a>13 · Sugar Tuck

**Status:** Cross-referenced · **Level:** 2 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

Sugar Push footwork with a tuck: the follower winds slightly counter-clockwise on 2, then turns one full turn clockwise on 4–5 and finishes at the same end, facing the leader. The leader does not turn.

**Geometry.** Sugar Push line: follower forward and back on the slot, leader in place. Follower adds ~20° CCW wind-up on 2 and one full CW turn across 4–5. Same ends. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: Sugar Push footwork (L back, R in place, L-R-L, anchor) with the hand drawn in on 2, high on 3&, forward on 4. Follower: R forward, L forward with a slight CCW wind-up, R small forward, L in place, R forward toward own end turning ½ CW, L back turning ½ CW to face the leader, anchor finish.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Small step back with the left foot |
| 2 | Right | Left | In place | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps in place |
| 3 | Left | Right | Forward | Full weight → left | — | Left foot closes beside the right |
| & | Right | Left | In place | Full weight → right | — | Right foot steps in place |
| 4 | Left | Right | Forward | Full weight → left | — | Left foot steps forward a little |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | 20° counter-clockwise (CCW) | Walk forward on the left with a slight wind-up to your left |
| 3 | Right | Left | Forward | Full weight → right | Toes angle ~20° (turnout) — body does not turn | Small step forward with the right |
| & | Left | Right | In place | Full weight → left | — | Left foot steps in place |
| 4 | Right | Left | Turning | Full weight → right | ½ turn clockwise (CW) | Right foot steps toward your end as you turn right (CW) — you face away from the leader |
| 5 | Left | Right | Turning | Full weight → left | 200° clockwise (CW) | Left foot steps back as you finish the clockwise turn, facing the leader |
| & | Right | Left | In place | Full weight → right | Foot swivels 200° clockwise (CW) — body does not turn | Replace weight onto the right foot; its toes swivel to face the leader |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot |

**Uncertainties / needs instructor review**

- When the follower’s turn completes differs between sources (4, 5, or across 5&6).
- Some sources call it a free outside turn released on 4–5 (Westie Wiki); others keep the hand (Roundalab “tuck and spin”).
- Roundalab taps on 3 instead of tripling.

**Variations (not shown)**

- **Free sugar tuck** — Hand released on 4; the follower spins freely and is re-caught.
- **Turn completed on 4** — Roundalab completes the full turn on count 4.

**Notes**

- Turn finishes on 5 here (between Roundalab, which completes it on 4, and West Coast Swing Online, which finishes by 5&6).

**Sources**

- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WW-ST] [Westie Wiki — Sugar Tuck](https://westie.wiki/moves/sugar-tuck)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)
- [NB] [notbroken.io — Five Basic Patterns (Thibault & Nicole)](https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/)

**Automated checks:** no errors, no warnings.

## <a id="basic-whip"></a>14 · Basic Whip

**Status:** Cross-referenced · **Level:** 2 · **Rhythm:** 1, 2, 3&4, 5, 6, 7&8 · **Hold:** L-R → L-R

An 8-count rotation: the leader steps across to the follower’s right side, both turn a full turn clockwise around each other, and the follower is sent back to the end they came from.

**Geometry.** A rotation around a point just in front of the leader’s start: the follower comes in, the pair turns clockwise, and the follower goes back out along the same line. Both 360° CW. Same ends. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: L back, R cross in front toward the follower’s right (CW), L side swivel ¼, R recover ¼, L forward (½ done), R cross behind, L forward onto the slot (360° done), anchor R-L-R. Follower: R forward, L forward turning ½ CW, R back, L close, R forward toward the leader, swivel ½ CW then L back, R back, anchor L-R-L.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Left foot steps back |
| 2 | Right | Left | Crosses in front | Full weight → right | 45° clockwise (CW) | Right foot crosses in front toward the follower’s right side, starting to turn right (CW) |
| 3 | Left | Right | Side, to own left | Full weight → left | 45° clockwise (CW) | Left foot steps to the side, swivelling a quarter turn right |
| & | Right | Left | In place | Full weight → right | 60° clockwise (CW) | Right foot recovers, turning further right |
| 4 | Left | Right | Forward | Full weight → left | 30° clockwise (CW) | Left foot steps forward; you have turned half way and face your original end |
| 5 | Right | Left | Crosses in front | Full weight → right | 70° clockwise (CW) | Right foot crosses behind the left, continuing to turn right |
| 6 | Left | Right | Forward | Full weight → left | 110° clockwise (CW) | Left foot steps forward onto the slot; one full turn complete, facing the follower |
| 7 | Right | Left | Back | Full weight → right | Foot swivels 125° clockwise (CW) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 8 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Turning | Full weight → left | ½ turn clockwise (CW) | Walk forward on the left, turning half way right (CW) |
| 3 | Right | Left | Back | Full weight → right | Foot swivels 180° clockwise (CW) — body does not turn | Right foot steps back |
| & | Left | Right | In place | Full weight → left | — | Left foot closes beside the right |
| 4 | Right | Left | Forward | Full weight → right | — | Right foot steps forward toward the leader (8-count rule) |
| swivel | — | Right | Turning | Pivot on right (weighted) | ½ turn clockwise (CW) | Sharp half-turn swivel to the right on the right foot |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 180° clockwise (CW) — body does not turn | Step back on the left foot, travelling back down the slot |
| 6 | Right | Left | Back | Full weight → right | — | Right foot steps back toward your end |
| 7 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 8 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Exact closed-position offsets on 3&4 are estimates.
- Older curricula count the second half differently or use a coaster ending.
- Lurklurk distributes the follower’s turn as four 90° turns (&, 4, 5, 6).
- Roundalab (Phase V) is a round-dance standard; social teaching varies in how closed the position is.

**Variations (not shown)**

- **Whip with inside turn** — Follower adds a ½ CCW inside turn on 5–6 (Level 3).
- **Whip with outside turn** — Follower adds a ¾ CW spiral on 5 (Level 3).

**Notes**

- Follower turns are placed on 2 (½) and 5 (½), following Roundalab; Lurklurk spreads them as four quarter turns (outlier).

**Sources**

- [RAL5] [Roundalab Phase V West Coast Swing standard (Whip Turn)](https://roundalab.org/wp-content/uploads/Standards/5-WC.pdf) — Round-dance (cued) standard.
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WCSO-WHIP] [West Coast Swing Online — Whip footwork and timing](https://www.westcoastswingonline.com/?p=45526)
- [WW-WHIP] [Westie Wiki — Whip](https://westie.wiki/moves/whip)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)
- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)
- [LURK-W] [lurklurk.org — Whip (Lindy-oriented; outlier)](https://lurklurk.org/lindyhop/m_whip.html)

**Automated checks:** warning `role-sync`: Leader beats [1,2,3,3.5,4,5,6,7,7.5,8] differ from follower beats [1,2,3,3.5,4,4.6,5,6,7,7.5,8].

## <a id="lsp-inside-turn"></a>15 · Left Side Pass with Inside Turn

**Status:** Draft · **Level:** 3 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

A left side pass where the leader raises the hand and the follower turns an extra full turn to the left (inside, CCW): 1½ turns in total.

**Geometry.** Left side pass geometry. Follower rotates 540° CCW instead of 180°. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: left side pass footwork, hand raised on 2. Follower: left side pass footwork with the turn increased to 1½ CCW across 2–4.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps back, starting to turn left (CCW) |
| 2 | Right | Left | Back-diagonal right | Full weight → right | 60° counter-clockwise (CCW) | Right foot steps back and out of the slot to your right; you now face across the slot |
| 3 | Left | Right | Side, to own left | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps to the side as the follower passes |
| & | Right | Left | In place | Full weight → right | 30° counter-clockwise (CCW) | Right foot closes toward the left |
| 4 | Left | Right | Forward-diagonal right | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps forward back onto the slot; you have turned a half turn |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | ¼ turn counter-clockwise (CCW) | Walk forward on the left, turning left (CCW) under the hand |
| 3 | Right | Left | Side, to own right | Full weight → right | ½ turn counter-clockwise (CCW) | Right foot steps, turning a further half turn left |
| & | Left | Right | Crosses in front | Full weight → left | 150° counter-clockwise (CCW) | Left foot steps, still turning left |
| 4 | Right | Left | Back | Full weight → right | 120° counter-clockwise (CCW) | Right foot steps back, finishing 1½ turns, facing the leader |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 135° counter-clockwise (CCW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Turn distribution across 2, 3, &, 4 is an estimate.
- Can also be led as a free spin (UCWDC).

**Variations (not shown)**

- **Free version** — Hand released for the turn and re-caught on 4.

**Notes**

- UCWDC lists it as “Left Side Pass with Follower’s Left (Inside) 1½ Turn”. Turn timing on 3, &, 4 follows West Coast Swing Online’s inside-roll pivots (snippet).

**Sources**

- [UCWDC] [UCWDC West Coast Swing Newcomer IV–II syllabus](https://www.ucwdc.org/wp-content/uploads/2023/01/UCWDC-West-Coast-IV_III_II_Final.pdf) — Names and counts only.
- [WW-LSP] [Westie Wiki — Left Side Pass](https://westie.wiki/moves/left-side-pass)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)

**Automated checks:** no errors, no warnings.

## <a id="passing-tuck"></a>16 · Passing Tuck

**Status:** Draft · **Level:** 3 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

Like a left side pass, but the follower is tucked on 2 and turns clockwise (right) under the leader’s left arm, travelling to the other end. Distinct from the Sugar Tuck, which returns to the same end.

**Geometry.** Left side pass geometry; follower turns ½ CW (after a small CCW wind-up). Ends swap. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: left side pass footwork with a tuck on 2. Follower: left side pass path, 20° CCW wind-up on 2, then ½ CW plus the wind-up across &–4.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps back, starting to turn left (CCW) |
| 2 | Right | Left | Back-diagonal right | Full weight → right | 60° counter-clockwise (CCW) | Right foot steps back and out of the slot to your right; you now face across the slot |
| 3 | Left | Right | Side, to own left | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps to the side as the follower passes |
| & | Right | Left | In place | Full weight → right | 30° counter-clockwise (CCW) | Right foot closes toward the left |
| 4 | Left | Right | Forward-diagonal right | Full weight → left | 30° counter-clockwise (CCW) | Left foot steps forward back onto the slot; you have turned a half turn |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | 20° counter-clockwise (CCW) | Walk forward on the left with a slight wind-up to the left |
| 3 | Right | Left | Side, to own right | Full weight → right | Toes angle ~20° (turnout) — body does not turn | Right foot steps, staying wound up |
| & | Left | Right | Crosses in front | Full weight → left | ¼ turn clockwise (CW) | Left foot steps as you start to unwind to the right (CW) |
| 4 | Right | Left | Back | Full weight → right | 110° clockwise (CW) | Right foot steps back, finishing the clockwise turn facing the leader |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 95° clockwise (CW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Half or one-and-a-half turn both appear (Wikipedia). Half turn shown.
- Turn timing (4 vs 5&6) differs between sources.

**Variations (not shown)**

- **1½ turn** — Follower turns one and a half times clockwise.

**Notes**

- Wikipedia puts the turn on 4; West Coast Swing Online describes it on 5&6.
- Kaye West (snippet) calls the tuck turn right-face (CW).

**Sources**

- [WIKI] [Wikipedia — West Coast Swing](https://en.wikipedia.org/wiki/West_Coast_Swing)
- [WCSO-BP] [West Coast Swing Online — Basic Patterns (overview)](https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/)

**Automated checks:** no errors, no warnings.

## <a id="free-spin"></a>17 · Free Spin (from a Sugar Push)

**Status:** Draft · **Level:** 3 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** L-R → L-R

Sugar push timing; the leader releases the hand and the follower spins one full turn clockwise on 3&4 with no hand, then is re-caught.

**Geometry.** Sugar Push line. Follower adds one full CW turn on 3&4. Same ends. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: sugar push footwork, release after 2, re-catch on 4. Follower: sugar push footwork with one full CW turn across 3, &, 4.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Small step back with the left foot |
| 2 | Right | Left | In place | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps in place; toes straighten to face the follower |
| 3 | Left | Right | Forward | Full weight → left | — | Left foot closes beside the right |
| & | Right | Left | In place | Full weight → right | — | Right foot steps in place |
| 4 | Left | Right | Forward | Full weight → left | — | Left foot steps forward a little |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Forward | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Walk forward on the left foot |
| 3 | Right | Left | Forward | Full weight → right | 120° clockwise (CW) | Right foot closes as you start to spin right (CW) |
| & | Left | Right | In place | Full weight → left | 120° clockwise (CW) | Left foot steps, spinning |
| 4 | Right | Left | Back | Full weight → right | 120° clockwise (CW) | Right foot steps back, finishing one full turn facing the leader |
| 5 | Left | Right | Back | Full weight → left | Foot swivels 105° clockwise (CW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Can also be led from a left side pass or tuck (Westie Wiki).
- Hold before the spin is sometimes right-to-right (UCWDC).

**Variations (not shown)**

- **Right-hand prep** — Started from a right-to-right hold (UCWDC).

**Notes**

- UCWDC: “Free Spin (Preceded by Sugar Push)”. Westie Wiki: about 360° CW on 3& and 4.

**Sources**

- [UCWDC] [UCWDC West Coast Swing Newcomer IV–II syllabus](https://www.ucwdc.org/wp-content/uploads/2023/01/UCWDC-West-Coast-IV_III_II_Final.pdf) — Names and counts only.
- [WW-FS] [Westie Wiki — Free Spin](https://westie.wiki/moves/free-spin)
- [WW-ST] [Westie Wiki — Sugar Tuck](https://westie.wiki/moves/sugar-tuck)

**Automated checks:** no errors, no warnings.

## <a id="throwout-from-closed"></a>18 · Throwout from Closed

**Status:** Draft · **Level:** 3 · **Rhythm:** 1, 2, 3&4, 5&6 · **Hold:** closed → L-R

From closed position, both dancers turn a quarter turn counter-clockwise and the follower is sent out into open position at the end of the slot.

**Geometry.** Starts in closed position across the slot; ends in open position along it. Both ¼ CCW. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: L forward-side (¼ CCW), R close, L-R-L triple, anchor. Follower: R side-back (¼ CCW), L close, R-L-R travelling back, anchor.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Forward-diagonal left | Full weight → left | 45° counter-clockwise (CCW) | Left foot steps forward-and-side, starting a quarter turn left |
| 2 | Right | Left | In place | Full weight → right | 35° counter-clockwise (CCW) | Right foot closes, continuing to turn |
| 3 | Left | Right | Forward | Full weight → left | 10° counter-clockwise (CCW) | Left foot steps; you now face down the slot |
| & | Right | Left | In place | Full weight → right | Toes angle ~10° (turnout) — body does not turn | Right foot steps in place |
| 4 | Left | Right | Forward | Full weight → left | — | Left foot steps forward a little |
| 5 | Right | Left | Back | Full weight → right | Toes angle ~15° (turnout) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 6 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Back-diagonal right | Full weight → right | 45° counter-clockwise (CCW) | Right foot steps side-and-back, starting a quarter turn left |
| 2 | Left | Right | In place | Full weight → left | 25° counter-clockwise (CCW) | Left foot closes, continuing to turn |
| 3 | Right | Left | Back | Full weight → right | 20° counter-clockwise (CCW) | Right foot steps back, travelling out along the slot |
| & | Left | Right | Back | Full weight → left | Toes angle ~20° (turnout) — body does not turn | Left foot steps back |
| 4 | Right | Left | Back | Full weight → right | — | Right foot steps back to arm’s length |
| 5 | Left | Right | Back | Full weight → left | Toes angle ~15° (turnout) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 6 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Closed-position offsets and travel distances are estimates.
- Alternative follower footwork (forward run with a sharp turn, or a French cross) exists (rounddancing.net).

**Variations (not shown)**

- **Roundalab 1&2, 3&4** — Round-dance timing.

**Notes**

- UCWDC lists a 6-count throw-out to open position; Roundalab counts it 1&2, 3&4. The 6-count social timing is shown.

**Sources**

- [RAL4] [Roundalab Phase IV West Coast Swing standard (round-dance)](https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf) — Round-dance (cued) standard; complete per-role footwork.
- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [UCWDC] [UCWDC West Coast Swing Newcomer IV–II syllabus](https://www.ucwdc.org/wp-content/uploads/2023/01/UCWDC-West-Coast-IV_III_II_Final.pdf) — Names and counts only.
- [WCSO-P2] [West Coast Swing Online — Basics part 2 (starter, throwout)](https://www.westcoastswingonline.com/west-coast-swing-basics-part-2/)

**Automated checks:** no errors, no warnings.

## <a id="whip-inside-turn"></a>19 · Whip with Inside Turn

**Status:** Draft · **Level:** 3 · **Rhythm:** 1, 2, 3&4, 5, 6, 7&8 · **Hold:** L-R → L-R

A basic whip where, on 5–6, the follower turns a half turn to the LEFT (inside, CCW) under the raised hands instead of swivelling right. The follower’s net rotation is zero.

**Geometry.** Whip geometry. Follower: ½ CW then ½ CCW (net 0°). Leader: 360° CW. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: basic whip. Follower: basic whip 1–4; on 5 L back turning ½ CCW, 6 R back facing the leader; anchor.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Left foot steps back |
| 2 | Right | Left | Crosses in front | Full weight → right | 45° clockwise (CW) | Right foot crosses in front toward the follower’s right side, starting to turn right (CW) |
| 3 | Left | Right | Side, to own left | Full weight → left | 45° clockwise (CW) | Left foot steps to the side, swivelling a quarter turn right |
| & | Right | Left | In place | Full weight → right | 60° clockwise (CW) | Right foot recovers, turning further right |
| 4 | Left | Right | Forward | Full weight → left | 30° clockwise (CW) | Left foot steps forward; you have turned half way and face your original end |
| 5 | Right | Left | Crosses in front | Full weight → right | 70° clockwise (CW) | Right foot crosses behind the left, continuing to turn right |
| 6 | Left | Right | Forward | Full weight → left | 110° clockwise (CW) | Left foot steps forward onto the slot; one full turn complete, facing the follower |
| 7 | Right | Left | Back | Full weight → right | Foot swivels 125° clockwise (CW) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 8 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Turning | Full weight → left | ½ turn clockwise (CW) | Walk forward on the left, turning half way right (CW) |
| 3 | Right | Left | Back | Full weight → right | Foot swivels 180° clockwise (CW) — body does not turn | Right foot steps back |
| & | Left | Right | In place | Full weight → left | — | Left foot closes beside the right |
| 4 | Right | Left | Forward | Full weight → right | — | Right foot steps forward toward the leader |
| 5 | Left | Right | Turning | Full weight → left | 120° counter-clockwise (CCW) | Left foot steps back as you turn left (CCW) under the hands |
| 6 | Right | Left | Back | Full weight → right | 60° counter-clockwise (CCW) | Right foot steps back, finishing the inside turn facing the leader |
| 7 | Left | Right | Back | Full weight → left | Foot swivels 75° counter-clockwise (CCW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 8 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Only one detailed source (rounddancing.net). Turn split between 5 and 6 is an estimate.

**Notes**

- From rounddancing.net (whip inside turn).

**Sources**

- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WW-WHIP] [Westie Wiki — Whip](https://westie.wiki/moves/whip)

**Automated checks:** no errors, no warnings.

## <a id="whip-outside-turn"></a>20 · Whip with Outside Turn

**Status:** Draft · **Level:** 3 · **Rhythm:** 1, 2, 3&4, 5, 6, 7&8 · **Hold:** L-R → L-R

A basic whip where the follower adds a three-quarter clockwise spiral on 5 and steps forward on 6 to face the leader — two full turns clockwise in total.

**Geometry.** Whip geometry. Follower 720° CW. Leader 360° CW. Same ends (each dancer finishes at their own end)

**Convention chosen.** Leader: basic whip. Follower: basic whip 1–4; 5 spiral ¾ CW, 6 R turning to face the leader; anchor.

**Leader count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Left | Right | Back | Full weight → left | — | Left foot steps back |
| 2 | Right | Left | Crosses in front | Full weight → right | 45° clockwise (CW) | Right foot crosses in front toward the follower’s right side, starting to turn right (CW) |
| 3 | Left | Right | Side, to own left | Full weight → left | 45° clockwise (CW) | Left foot steps to the side, swivelling a quarter turn right |
| & | Right | Left | In place | Full weight → right | 60° clockwise (CW) | Right foot recovers, turning further right |
| 4 | Left | Right | Forward | Full weight → left | 30° clockwise (CW) | Left foot steps forward; you have turned half way and face your original end |
| 5 | Right | Left | Crosses in front | Full weight → right | 70° clockwise (CW) | Right foot crosses behind the left, continuing to turn right |
| 6 | Left | Right | Forward | Full weight → left | 110° clockwise (CW) | Left foot steps forward onto the slot; one full turn complete, facing the follower |
| 7 | Right | Left | Back | Full weight → right | Foot swivels 125° clockwise (CW) — body does not turn | Right foot steps back behind the left (3rd position), toes slightly out |
| & | Left | Right | In place | Full weight → left | — | Replace weight onto the left foot in place |
| 8 | Right | Left | In place | Full weight → right | — | Settle onto the right foot; keep the stretch |

**Follower count by count**

| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |
|---|---|---|---|---|---|---|
| 1 | Right | Left | Forward | Full weight → right | — | Walk forward on the right foot |
| 2 | Left | Right | Turning | Full weight → left | ½ turn clockwise (CW) | Walk forward on the left, turning half way right (CW) |
| 3 | Right | Left | Back | Full weight → right | Foot swivels 180° clockwise (CW) — body does not turn | Right foot steps back |
| & | Left | Right | In place | Full weight → left | — | Left foot closes beside the right |
| 4 | Right | Left | Forward | Full weight → right | — | Right foot steps forward toward the leader |
| 5 | Left | Right | Turning | Full weight → left | ¾ turn clockwise (CW) | Spiral three-quarters to the right (CW) as the left foot steps back down the slot |
| 6 | Right | Left | Turning | Full weight → right | ¾ turn clockwise (CW) | Right foot steps as you finish turning right to face the leader |
| 7 | Left | Right | Back | Full weight → left | Foot swivels 255° clockwise (CW) — body does not turn | Left foot steps back behind the right (3rd position), toes slightly out |
| & | Right | Left | In place | Full weight → right | — | Replace weight onto the right foot in place |
| 8 | Left | Right | In place | Full weight → left | — | Settle onto the left foot; keep the stretch |

**Uncertainties / needs instructor review**

- Only one detailed source. How the second 360° is split between 5 and 6 is an estimate.

**Notes**

- From rounddancing.net (whip outside turn).

**Sources**

- [RDN] [rounddancing.net — West Coast Swing figures](https://www.rounddancing.net/dance/figures/westcoast.html)
- [WW-WHIP] [Westie Wiki — Whip](https://westie.wiki/moves/whip)

**Automated checks:** no errors, no warnings.
