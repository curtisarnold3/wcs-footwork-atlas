# Full-body choreography validation

This document records what the full-body layer ("Beyond the Footprints") shows for each pattern, where it comes from, and how sure we are. It sits beside [`choreography-validation.md`](choreography-validation.md), which covers footwork.

**No part of the body, hand or connection layer has been reviewed by a human instructor.** The highest status any layer carries is *Documented*, meaning a source states it directly. Software checks show the drawings are physically coherent; they do not show the dancing is taught correctly.

## Verification levels

| Level | Meaning |
| --- | --- |
| **Documented** | A cited source states this directly (for example, "leader's left to follower's right", "hands low", "joined hands stay at waist height in the whip"). |
| **Representative** | Drawn to agree with the sources, but the exact angle, height, count or timing is ours. Most body detail is here, because no source gives elbow angles, shoulder rotation in degrees or hand heights in centimetres. |
| **Unresolved** | Sources disagree or say nothing; one option is shown and the alternatives are listed on the pattern page. |

There is deliberately no "instructor-reviewed" value in the body data model (`BodyVerification` in `src/body/types.ts`), and a unit test fails if any track's status mentions instructor review.

## How the figures are derived

- **Feet are not duplicated.** Every figure is solved from `poseAt(pattern, role, beat)`, the same footwork function that draws the footprints. Ankles sit on the footprints; the pelvis follows a smoothed path between the feet; knees come from two-bone IK.
- **Upper body is authored as sparse keys** (`BodyTrack` in `src/body/tracks/*`). Torso keys give shoulder turn relative to the feet, forward/back lean and knee softness at chosen beats. Hand links give which hands (or hand-to-body contacts) are joined, from when to when, and the qualitative height level at chosen beats.
- **Heights are words, not numbers.** Levels are low, waist, mid, chest, shoulder, raised and overhead, mapped to a fraction of body height (waist = 0.6 H, overhead = follower height + 0.1 m). Both roles use the same height (1.72 m) because the figures stand for roles, not bodies.
- **Joined hands share one point.** It is clamped into both dancers' reach, so a joined hand can never be drawn detached. Approach and release are blended over a fraction of a beat, and a released contact point is frozen where it let go.
- **Movement between counts is real.** Hand rises, swivels and releases can be keyed on fractional beats (e.g. the underarm turn's hand is over the follower's head from beat 2.5; the whip's swivel is at 4.6). Rotation follows the footwork's unwrapped angles, so turns never reverse direction.

## Automated checks (`src/body/validate.ts`)

Every track is sampled every 0.05 beat. Errors fail the unit tests; warnings are reported.

- Limb lengths constant; shoulder girdle within its protraction range; left/right identity of shoulders and hips never swaps.
- Elbow ≥ 25°, knee ≥ 95°, no backward-bending knee; no arm over-extension.
- Own hand or elbow not inside own torso; hand not through own head.
- Planted feet do not slide; no body teleport (> 0.15 m per sample); no hand jump (> 0.16 m per sample).
- Body rotation never runs against the footwork's turn direction.
- Torsos never clip (< 0.16 m error, < 0.22 m warning); heads never overlap; no hand or forearm through the partner's head.
- A hand is never in two connections at once; joined hands never more than 7 cm apart (body contacts 6 cm); connection-reach warning when the hold has to stretch; no connection jumps.
- No status claims instructor review.

Chained sequences (Builder) are checked the same way: `tests/unit/body-chain.test.ts` merges six preset sequences and requires zero errors, a single continuous lead-hand link and no release at the joins.

## Footwork change made for body clearance (Basic Whip)

Drawing full bodies exposed a problem the footprints alone could not show: in the Basic Whip, the existing footwork estimates had the follower's centre passing 10–13 cm from the leader's centre during 3&4, which puts the two torsos inside each other. The footwork positions were estimates (the footwork doc already says distances are chosen for clarity), so they were widened, keeping every count, foot, direction and turn the same:

| Role | Count | Before → after (x, y in metres) |
| --- | --- | --- |
| Leader | 2 | (−0.47, 0.13) → (−0.45, 0.25) |
| Leader | 3 | (−0.30, 0.20) → (−0.27, 0.36) |
| Leader | & | (−0.30, 0.08) → (−0.26, 0.24) |
| Leader | 4 | (−0.42, −0.06) → (−0.32, 0.10) |
| Leader | 5 | (−0.50, 0.10) → (−0.44, 0.24) |
| Follower | 3 | (−0.72, 0.03) → (−0.72, −0.03) |
| Follower | & | (−0.74, 0.20) → (−0.74, 0.14) |
| Follower | 4 | (−0.58, 0.04) → (−0.58, 0.00) |
| Follower | 5 | (0.05, −0.07) → (0.05, −0.12) |

All existing footwork tests still pass after the change. The positions remain estimates; this should be part of an instructor's review of the whip.

## Patterns

Sections below are generated from the track data (`src/body/tracks/*`) and the validator, so they match what the site draws.

### Starter Step (`starter-step`)

| Layer | Status |
| --- | --- |
| Footwork | Source-reviewed (unchanged) |
| Body movement | Representative |
| Hand placement | Unresolved |
| Partner connection | Representative |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** Open position, leader’s left to follower’s right at about waist height, shoulders square to each other. The first triple is danced in place; the second settles back like an anchor, so the arms lengthen into a light stretch ready for the first pattern.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–4 | Representative | 0: waist; 2: waist; 4: mid | WCSO-CONN, TULSA |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{lean 0, flex 0.2} · 2{lean 0, flex 0.3} · 3{lean -1, flex 0.35} · 4{lean -2, flex 0.3}
- Follower: 0{lean 0, flex 0.2} · 2{lean 0, flex 0.3} · 3{lean -1, flex 0.35} · 4{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand at about waist height.

**Upper-body uncertainties**

- Whether the starter is danced open or closed varies by school (closed: UCWDC, Westie Wiki; open hold is the app’s default).
- Westie Wiki’s closed starter releases the hand on the back during the second triple; no source gives an exact count. Not drawn.
- No source gives arm angles or exact hand height for the starter.
- The footwork page treats the starter as a solo drill (no hold); the figure view shows it danced with a partner.

**Sources.** WCSO-BEG — West Coast Swing Online — West Coast Swing for Beginners; WCSO-P2 — West Coast Swing Online — Basics part 2 (starter, throwout); WW-START — Westie Wiki — Starter Step (closed starter, release on the second triple); UCWDC — UCWDC West Coast Swing Newcomer IV–II syllabus; WCSO-CONN — West Coast Swing Online — Improve my connection (telephone-wire arms, stretch)

**Automated checks.** 0 errors, 0 warnings.

### Sugar Push (`sugar-push`)

| Layer | Status |
| --- | --- |
| Footwork | Cross-referenced (unchanged) |
| Body movement | Representative |
| Hand placement | Documented |
| Partner connection | Documented |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** One-hand hold, leader’s left to follower’s right, kept low (about waist height) the whole time. Hands are lowest and elbows most folded at the compression on 3&; arms lengthen into the stretch on 5&6. Both dancers stay square to each other; nobody turns.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–6 | Documented | 0: mid; 1: mid; 2: waist; 3.5: waist b0.5; 4: waist; 5: waist; 6: mid | RAL4, WW-SP, WCSO-CONN, TULSA |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean -1} · 2{lean 2} · 3.5{lean 5, flex 0.35} · 4{lean 3, flex 0.3} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}
- Follower: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean 1} · 2{lean 4} · 3.5{lean 6, flex 0.35} · 4{lean 1, flex 0.3} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand, low throughout; no release.

