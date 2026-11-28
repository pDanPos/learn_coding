import type { LevelDef } from './types';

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
      'Oh nein, in meinem Plan ist ein Käfer! Drück erst auf Start und schau, wo es schiefgeht. Tippe dann auf ein Raupenteil und danach auf einen neuen Pfeil, um es auszutauschen.',
  },
];
