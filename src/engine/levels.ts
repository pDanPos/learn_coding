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

/** Welt 3: Kristallhöhle – eigene Befehle mit der Zauberkiste. */
export const HOEHLE: LevelDef[] = [
  {
    id: 'hoehle-1',
    map: [
      'R.R.R.R', //
      'S.L.L.L',
      'R.R.R.R',
    ],
    palette: ['right', 'light', 'magic'],
    slots: 3,
    solution: ['magic', 'magic', 'magic'],
    solutionMagic: ['right', 'right', 'light'],
    intro:
      'Willkommen in der Kristallhöhle! Hier gibt es eine Zauberkiste. Tippe oben auf die Kiste und lege Karten hinein. Jede lila Zauberkarte in der Raupe macht dann alles, was in der Kiste liegt.',
  },
  {
    id: 'hoehle-2',
    map: [
      'R..L', //
      '..L.',
      '.L..',
      'S..R',
    ],
    palette: ['up', 'right', 'light', 'magic'],
    slots: 3,
    solution: ['magic', 'magic', 'magic'],
    solutionMagic: ['right', 'up', 'light'],
    intro: 'Eine Kristalltreppe! Was muss in die Zauberkiste, damit ich eine Stufe hochkomme?',
  },
  {
    id: 'hoehle-3',
    map: [
      'SLL.', //
      '....',
      '.LL.',
    ],
    palette: ['down', 'left', 'right', 'light', 'magic'],
    slots: 6,
    solution: ['magic', 'down', 'down', 'left', 'left', 'magic'],
    solutionMagic: ['right', 'light', 'right', 'light'],
    intro: 'Oben zwei Laternen und unten zwei Laternen. Die Zauberkiste hilft dir zweimal!',
  },
  {
    id: 'hoehle-4',
    map: [
      '.LLLL', //
      'S....',
    ],
    palette: ['up', 'down', 'right', 'light', 'loop', 'magic'],
    slots: 2,
    solution: [{ repeat: 4, body: ['magic'] }],
    solutionMagic: ['right', 'up', 'light', 'down'],
    intro: 'Jetzt wird gezaubert und wiederholt! Lege die Zauberkarte in die Wiederhole-Karte.',
  },
  {
    id: 'hoehle-5',
    map: [
      'R.R.R.R', //
      'S.L.L.L',
      'R.R.R.R',
    ],
    palette: ['right', 'light', 'magic'],
    slots: 3,
    prefilled: ['magic', 'magic', 'magic'],
    prefilledMagic: ['right', 'light'],
    solution: ['magic', 'magic', 'magic'],
    solutionMagic: ['right', 'right', 'light'],
    intro: 'Oh nein, in meiner Zauberkiste ist ein Fehler! Drück auf Start und schau, wo es schiefgeht. Dann repariere die Kiste.',
  },
];

/** Welt 4: Seerosenfluss. Funki fliegt von allein, die Kinder legen Wenn-dann-Regeln */
export const FLUSS: LevelDef[] = [
  {
    id: 'fluss-1',
    map: [
      '...L', //
      '....',
      'S..r',
    ],
    mode: 'rules',
    heading: 'right',
    palette: ['up', 'down'],
    slots: 1,
    rules: [{ when: 'r', then: null }],
    solutionRules: [{ when: 'r', then: 'up' }],
    intro: 'Auf dem Fluss fliege ich von allein geradeaus. Wenn ich auf der roten Seerose bin, soll ich nach oben fliegen. Lege den richtigen Pfeil neben die rote Seerose und drück auf Start.',
  },
  {
    id: 'fluss-2',
    map: [
      '..b.L', //
      '.....',
      'S.r..',
    ],
    mode: 'rules',
    heading: 'right',
    palette: ['up', 'down', 'right'],
    slots: 2,
    rules: [
      { when: 'r', then: null },
      { when: 'b', then: null },
    ],
    solutionRules: [
      { when: 'r', then: 'up' },
      { when: 'b', then: 'right' },
    ],
    intro: 'Zwei Seerosen, zwei Regeln. Wohin soll ich bei Rot fliegen, und wohin bei Blau?',
  },
  {
    id: 'fluss-3',
    map: [
      '...bL', //
      '..br.',
      '.br..',
      'Sr...',
    ],
    mode: 'rules',
    heading: 'right',
    palette: ['up', 'down', 'right'],
    slots: 2,
    rules: [
      { when: 'r', then: null },
      { when: 'b', then: null },
    ],
    solutionRules: [
      { when: 'r', then: 'up' },
      { when: 'b', then: 'right' },
    ],
    intro: 'Eine Seerosentreppe! Zwei Regeln reichen für die ganze Treppe, denn jede Regel gilt immer wieder.',
  },
  {
    id: 'fluss-4',
    map: [
      'SbLy', //
      '....',
      '.L.r',
    ],
    mode: 'rules',
    heading: 'right',
    palette: ['down', 'left', 'right'],
    slots: 2,
    rules: [
      { when: null, then: null },
      { when: null, then: null },
    ],
    solutionRules: [
      { when: 'y', then: 'down' },
      { when: 'r', then: 'left' },
    ],
    intro: 'Jetzt suchst du auch die Farbe aus. Tippe auf die leere Seerose, bis die richtige Farbe kommt. Nicht jede Seerose braucht eine Regel!',
  },
  {
    id: 'fluss-5',
    map: [
      '..y.b', //
      '....L',
      '..L..',
      'S...r',
    ],
    mode: 'rules',
    heading: 'right',
    palette: ['up', 'down', 'left', 'right'],
    slots: 3,
    rules: [
      { when: 'r', then: 'up' },
      { when: 'b', then: 'left' },
      { when: 'y', then: 'up' },
    ],
    solutionRules: [
      { when: 'r', then: 'up' },
      { when: 'b', then: 'left' },
      { when: 'y', then: 'down' },
    ],
    intro: 'Oh nein, eine Regel hat einen Fehler! Drück auf Start und schau, wo es schiefgeht. Dann tausche den Pfeil aus.',
  },
];