**Upper-body uncertainties**

- No source gives hand heights or elbow angles as numbers; heights and bends shown are representative.
- Compression peak: 3& (West Coast Swing Online, Dance Manny) vs 3&4 (Westie Wiki). Shown building from 2 to a peak at 3&.
- Torso lean at compression is drawn small (about 5°) to show “centre forward of the feet”; sources give no angle.
- Free-hand position in open patterns is not described by any WCS source; drawn relaxed by the hip.
- Two-hand hold is common in classes (Westie Wiki); not shown here.

**Sources.** WCSO-CONN — West Coast Swing Online — Improve my connection (telephone-wire arms, stretch); WCSO-COMP — West Coast Swing Online — Staying into compression (sugar push frame); WW-SP — Westie Wiki — Sugar Push; RAL4 — Roundalab Phase IV West Coast Swing standard (round-dance); TULSA — Tulsa Swing Dance Club — Student cheat sheet (grip, waist-height drill, anchor stretch); RDN-LF — rounddancing.net — Lead and follow in West Coast Swing (low hands, forearm frame); MANNY — Dance Manny — West Coast Swing break down; DFFM — Dance Flow Fort Myers — West Coast Swing pass (soft elbows, no hand-driven turns)

**Automated checks.** 0 errors, 0 warnings.

