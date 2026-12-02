# Instructor review guide

Thank you for reviewing SLOT. Your review is the only thing that can move a pattern to **Instructor-reviewed**. Until then, the app tells learners plainly that it has not been reviewed.

## What to review (about 10 minutes per pattern)

1. Open the pattern page, e.g. `/patterns/sugar-push`.
2. Read **Convention chosen** and **Uncertainties** at the bottom. These show which reading of the sources was used and where sources disagree.
3. Step through the **count tables** for each role. For every count check:
   - the moving foot;
   - the direction;
   - placement (e.g. 3rd position);
   - weight (full, partial or touch);
   - facing and rotation (CW/CCW as seen from above);
   - connection.
4. Watch the floor in **Step** mode at 60 BPM. Then use **Leader-oriented** and **Follower-oriented** views to check each role from that dancer's point of view.
5. Open the **contact sheet** (`/patterns/<id>/contact?role=leader` and `?role=follower`) for a one-page overview.
6. Check **Common mistakes** and **Drills** for anything misleading.

## How to report

For each issue, note:

- the pattern id;
- the role;
- the count;
- what is shown;
- what you teach instead;
- whether yours is a convention difference or an error.

The validation report (`docs/choreography-validation.md`) has the same tables in text form, which is handy for marking up.

## Promoting a pattern

When a pattern has been reviewed and corrected, a maintainer should:

1. Edit the pattern file in `src/data/patterns/`. Keep `convention` and `uncertainties` accurate, and add the reviewer as a note (name only with their permission).
2. Allow `Instructor-reviewed` in `src/engine/validate.ts` **only for that pattern**, for example via a reviewed-ids list with the reviewer and date. Today the validator rejects that status for every pattern on purpose.
3. Run `npm run validate` and `npm run docs:validation`, then commit.

Never set Instructor-reviewed without a real, qualified human reviewer.

## Full-body layer

The body, hand and connection layer is newer and less settled than the footwork. Every layer is marked **Documented**, **Representative** or **Unresolved**; none is instructor-reviewed.

1. On the pattern page, open **Body & hands, count by count** (`/patterns/<id>#body`). For each count check the shoulders, the hand height and trend, the connection events and the instruction text.
2. Open the **hand explorer** (`/patterns/<id>/hands`). Step through the connection events. Check when hands rise, lower, connect and release, and how high they are (side view).
3. Open the **full-body contact sheet** (`/patterns/<id>/body-sheet`), in 3D and in the Side view (`?view=side`).
4. Check especially:
   - the counts when hands rise and lower in the underarm turn and sugar tuck;
   - whether the hand should stay held over the head in the tuck turn;
   - closed-position contacts and their timing in the whip, and the whip footwork positions that were widened for body clearance (see `full-body-choreography-validation.md`);
   - shoulder turn relative to the feet;
   - any wording that suggests pushing or pulling with the arms.
5. Report issues as for footwork, adding the beat (fractional beats such as 2.5 are fine) and which view you saw it in.

To promote a body layer after review, edit its track in `src/body/tracks/`, update `status`, `convention` and `uncertainties`, and extend `BodyVerification` with an explicit reviewed state only for that track, with the reviewer and date. The unit tests currently reject any instructor claim on purpose.
