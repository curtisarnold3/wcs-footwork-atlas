import type { Source } from '../engine/types';

/** Source registry. Keys match docs/research-notes.md and docs/choreography-validation.md. */
export const SOURCES = {
  WCSO_BP: { id: 'WCSO-BP', title: 'West Coast Swing Online — Basic Patterns (overview)', url: 'https://www.westcoastswingonline.com/west-coast-swing-basic-patterns/' },
  WCSO_BEG7: { id: 'WCSO-BEG7', title: 'West Coast Swing Online — Beginner Patterns (video index)', url: 'https://www.westcoastswingonline.com/beginner-west-coast-swing-patterns/' },
  NB: { id: 'NB', title: 'notbroken.io — Five Basic Patterns (Thibault & Nicole)', url: 'https://notbroken.io/videos/west-coast-swing-five-basic-patterns-thibault-nicole/' },
  WCSO_WHIP: { id: 'WCSO-WHIP', title: 'West Coast Swing Online — Whip footwork and timing', url: 'https://www.westcoastswingonline.com/?p=45526' },
  WCSO_PB: { id: 'WCSO-PB', title: 'West Coast Swing Online — Push break compression and release', url: 'https://www.westcoastswingonline.com/?p=102385' },
  WCSO_2495: { id: 'WCSO-2495', title: 'West Coast Swing Online — Anchor drills (3rd position, stretch)', url: 'https://www.westcoastswingonline.com/?p=2495' },
  WCSO_ANCH: { id: 'WCSO-ANCH', title: 'West Coast Swing Online — Mastering the Anchor Step', url: 'https://www.westcoastswingonline.com/mastering-the-anchor-step-in-west-coast-swing/' },
  WCSO_L1: { id: 'WCSO-L1', title: 'West Coast Swing Online — First lesson (starting feet, rolling count)', url: 'https://www.westcoastswingonline.com/?p=72613' },
  WCSO_BEG: { id: 'WCSO-BEG', title: 'West Coast Swing Online — West Coast Swing for Beginners', url: 'https://www.westcoastswingonline.com/west-coast-swing-for-beginners/' },
  WCSO_P2: { id: 'WCSO-P2', title: 'West Coast Swing Online — Basics part 2 (starter, throwout)', url: 'https://www.westcoastswingonline.com/west-coast-swing-basics-part-2/' },
  WIKI: { id: 'WIKI', title: 'Wikipedia — West Coast Swing', url: 'https://en.wikipedia.org/wiki/West_Coast_Swing' },
  RAL4: { id: 'RAL4', title: 'Roundalab Phase IV West Coast Swing standard (round-dance)', url: 'https://roundalab.org/wp-content/uploads/Standards/4-WC.pdf', note: 'Round-dance (cued) standard; complete per-role footwork.' },
  RAL5: { id: 'RAL5', title: 'Roundalab Phase V West Coast Swing standard (Whip Turn)', url: 'https://roundalab.org/wp-content/uploads/Standards/5-WC.pdf', note: 'Round-dance (cued) standard.' },
  RDN: { id: 'RDN', title: 'rounddancing.net — West Coast Swing figures', url: 'https://www.rounddancing.net/dance/figures/westcoast.html' },
  RDN_LSP: { id: 'RDN-LSP', title: 'rounddancing.net — The Left Side Pass', url: 'https://rounddancing.net/dance/articles/leftsidepass.html' },
  WW_SP: { id: 'WW-SP', title: 'Westie Wiki — Sugar Push', url: 'https://westie.wiki/moves/sugar-push' },
  WW_LSP: { id: 'WW-LSP', title: 'Westie Wiki — Left Side Pass', url: 'https://westie.wiki/moves/left-side-pass' },
  WW_RSP: { id: 'WW-RSP', title: 'Westie Wiki — Right Side Pass', url: 'https://westie.wiki/moves/right-side-pass' },
  WW_ST: { id: 'WW-ST', title: 'Westie Wiki — Sugar Tuck', url: 'https://westie.wiki/moves/sugar-tuck' },
  WW_WHIP: { id: 'WW-WHIP', title: 'Westie Wiki — Whip', url: 'https://westie.wiki/moves/whip' },
  WW_FS: { id: 'WW-FS', title: 'Westie Wiki — Free Spin', url: 'https://westie.wiki/moves/free-spin' },
  DRM: { id: 'DRM', title: 'Dr Matt — West Coast Swing Basics', url: 'https://www.calldrmatt.com/Dr_Matt_Dance_Moves_West_Coast_Swing_Basics.htm' },
  UCWDC: { id: 'UCWDC', title: 'UCWDC West Coast Swing Newcomer IV–II syllabus', url: 'https://www.ucwdc.org/wp-content/uploads/2023/01/UCWDC-West-Coast-IV_III_II_Final.pdf', note: 'Names and counts only.' },
  LURK_SP: { id: 'LURK-SP', title: 'lurklurk.org — Sugar push (Lindy-oriented; outlier)', url: 'https://lurklurk.org/lindyhop/m_sugar_push.html' },
  LURK_W: { id: 'LURK-W', title: 'lurklurk.org — Whip (Lindy-oriented; outlier)', url: 'https://lurklurk.org/lindyhop/m_whip.html' },
} satisfies Record<string, Source>;

export type SourceKey = keyof typeof SOURCES;

export const src = (...keys: SourceKey[]): Source[] => keys.map((k) => SOURCES[k]);

export const ALL_SOURCES: Source[] = Object.values(SOURCES);