### Left Side Pass (`left-side-pass`)

| Layer | Status |
| --- | --- |
| Footwork | Cross-referenced (unchanged) |
| Body movement | Representative |
| Hand placement | Documented |
| Partner connection | Representative |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** Leader’s left to follower’s right, low the whole time; no release. The joined hands drift up a little as the follower passes and the distance grows (telephone-wire image), never into an arch. Shoulders follow the footwork turn: leader about ¼ CCW by 2 and ½ by 4; follower turns CCW through 3& to face the leader on 4.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–6 | Documented | 0: mid; 1: waist; 2: waist; 3.5: mid; 4: mid; 5: waist; 6: mid | WW-LSP, RAL4 |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{shoulders 10, lean -1} · 2{shoulders 10, lean 0} · 3.5{shoulders 0} · 4{shoulders 0, lean 1} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}
- Follower: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean 2} · 2{lean 2, head 0} · 3{head 10} · 4{head 0, lean 0} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand, kept low; no release.

**Upper-body uncertainties**

- No source says whether the leader’s left arm crosses in front of the body or stays at the side while the leader turns; drawn in front, elbow soft.
- Leader’s shoulder angle at count 2 comes from the Roundalab footwork, not from a stated shoulder cue.
- Hand heights are representative; sources only say “low”.
- A slight shoulder lead (about 10°) on 1–2 is drawn to show the leader opening the lane; it is a representative styling choice.

**Sources.** WW-LSP — Westie Wiki — Left Side Pass; RAL4 — Roundalab Phase IV West Coast Swing standard (round-dance); RDN-LSP — rounddancing.net — The Left Side Pass; WCSO-CONN — West Coast Swing Online — Improve my connection (telephone-wire arms, stretch); RDN-LF — rounddancing.net — Lead and follow in West Coast Swing (low hands, forearm frame)

**Automated checks.** 0 errors, 0 warnings.

### Right Side Pass — Underarm Turn (`underarm-turn`)

