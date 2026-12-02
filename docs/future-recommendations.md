# Future recommendations

1. **Instructor review programme.** Get two or more qualified WCS instructors to review the seven core patterns first, then the foundations, then Level 3. Add a reviewed-ids mechanism to the validator.
2. **Convention switcher.** Let learners pick between documented alternatives, e.g. tap vs triple on 3 in the sugar push, coaster vs 3rd-position anchor, or French cross vs triple in the pass. These are already listed as variations in the data.
3. **Measured distances.** Calibrate step lengths against filmed overhead footage of instructors at two or three tempos.
4. **Music.** Let users load their own audio file (kept local), with tap tempo and phrase markers. The metronome already shares the transport.
5. **Builder continuity.** Align on both dancers (least squares) rather than only the leader frame, and model the hand-hold state through a sequence.
6. **More patterns.** Starter variations, push breaks with turns, a basket whip, a tuck whip, and a reverse whip, each with sources.
7. **Export.** Share a sequence by URL (already supported via `?seq=`), export practice history, and add PDF export of the print sheets.
8. **Assistive-technology testing** with VoiceOver, TalkBack and NVDA users, plus Safari and Firefox runs in CI.
9. **CI.** Run `npm run validate` and the Playwright suite on every PR, and regenerate the validation doc and contact sheets as artifacts.
10. **PWA / offline** for practice spaces with poor reception.
