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