| Layer | Status |
| --- | --- |
| Footwork | Cross-referenced (unchanged) |
| Body movement | Representative |
| Hand placement | Unresolved |
| Partner connection | Representative |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** Leader’s left to follower’s right, held loosely so it can pivot. The hand rises across counts 1–2 to about the follower’s face height on the follower’s right side, passes just above the follower’s head on 3& as the follower turns CCW underneath, comes down in front of the follower on 4 and is back at waist height for the anchor. Elbows stay soft even when raised.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–6 | Unresolved | 0: mid; 1: mid; 2: raised b0.8; 2.5: overhead @follower-head; 3.5: overhead @follower-head; 3.8: raised @follower-front; 4.2: chest @follower-front; 5: waist; 6: mid | WW-RSP, RAL4, RDN-EUM, DFFM, KW-14 |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean -1} · 2{lean 0} · 4{lean 1} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}
- Follower: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean 2} · 2{lean 1} · 2.6{shoulders 0} · 3{shoulders 12, lean 0} · 3.6{shoulders 0} · 4{lean 0} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand; raised for the turn, loose grip so it can pivot.
- 1 — Raise: Leader’s left hand ↔ Follower’s right hand. Rises to raised (about the follower’s eye level) by beat 2
- 2 — Raise: Leader’s left hand ↔ Follower’s right hand. Rises to over the follower’s head by beat 2.5
- 2.5 — Over the head: Leader’s left hand ↔ Follower’s right hand. Joined hands pass just above the follower’s head while the follower turns CCW underneath.
- 3.5 — Lower: Leader’s left hand ↔ Follower’s right hand. Lowers to raised (about the follower’s eye level) by beat 3.8
- 3.8 — Lower: Leader’s left hand ↔ Follower’s right hand. Lowers to chest height by beat 4.2
- 4.2 — Lower: Leader’s left hand ↔ Follower’s right hand. Lowers to waist height by beat 5

**Upper-body uncertainties**

- When the hand rises: count 1 (rounddancing.net), across 1–2 (Westie Wiki), on step 2 (Roundalab), “by 2” (Dance Flow). Shown rising across 1–2.
- No WCS source says when the hand lowers; shown lowering through 4 and at waist by 5.
- The over-the-head (“halo”) path appears only in East Coast / ballroom sources; it is drawn as a small arc above the follower’s head.
- Westie Wiki says the follower “turns right”; Roundalab and others say left (CCW). CCW is shown, matching the footwork.
- Hand heights and elbow bends are representative; sources give only words like “low” or “face height”.

**Sources.** WW-RSP — Westie Wiki — Right Side Pass; RAL4 — Roundalab Phase IV West Coast Swing standard (round-dance); RDN-EUM — rounddancing.net — Guest article: West Coast Swing; DFFM — Dance Flow Fort Myers — West Coast Swing pass (soft elbows, no hand-driven turns); KW-14 — Kaye West — Underarm turns in swing rhythms (East Coast; non-WCS comparison); WCSO-CONN — West Coast Swing Online — Improve my connection (telephone-wire arms, stretch)

**Automated checks.** 0 errors, 0 warnings.

### Right Side Pass — Simple (hand low) (`right-side-pass`)

| Layer | Status |
| --- | --- |
| Footwork | Source-reviewed (unchanged) |
| Body movement | Representative |
| Hand placement | Documented |
| Partner connection | Representative |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** Same body movement as the underarm turn, but the joined hands stay low (about waist height) the whole time: the follower passes the leader’s right side without going under the arm.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–6 | Documented | 0: mid; 1: waist; 2: waist; 3.5: mid; 4: mid; 5: waist; 6: mid | WW-RSP |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean -1} · 2{lean 0} · 4{lean 1} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}
- Follower: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean 2} · 2{lean 1} · 2.6{shoulders 0} · 3{shoulders 12, lean 0} · 3.6{shoulders 0} · 4{lean 0} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand, low; no arch.

**Upper-body uncertainties**

- Westie Wiki says the follower “turns right”; Roundalab and others say left (CCW). CCW is shown, matching the footwork.
- Hand heights and elbow bends are representative; sources give only words like “low” or “face height”.
- Naming varies (side pass, outside pass, right side pass).

**Sources.** WW-RSP — Westie Wiki — Right Side Pass; RAL4 — Roundalab Phase IV West Coast Swing standard (round-dance); WCSO-CONN — West Coast Swing Online — Improve my connection (telephone-wire arms, stretch)

**Automated checks.** 0 errors, 0 warnings.

### Sugar Tuck (`sugar-tuck`)

