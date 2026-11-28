import type { LevelDef, World } from './types';

/** Welt 0: Funki kennenlernen – jede Karte wirkt sofort (Ursache und Wirkung). */
export const START: LevelDef[] = [
  {
    id: 'start-1',
    mode: 'direct',
    map: [
      'F..', //
      'S.L',
      '..F',
    ],
    palette: ['right', 'light'],
    slots: 12,
    intro:
      'Hallo! Tippe auf den Pfeil, dann fliege ich los. Wenn ich bei der Laterne bin, tippe auf den Stern.',
  },
  {
    id: 'start-2',
    mode: 'direct',
    map: [
      '..L', //
      'F..',
      'S..',
    ],
    palette: ['up', 'right', 'light'],
    slots: 12,
    intro: 'Jetzt gibt es zwei Pfeile. Hilf mir zur Laterne und zünde sie an.',
  },
  {
    id: 'start-3',
    mode: 'direct',
    map: [
      'L.T..', //
      '..T.F',
      'S...L',
    ],
    palette: ['up', 'down', 'left', 'right', 'light'],
    slots: 12,
    intro: 'Zwei Laternen und ein Baum. Schau mal, die Raupe merkt sich jeden Pfeil, den du tippst!',
  },
];

/** Welt 1: Blumenwiese – Reihenfolge. */
export const WIESE: LevelDef[] = [
  {
    id: 'wiese-1',
    map: [
      'F...', //
      'SL..',
      '..F.',
    ],
    palette: ['right', 'light'],
    slots: 3,
    intro:
      'Hallo! Hilf mir, die Laterne anzuzünden. Tippe zuerst auf den Pfeil und dann auf den Stern. Dann drück auf den grünen Knopf!',
  },
  {
    id: 'wiese-2',
    map: [
      'F....', //
      '...L.',
      'S..F.',
    ],
    palette: ['right', 'up', 'light'],
    slots: 6,
    intro: 'Die Laterne ist weiter weg. Wie oft muss ich nach rechts fliegen, und wann nach oben?',
  },
  {
    id: 'wiese-3',
    map: [
      'T..L', //
      'S.T.',
      'F...',
    ],
    palette: ['right', 'up', 'down', 'light'],
    slots: 6,
    intro: 'Achtung, Bäume! Durch Bäume kann ich nicht fliegen. Finde einen Weg drumherum.',
  },
  {
    id: 'wiese-4',
    map: [
      'L.L..', //
      '..T.F',
      'S....',
    ],
    palette: ['up', 'down', 'left', 'right', 'light'],
    slots: 7,
    intro: 'Zwei Laternen! Zünde beide an. Denk an den Stern bei jeder Laterne.',
  },
  {
    id: 'wiese-5',
    map: [
      'F....F', //
      '.T..L.',
      'S...R.',
    ],
    palette: ['up', 'down', 'left', 'right', 'light'],
    slots: 7,
    prefilled: ['right', 'up', 'right', 'right', 'right', 'light'],
    intro:
      'Oh nein, in meinem Plan ist ein Fehler! Drück erst auf Start und schau, wo es schiefgeht. Tippe dann auf ein Raupenteil und danach auf einen neuen Pfeil, um es auszutauschen.',
  },
];

/** Welt 2: Glühwald – Schleifen mit der Wiederhole-Karte. */
export const WALD: LevelDef[] = [
  {
    id: 'wald-1',
    map: [
      'T.T.T.T', //
      'SLLL...',
      'T.T.T.T',
    ],
    palette: ['right', 'light', 'loop'],
    slots: 3,
    solution: [{ repeat: 3, body: ['right', 'light'] }],
    intro:
      'Willkommen im Glühwald! Hier ist die Raupe ganz kurz. Nimm die orange Wiederhole-Karte und lege Pfeil und Stern hinein. Die Punkte sagen, wie oft. Tippe auf die Punkte, um mehr zu bekommen.',
  },
  {
    id: 'wald-2',
    map: [
      'T.T.T.T', //
      'SLLLLL.',
      'T.T.T.T',
    ],
    palette: ['right', 'light', 'loop'],
    slots: 3,
    solution: [{ repeat: 5, body: ['right', 'light'] }],
    intro: 'Noch mehr Laternen! Wie oft muss die Wiederhole-Karte wiederholen?',
  },
  {
    id: 'wald-3',
    map: [
      '.T.T.T.', //
      'S.L.L.L',
      '.T.T.T.',
    ],
    palette: ['right', 'light', 'loop'],
    slots: 4,
    solution: [{ repeat: 3, body: ['right', 'right', 'light'] }],
    intro: 'Hier stehen die Laternen weiter auseinander. Was muss in die Wiederhole-Karte?',
  },
  {
    id: 'wald-4',
    map: [
      'T..L', //
      '..L.',
      '.L..',
      'S..T',
    ],
    palette: ['up', 'right', 'light', 'loop'],
    slots: 4,
    solution: [{ repeat: 3, body: ['right', 'up', 'light'] }],
    intro: 'Eine Treppe aus Laternen! Rechts, hoch, anzünden, und das immer wieder.',
  },
  {
    id: 'wald-5',
    map: [
      '.LLLL.', //
      '.T..T.',
      'S.T.T.',
    ],
    palette: ['up', 'right', 'light', 'loop'],
    slots: 5,
    solution: ['up', 'up', { repeat: 4, body: ['right', 'light'] }],
    intro: 'Zuerst muss ich nach oben fliegen. Danach kommt die Wiederhole-Karte.',
  },
  {
    id: 'wald-6',
    map: [
      'T.T.T.T', //
      'SLLLL..',
      'T.T.T.T',
    ],
    palette: ['right', 'light', 'loop'],
    slots: 3,
    prefilled: [{ repeat: 2, body: ['right', 'light'] }],
    solution: [{ repeat: 4, body: ['right', 'light'] }],
    intro: 'Hm, mein Plan hört zu früh auf! Drück auf Start und schau genau hin. Was musst du an der Wiederhole-Karte ändern?',
  },
];

export const WORLDS: World[] = [
  { id: 'start', color: '#8f7bd6', levels: START },
  { id: 'wiese', color: '#4f9a63', levels: WIESE },
  { id: 'wald', color: '#2f7a5a', levels: WALD },
];

export const ALL_LEVELS: LevelDef[] = WORLDS.flatMap((w) => w.levels);
