export interface Lesson {
  slug: string;
  number: string;
  level: 0 | 1;
  title: string;
}
export const LESSONS: Lesson[] = [
  { slug: 'the-slot', number: '00', level: 0, title: 'The Slot' },
  { slug: 'left-vs-right', number: '01', level: 0, title: 'Left vs Right Foot' },
  { slug: 'weight-transfer', number: '02', level: 0, title: 'Weight Transfer' },
  { slug: 'musical-timing', number: '03', level: 0, title: 'Musical Timing' },
  { slug: 'walking-steps', number: '04', level: 1, title: 'Walking Steps' },
  { slug: 'triple-step', number: '05', level: 1, title: 'Triple Step' },
  { slug: 'anchor-step', number: '06', level: 1, title: 'Anchor Step' },
  { slug: 'starter-step', number: '07', level: 1, title: 'Starter Step' },
  { slug: 'six-count', number: '08', level: 1, title: 'Six-Count Rhythm' },
  { slug: 'eight-count', number: '09', level: 1, title: 'Eight-Count Rhythm' },
];