| Layer | Status |
| --- | --- |
| Footwork | Cross-referenced (unchanged) |
| Body movement | Representative |
| Hand placement | Unresolved |
| Partner connection | Representative |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** Leader’s left to follower’s right throughout (no release in this version). On 2 the leader draws the joined hand in toward the centre and starts to raise it; on 3& the couple is in compression with the hand at about chest height and the follower’s shoulders wound slightly left. On 4–5 the hand is held over the follower’s head while the follower turns one full turn clockwise underneath; it lowers to waist height by 6.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–6 | Unresolved | 0: mid; 1: waist; 2: mid @leader-front; 3: chest b0.5; 3.5: chest b0.5; 4.1: overhead @follower-head; 5: overhead @follower-head; 5.6: chest @follower-front; 6: waist | WW-ST, RAL4, RDN |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean -1, shoulders 0} · 2{lean 2} · 3{shoulders -10, lean 4} · 3.5{shoulders -10, lean 4} · 4.5{shoulders 0, lean 1} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}
- Follower: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean 1, shoulders 0} · 2{lean 3, shoulders 8} · 3.5{shoulders 15, lean 5} · 4{shoulders 0, lean 1} · 5{lean -1, flex 0.35} · 6{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand; drawn in on 2, high for the turn, loose grip on 4.
- 2 — Raise: Leader’s left hand ↔ Follower’s right hand. Rises to chest height by beat 3
- 3.5 — Raise: Leader’s left hand ↔ Follower’s right hand. Rises to over the follower’s head by beat 4.1
- 4.1 — Over the head: Leader’s left hand ↔ Follower’s right hand. Hand held over the follower’s head while the follower turns clockwise underneath.
- 5 — Lower: Leader’s left hand ↔ Follower’s right hand. Lowers to chest height by beat 5.6
- 5.6 — Lower: Leader’s left hand ↔ Follower’s right hand. Lowers to waist height by beat 6

**Upper-body uncertainties**

- Tuck count differs: 2 vs 3&4 vs 4 between sources; shown starting on 2.
- Peak hand height is not agreed: “eye level” comes only from a round-dance note; most WCS sources say nothing. Chest height on 3& is a representative choice.
- Some sources treat the turn as effectively a free spin (Westie Wiki free sugar tuck); here the hand stays held over the head.
- The leader’s slight left-shoulder lead on 3–4 follows Roundalab; drawn as about 10°.
- Follower wind-up angle on 3& (about 15° on top of the footwork) is representative.

**Sources.** WW-ST — Westie Wiki — Sugar Tuck; RAL4 — Roundalab Phase IV West Coast Swing standard (round-dance); RDN — rounddancing.net — West Coast Swing figures; WCSO-COMP — West Coast Swing Online — Staying into compression (sugar push frame); WCSO-CONN — West Coast Swing Online — Improve my connection (telephone-wire arms, stretch)

**Automated checks.** 0 errors, 25 warnings (connection-reach).

### Basic Whip (`basic-whip`)

| Layer | Status |
| --- | --- |
| Footwork | Cross-referenced (unchanged) |
| Body movement | Representative |
| Hand placement | Unresolved |
| Partner connection | Representative |
| Complete pattern | Not instructor-reviewed |

**Convention shown.** Leader’s left to follower’s right stays joined at about waist height throughout, never raised into an arch. The leader’s right hand arrives on the follower’s back around count 2 and settles on the left shoulder blade by 3&4 (closed or near-closed position, bodies in a slight V). The follower’s left hand rests on the leader’s right upper arm or shoulder over the same counts. Both contacts are released during 6, so the couple is open again for the anchor.

**Hand connections and keyframes**

| Connection | Beats | Status | Keys (beat: height, anchor) | Sources |
| --- | --- | --- | --- | --- |
| Leader’s left hand ↔ Follower’s right hand | 0–8 | Documented | 0: mid; 1: waist; 2: waist b0.4; 4: mid b0.3; 4.35: mid b0.35 off(0,-0.14); 4.6: mid b0.42 off(0,-0.1); 4.8: mid @leader-front; 5.3: mid @leader-front; 5.8: mid b0.5; 6: waist; 7: waist; 8: mid | WW-WHIP, RAL5 |
| Leader’s right hand ↔ Follower’s left shoulder blade | 2.5–5.3 (approach 0.6) (depart 0.6) | Unresolved | 2.5: shoulder | WW-WHIP, RAL5, WCSO-COMP, WCSO-CLOSED |
| Leader’s right shoulder / upper arm ↔ Follower’s left hand | 3.2–5.3 (approach 0.5) (depart 0.6) | Representative | 3.2: shoulder | WCSO-CLOSED, KW-13 |

**Torso keyframes** (degrees: shoulders relative to the feet, lean + = forward; flex = knee softness 0–1)

- Leader: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean -1} · 2{lean 1} · 4{lean 2, flex 0.35} · 6{lean 0, flex 0.3} · 7{lean -1, flex 0.35} · 8{lean -2, flex 0.3}
- Follower: 0{shoulders 0, pelvis 0, head 0, lean -2, flex 0.3} · 1{lean 1} · 2{lean 1} · 4{lean 3, flex 0.35} · 5{lean 0} · 6{lean -1, flex 0.3} · 7{lean -1, flex 0.35} · 8{lean -2, flex 0.3}

