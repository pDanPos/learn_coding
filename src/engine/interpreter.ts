import type { Command, Dir, LevelDef, ParsedLevel, Pos } from './types';

export const DELTA: Record<Dir, Pos> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const BLOCKING = new Set(['T', 'R']);

export function parseLevel(def: LevelDef): ParsedLevel {
  const tiles = def.map.map((row) => row.split(''));
  const height = tiles.length;
  const width = tiles[0]?.length ?? 0;
  let start: Pos | null = null;
  const lanterns: Pos[] = [];
  tiles.forEach((row, y) => {
    if (row.length !== width) throw new Error(`Level ${def.id}: Zeile ${y} hat falsche Länge`);
    row.forEach((t, x) => {
      if (t === 'S') start = { x, y };
      if (t === 'L') lanterns.push({ x, y });
    });
  });
  if (!start) throw new Error(`Level ${def.id}: kein Startfeld`);
  if (lanterns.length === 0) throw new Error(`Level ${def.id}: keine Laterne`);
  return { def, width, height, start, lanterns, tiles };
}

export function isBlocked(lvl: ParsedLevel, p: Pos): boolean {
  if (p.x < 0 || p.y < 0 || p.x >= lvl.width || p.y >= lvl.height) return true;
  return BLOCKING.has(lvl.tiles[p.y][p.x]);
}

export function lanternAt(lvl: ParsedLevel, p: Pos): number {
  return lvl.lanterns.findIndex((l) => l.x === p.x && l.y === p.y);
}

export type StepEvent =
  | { kind: 'move'; index: number; to: Pos }
  | { kind: 'bump'; index: number; at: Pos; toward: Pos }
  | { kind: 'light'; index: number; at: Pos; lantern: number }
  | { kind: 'fizzle'; index: number; at: Pos };

export type Outcome = 'success' | 'bump' | 'unfinished';

export interface RunResult {
  events: StepEvent[];
  outcome: Outcome;
  /** Index des Raupenteils, bei dem es schiefging */
  errorIndex?: number;
}

/** Führt die Raupe Schritt für Schritt aus und beschreibt, was passiert. */
export function run(lvl: ParsedLevel, program: Command[]): RunResult {
  let pos = { ...lvl.start };
  const lit = new Set<number>();
  const events: StepEvent[] = [];

  for (let i = 0; i < program.length; i++) {
    const cmd = program[i];
    if (cmd === 'light') {
      const l = lanternAt(lvl, pos);
      if (l >= 0) {
        lit.add(l);
        events.push({ kind: 'light', index: i, at: pos, lantern: l });
      } else {
        events.push({ kind: 'fizzle', index: i, at: pos });
      }
      continue;
    }
    const d = DELTA[cmd];
    const next = { x: pos.x + d.x, y: pos.y + d.y };
    if (isBlocked(lvl, next)) {
      events.push({ kind: 'bump', index: i, at: pos, toward: next });
      return { events, outcome: 'bump', errorIndex: i };
    }
    pos = next;
    events.push({ kind: 'move', index: i, to: pos });
  }

  const done = lit.size === lvl.lanterns.length;
  return done ? { events, outcome: 'success' } : { events, outcome: 'unfinished' };
}
