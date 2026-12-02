/**
 * Level 0–1 lessons. Level 0 explains the conventions the atlas uses; Level 1
 * lessons embed the foundation drill patterns. Wording is kept conservative:
 * the fundamentals here are agreed on by every source consulted; where
 * sources differ (starter step, anchor footwork) the lesson says so.
 */
import type { SourceKey } from './sources';

export type LessonDemo = 'slot' | 'feet' | 'metronome' | null;

export interface Lesson {
  slug: string;
  number: string;
  level: 0 | 1;
  title: string;
  summary: string;
  body: string[];
  points: string[];
  /** Foundation pattern to embed in an interactive player. */
  patternId?: string;
  demo?: LessonDemo;
  tryIt: string[];
  sources: SourceKey[];
}

export const LESSONS: Lesson[] = [
  {
    slug: 'the-slot',
    number: '00',
    level: 0,
    title: 'The Slot',
    summary: 'West Coast Swing is danced in a long, narrow lane called the slot. The follower travels up and down it; the leader mostly stays near the middle and moves out of the way.',
    body: [
      'Imagine a rectangle on the floor a little longer than both partners’ outstretched arms. That is the slot. Almost every pattern sends the follower along its length, toward the leader and then away again.',
      'In this atlas the slot always runs left–right across the floor diagram, seen from directly above. The leader starts at the left (blue/cyan) end, the follower at the right (amber) end. The faint band shows the slot’s edges; the dashed line is its centre.',
      'Patterns either return each dancer to the end they started from (Sugar Push, Sugar Tuck, Whip) or swap ends (Left Side Pass, Underarm Turn). Watch the start markers to see which.',
    ],
    points: ['The follower travels the slot; the leader mostly gets out of the way.', 'Diagrams are seen from above. Left on the diagram is not necessarily your left.', 'Some patterns swap ends; some do not.'],
    demo: 'slot',
    tryIt: ['Mark a slot about 2.5 m long on your floor with tape.', 'Walk its length forward, then back, keeping your feet within a shoe-width of the centre line.'],
    sources: ['WIKI', 'WCSO_BEG', 'NB'],
  },
  {
    slug: 'left-vs-right',
    number: '01',
    level: 0,
    title: 'Left vs Right Foot',
    summary: 'Every footprint in the atlas is an anatomical left or right foot, labelled L or R. Leader prints carry a square heel mark and diagonal hatching; follower prints a round heel mark and dots, so roles are readable without colour.',
    body: [
      '“Left” and “right” always mean the dancer’s own left and right — never the left of your screen. When the diagram rotates, the labels stay attached to the feet.',
      'The roles are not mirror images. In a Sugar Push the leader starts with the left foot going back and the follower with the right foot going forward; the follower’s first step travels, the leader’s barely does.',
      'A solid print carries weight; an outline is free; a glowing print is moving; faded prints are history; dashed prints show where the next step will land.',
    ],
    points: ['L/R = the dancer’s own feet.', 'Leader: square heel, hatching. Follower: round heel, dots.', 'Solid = weighted, outline = free, dashed = next.'],
    demo: 'feet',
    tryIt: ['Open any pattern and switch to Leader-oriented view. The diagram turns so the leader faces up the screen — the feet do not swap.'],
    sources: ['WCSO_BEG', 'RAL4'],
  },
  {
    slug: 'weight-transfer',
    number: '02',
    level: 0,
    title: 'Weight Transfer',
    summary: 'A step is a change of weight. Most counts in West Coast Swing move all your weight from one foot to the other; you can only step with the foot that is free.',
    body: [
      'Before you can move a foot it must be free (unweighted). That is why WCS footwork alternates feet: after a step onto the right foot, the left is the only foot free to move.',
      'Watch the prints: the moving foot outlines, glows as it travels, and turns solid as weight arrives. In this atlas weight arrives during the last part of each step.',
      'Touches and taps place a foot without weight — the next step can use that same foot again.',
    ],
    points: ['You can only move the free foot.', 'A step = a full weight change.', 'Touch/tap = no weight change.'],
    patternId: 'weight-transfer',
    tryIt: ['Stand with feet slightly apart. Shift weight left, right, left, right on each beat without lifting your heels far.'],
    sources: ['WCSO_BEG', 'WCSO_BEG7'],
  },
  {
    slug: 'musical-timing',
    number: '03',
    level: 0,
    title: 'Musical Timing',
    summary: 'West Coast Swing is danced to music in 4/4 time, but its patterns are 6 or 8 beats long, so they drift across the musical phrase. Counts are numbered 1–6 (or 1–8) with “&” for the half-beat in triples.',
    body: [
      'A beat is one pulse of the music. “1, 2, 3&4, 5&6” means one step on beat 1, one on beat 2, then three steps across beats 3–4 (on 3, halfway to 4, and on 4), and the same on 5–6.',
      'Six-count patterns are the most common; eight-count patterns (like the Whip) add two walking steps in the middle.',
      'Use the metronome below to hear the counts. Start slowly — the atlas goes as low as 40 BPM, plus slow-motion speeds.',
    ],
    points: ['“&” = halfway between two beats.', '6-count: 1, 2, 3&4, 5&6.', '8-count: 1, 2, 3&4, 5, 6, 7&8.'],
    demo: 'metronome',
    patternId: 'six-count-rhythm',
    tryIt: ['Turn on spoken counts, set 70 BPM and clap the six-count rhythm.'],
    sources: ['WCSO_BEG', 'WIKI', 'WCSO_WHIP'],
  },
  {
    slug: 'walking-steps',
    number: '04',
    level: 1,
    title: 'Walking Steps',
    summary: 'Counts 1 and 2 of most patterns are walking steps: one step per beat. The follower walks forward toward the leader; the leader’s first step usually goes back.',
    body: ['Walks are danced heel-to-toe for forward steps and toe-to-heel for back steps (sources describe this; the diagram shows only placement).', 'Notice that leader and follower walks are different lengths: the follower travels, the leader steps back a little to invite them in.'],
    points: ['One step per beat.', 'Follower forward, leader back.', 'Keep walks on the slot.'],
    patternId: 'walking-steps',
    tryIt: ['Loop the drill in Step mode at 60 BPM, then switch to Animate.'],
    sources: ['WCSO_BEG', 'WCSO_BEG7'],
  },
  {
    slug: 'triple-step',
    number: '05',
    level: 1,
    title: 'Triple Step',
    summary: 'Three weight changes in two beats: on the beat, on the “&”, on the next beat. Practise in place first, then travelling.',
    body: ['The middle step of a triple is quick and often small. Alternatives such as a “coaster” or a “kick-ball-change” are styling options not shown here.'],
    points: ['3 & 4: step, step, step.', 'The middle step is quick and small.', 'Feet alternate: R-L-R or L-R-L.'],
    patternId: 'triple-step',
    tryIt: ['Count aloud “three-and-four” while stepping in place, then travel a little forward.'],
    sources: ['WCSO_BEG', 'WCSO_BEG7', 'WIKI'],
  },
  {
    slug: 'anchor-step',
    number: '06',
    level: 1,
    title: 'Anchor Step',
    summary: 'The anchor ends almost every pattern: a triple danced in third position (one heel near the other foot’s instep), settling back and stretching the connection. It does not travel.',
    body: ['Sources describe the anchor as a triple in place with the feet in third position; some teach it as a coaster or a “hook-replace-step”. The atlas shows the third-position triple.', 'The anchor is where both dancers find a stretched connection before the next pattern.'],
    points: ['Third position: back heel near front instep.', 'Triple in place — no travel.', 'Settle back; stretch the arms.'],
    patternId: 'anchor-step',
    tryIt: ['Dance four anchors in a row at 80 BPM, keeping your weight slightly back.'],
    sources: ['WCSO_ANCH', 'WCSO_BEG', 'RAL4'],
  },
  {
    slug: 'starter-step',
    number: '07',
    level: 1,
    title: 'Starter Step',
    summary: 'A short sequence used to begin dancing in time before the first pattern. Conventions vary widely; this lesson shows one common version.',
    body: ['Some dancers start with a pair of triples, some with walks, some just begin with a Sugar Push. Treat this as one example, not a rule.'],
    points: ['Optional; conventions vary.', 'Gets both dancers on the same foot and count.'],
    patternId: 'starter-step',
    tryIt: ['Dance the starter step into a Sugar Push in the Pattern Builder.'],
    sources: ['WCSO_BEG', 'UCWDC'],
  },
  {
    slug: 'six-count',
    number: '08',
    level: 1,
    title: 'Six-Count Rhythm',
    summary: 'Walk, walk, triple, anchor — eight weight changes in six beats. This in-place drill is the rhythm of the Sugar Push, side passes and tucks.',
    body: ['Once this rhythm is comfortable you have the timing for every Level 2 six-count pattern; what changes is direction and turn.'],
    points: ['1, 2, 3&4, 5&6.', 'Eight weight changes.', 'Same rhythm, different patterns.'],
    patternId: 'six-count-rhythm',
    tryIt: ['Loop at 70 BPM with spoken counts, then try 90 BPM.'],
    sources: ['WCSO_BEG', 'WCSO_BP', 'WIKI'],
  },
  {
    slug: 'eight-count',
    number: '09',
    level: 1,
    title: 'Eight-Count Rhythm',
    summary: 'The six-count rhythm with two extra walks (5, 6) between the triples: 1, 2, 3&4, 5, 6, 7&8. Used by the Whip.',
    body: ['A common error is applying six-count habits to eight-count patterns: in the Whip, the follower’s count 4 steps toward the leader, not away.'],
    points: ['1, 2, 3&4, 5, 6, 7&8.', 'Ten weight changes.', 'The Whip uses this rhythm.'],
    patternId: 'eight-count-rhythm',
    tryIt: ['Alternate one six-count and one eight-count drill without stopping.'],
    sources: ['WCSO_WHIP', 'WCSO_BEG', 'WIKI'],
  },
];

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