**Hand events**

- 0 — Hold: Leader’s left hand ↔ Follower’s right hand. Leader’s left hand to follower’s right hand at about waist height; no arch.
- 2.5 — Into closed position: Leader’s right hand ↔ Follower’s left shoulder blade. Leader’s right hand on the follower’s left shoulder blade (closed or near-closed position).
- 3.2 — Into closed position: Leader’s right shoulder / upper arm ↔ Follower’s left hand. Follower’s left hand rests lightly on the leader’s right upper arm / shoulder.
- 5.3 — Back to open: Leader’s right hand ↔ Follower’s left shoulder blade. Released after beat 5.3
- 5.3 — Back to open: Leader’s right shoulder / upper arm ↔ Follower’s left hand. Released after beat 5.3

**Upper-body uncertainties**

- Right-hand placement count: 2, 3, or 3&4 between sources; shown arriving across 2 and settled by 3&.
- Release count: during 6, or the & after 7, between sources; shown leaving the back after 5 and fully released during 6.
- No WCS source gives timing for the follower’s left hand; shown on the leader’s right shoulder from about 3 to 5& (representative).
- How closed the position is varies with teacher and style; the gap between the bodies is drawn small but not touching.
- Roundalab (Phase V) is a round-dance standard; social teaching varies.

**Sources.** WW-WHIP — Westie Wiki — Whip; RAL5 — Roundalab Phase V West Coast Swing standard (Whip Turn); WCSO-WHIP2 — West Coast Swing Online — West Coast Swing Whip; WCSO-CLOSED — West Coast Swing Online — Dancing in closed position; WCSO-COMP — West Coast Swing Online — Staying into compression (sugar push frame); KW-13 — Kaye West — Lesson 13, Triple Swing (East Coast; non-WCS comparison)

**Automated checks.** 0 errors, 0 warnings.
## Patterns without full-body choreography

The Level 2 foundations (other than the starter step) and the Level 3 patterns have no body track. Their pages keep every footwork view; the figure views are switched off and labelled "not authored yet", and the Builder and Practice Studio fall back to footprints for them. Nothing is generated for them automatically, because the brief forbids inventing upper-body choreography.

## Notes on warnings

The Sugar Tuck reports `connection-reach` warnings around the turn: with the hand held above the follower's head while she turns, the shared hand point sits at the edge of both dancers' comfortable reach. The hand is still drawn joined (no errors). Whether the real hold loosens here, or the leader steps closer, is part of the open question of whether the tuck turn is held or nearly free (see its uncertainties).

## What a reviewer should check

See [`instructor-review-guide.md`](instructor-review-guide.md#full-body-layer). In short, for each pattern: the counts when hands rise, lower, connect and release; the hand height at each of those moments; the closed-position contacts in the whip; how much the shoulders turn relative to the feet; and whether any instruction text implies pushing or pulling.
