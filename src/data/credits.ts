// The credits are typed out by hand on purpose. Add to them when an update ships.
// `start` is the second of the song where that scene appears. Oyasumi is 105 BPM with a bar
// starting at 1.91s and every 2.286s after, so keep new scenes on one of those.
export type CreditSectionData = {
  id: string;
  start: number;
  kind: 'title' | 'cameo' | 'rows' | 'cast' | 'wall' | 'ending';
  title: string;
  rows?: [role: string, name: string][];
  names?: string[];
  cast?: [character: string, playedBy: string, image: string][];
};

/** "thanks for watching." is dead center at this second (1:18). */
export const CREDITS_END_SECONDS = 78;

export const creditsSections: CreditSectionData[] = [
  {
    id: 'opening-title',
    start: 0,
    kind: 'title',
    title: 'The Praxor Website',
  },
  {
    id: 'opening-joke',
    start: 4.2,
    kind: 'cameo',
    title: 'what the fuck why did it get cinematic',
  },
  {
    id: 'direction',
    start: 5.34,
    kind: 'rows',
    title: 'A WEBSITE BY',
    names: [
      'praxor',
    ],
  },
  {
    id: 'cast-main',
    start: 8.77,
    kind: 'cast',
    title: 'MAIN CHARACTERS',
    cast: [
      ['Axis', 'praxor, toohi', '/media/ocs/axis.png'],
      ['praxor V1', 'praxor', '/media/ocs/pv1.png'],
      ['praxor V2', 'praxor, toohi', '/media/ocs/pv2.png'],
      ['praxor (IRL)', 'praxor', '/media/ocs/preal.png'],
    ],
  },
  {
    id: 'cast-minor',
    start: 17.91,
    kind: 'cast',
    title: 'ALT / MISC. CHARACTERS',
    cast: [
      ['Mr. Red', 'praxor', '/media/ocs/red.png'],
      ['The Praxor Cat™', 'praxor', '/media/ocs/theguy.png'],
      ['Pubbly', 'praxor', '/media/ocs/pubbly.png'],
      ['High-Intelligence Business Noob', 'praxor', '/media/ocs/noob.png'],
      ['Detective White', 'praxor', '/media/ocs/yin.png'],
      ['Mr. Black', 'praxor', '/media/ocs/yang.png'],
      ['Curse', 'praxor', '/media/ocs/curse.png'],
      ['Prophet', 'praxor', '/media/ocs/prophet.png'],
      ['Mr. Cake', 'praxor', '/media/ocs/cake.png'],
    ],
  },
  {
    id: 'stunts',
    start: 29.34,
    kind: 'rows',
    title: 'STUNTS',
    rows: [
      ['Stunt Doubles', 'the imaginary ass praxor cat wormhole'],
    ],
  },
  {
    id: 'website',
    start: 33.91,
    kind: 'rows',
    title: 'WEBSITE',
    rows: [
      ['Development', 'praxor'],
      ['Design', 'praxor'],
      ['Hosting', 'GitHub Pages'],
      ['Home Page', 'praxor'],
      ['About Page', 'praxor'],
      ['Characters Page', 'praxor'],
      ['Loading Screen', 'praxor'],
    ],
  },
  {
    id: 'looks',
    start: 40.77,
    kind: 'rows',
    title: 'ART, THEMES & CURSORS',
    rows: [
      ['Original Artwork', 'praxor'],
      ['Themes', 'praxor'],
      ['Cursors', 'praxor'],
      ['Star Trail', 'praxor'],
      ['Announcement Strip', 'praxor'],
      ['Costume Design (Curse)', 'whoever in catalog made that fit lmao'],
    ],
  },
  {
    id: 'fun',
    start: 45.34,
    kind: 'rows',
    title: 'FEATURES',
    rows: [
      ['Plinko.™', 'praxor'],
      ['Music Player', 'praxor'],
      ['Achievements', 'praxor'],
      ['Settings', 'praxor'],
      ['Settings-xor', 'Himself'],
    ],
  },
  {
    id: 'writing',
    start: 49.91,
    kind: 'rows',
    title: 'WRITING & TESTING',
    rows: [
      ['Lore', 'praxor'],
      ['Blog / Updates', 'praxor'],
      ['Documentation', '"... did we really do any of that?"'],
      ['Bug Testers', 'The Praxor Fan Club'],
      ['Mobile Testing', 'ME. PRAXOR.'],
      ['Feature Testing', 'All of my friends, and you!'],
    ],
  },
  {
    id: 'fanart',
    start: 56.77,
    kind: 'wall',
    title: 'FAN ART',
    names: [
      '???',
      'angelbeat09',
      'bibi',
      'bloody_soda',
      'blueistic',
      'enaxie',
      'fyre',
      'ku2uko',
      'lego_foxy',
      'lotterytickett',
      'louies',
      'luvhwngry',
      'mcpattychon',
      'milk / cowcat',
      'mynt719',
      'null',
      'sillysatorugojo_',
      'thatonedude7637',
      'toohi',
    ],
  },
  {
    id: 'libraries',
    start: 63.63,
    kind: 'rows',
    title: 'LIBRARIES',
    rows: [
      ['Libraries', 'Astro, Tabler Icons'],
      ['', 'marked, music-metadata, planck'],
    ],
  },
  {
    id: 'thanks',
    start: 68.2,
    kind: 'rows',
    title: 'SPECIAL THANKS',
    rows: [
      ['Friends', 'All of my friends.'],
      ['Contributors', 'praxor'],
      ['Inspiration', 'my imagination and a number of other things'],
    ],
  },
  {
    id: 'ending',
    start: 72.77,
    kind: 'ending',
    title: 'thanks for watching.',
  },
];

export const historyImages = [
  '/media/hist/websitescreenshot1.png',
  '/media/hist/websitescreenshot2.png',
  '/media/hist/websitescreenshot3.png',
  '/media/hist/websitescreenshot4.png',
  '/media/hist/websitescreenshot5.png',
  '/media/hist/websitescreenshot6.png',
];