/** Welt 6: Funkis Schreibstube. Echter Python-Code aus Wortkarten */
export const SCHREIB: LevelDef[] = [
  {
    id: 'schreib-1',
    map: [
      'S.L.', //
      '....',
    ],
    mode: 'code',
    palette: ['right', 'light'],
    slots: 3,
    solutionCode: [
      { cmd: 'right', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'light', indent: 0 },
    ],
    solution: ['right', 'right', 'light'],
    intro: 'Willkommen in meiner Schreibstube! Hier schreibst du echten Code, in der Sprache Python. Jede Wortkarte wird eine Zeile. Bring mich zur Laterne!',
  },
  {
    id: 'schreib-2',
    map: [
      '..L', //
      '...',
      'ST.',
    ],
    mode: 'code',
    palette: ['up', 'right', 'light'],
    slots: 5,
    solutionCode: [
      { cmd: 'up', indent: 0 },
      { cmd: 'up', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'light', indent: 0 },
    ],
    solution: ['up', 'up', 'right', 'right', 'light'],
    intro: 'Der Computer liest den Code von oben nach unten, Zeile für Zeile. Welche Zeile kommt zuerst?',
  },
  {
    id: 'schreib-3',
    map: [
      'S.T.', //
      '.L.L',
    ],
    mode: 'code',
    palette: ['up', 'down', 'right', 'light'],
    slots: 6,
    prefilledCode: [
      { cmd: 'down', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'light', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'up', indent: 0 },
      { cmd: 'light', indent: 0 },
    ],
    solutionCode: [
      { cmd: 'down', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'light', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'right', indent: 0 },
      { cmd: 'light', indent: 0 },
    ],
    solution: ['down', 'right', 'light', 'right', 'right', 'light'],
    intro: 'In meinem Code ist ein Fehler! Drück auf Start und schau, welche Zeile rot wird. Dann tippe auf die Zeile und tausche sie aus.',
  },
  {
    id: 'schreib-4',
    map: [
      'SLLLL', //
      '.....',
    ],
    mode: 'code',
    palette: ['right', 'light', 'loop'],
    slots: 3,
    solutionCode: [
      { cmd: 'for', indent: 0, repeat: 4 },
      { cmd: 'right', indent: 1 },
      { cmd: 'light', indent: 1 },
    ],
    solution: [{ repeat: 4, body: ['right', 'light'] }],
    intro: 'Jetzt kommt das Zauberwort for. Alles, was unter for eingerückt steht, wird wiederholt. Tippe auf die Zahl, um zu sagen, wie oft.',
  },
  {
    id: 'schreib-5',
    map: [
      '....L', //
      'SLLL.',
    ],
    mode: 'code',
    palette: ['up', 'right', 'light', 'loop'],
    slots: 6,
    solutionCode: [
      { cmd: 'for', indent: 0, repeat: 3 },
      { cmd: 'right', indent: 1 },
      { cmd: 'light', indent: 1 },
      { cmd: 'right', indent: 0 },
      { cmd: 'up', indent: 0 },
      { cmd: 'light', indent: 0 },
    ],
    solution: [{ repeat: 3, body: ['right', 'light'] }, 'right', 'up', 'light'],
    intro: 'Nach der Schleife geht es weiter! Eine Zeile, die nicht mehr wiederholt werden soll, rückst du mit dem kleinen Pfeil davor wieder nach links.',
  },
  {
    id: 'schreib-6',
    map: [
      'SLLL', //
      '....',
    ],
    mode: 'code',
    palette: ['right', 'light', 'loop'],
    slots: 3,
    prefilledCode: [
      { cmd: 'for', indent: 0, repeat: 3 },
      { cmd: 'right', indent: 1 },
      { cmd: 'light', indent: 0 },
    ],
    solutionCode: [
      { cmd: 'for', indent: 0, repeat: 3 },
      { cmd: 'right', indent: 1 },
      { cmd: 'light', indent: 1 },
    ],
    solution: [{ repeat: 3, body: ['right', 'light'] }],
    intro: 'Hier wird nur eine Laterne hell. Drück auf Start und schau genau hin: Welche Zeile muss eingerückt werden?',
  },
];

export const WORLDS: World[] = [
  { id: 'start', color: '#8f7bd6', levels: START },
  { id: 'wiese', color: '#4f9a63', levels: WIESE },
  { id: 'wald', color: '#2f7a5a', levels: WALD },
  { id: 'hoehle', color: '#6a6fb8', levels: HOEHLE },
  { id: 'fluss', color: '#2f8fb0', levels: FLUSS },
  { id: 'schreib', color: '#b0703a', levels: SCHREIB },
];

export const ALL_LEVELS: LevelDef[] = WORLDS.flatMap((w) => w.levels);
