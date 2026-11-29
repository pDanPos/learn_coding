import { parseLevel } from './interpreter';
import { solve } from './solver';
import type { Card, LevelDef } from './types';

/** Funkis Werkstatt: Kinder bauen eigene Gärten (Level) und stellen sie sich gegenseitig als Rätsel */
export const GARDEN_W = 6;
export const GARDEN_H = 4;
export const MAX_LANTERNS = 4;
/** Längste Raupe in einem eigenen Garten */
export const MAX_SLOTS = 10;
export const GARDEN_PALETTE: Card[] = ['up', 'down', 'left', 'right', 'light', 'loop'];

/** Bauteile: Funki (Start), Laterne, Baum, Stein, Blume, Wiese (Radiergummi) */
export type Tool = 'S' | 'L' | 'T' | 'R' | 'F' | '.';
export const TOOLS: Tool[] = ['S', 'L', 'T', 'R', 'F', '.'];

export function emptyGarden(): string[] {
  const rows = Array.from({ length: GARDEN_H }, () => '.'.repeat(GARDEN_W).split(''));
  rows[GARDEN_H - 1][0] = 'S';
  rows[0][GARDEN_W - 1] = 'L';
  return rows.map((r) => r.join(''));
}

/** Setzt ein Bauteil. Funki gibt es genau einmal; Funkis Feld lässt sich nur durch Umsetzen ändern. */
export function placeTile(map: string[], x: number, y: number, tool: Tool): string[] | 'tooMany' | 'same' {
  const rows = map.map((r) => r.split(''));
  const cur = rows[y][x];
  if (cur === tool || cur === 'S') return 'same';
  if (tool === 'L' && map.join('').split('L').length - 1 >= MAX_LANTERNS) return 'tooMany';
  if (tool === 'S') for (const r of rows) for (let i = 0; i < r.length; i++) if (r[i] === 'S') r[i] = '.';
  rows[y][x] = tool;
  return rows.map((r) => r.join(''));
}

export type GardenCheck = { ok: true; slots: number } | { ok: false; reason: 'noLantern' | 'unreachable' };

/** Ist der Garten spielbar? Dann so viele Raupenteile wie der kürzeste Weg, plus zwei Luft. */
export function checkGarden(map: string[]): GardenCheck {
  if (!map.join('').includes('L')) return { ok: false, reason: 'noLantern' };
  const lvl = parseLevel({ id: 'check', map, palette: GARDEN_PALETTE, slots: MAX_SLOTS, intro: '' });
  const sol = solve(lvl, MAX_SLOTS);
  if (!sol) return { ok: false, reason: 'unreachable' };
  return { ok: true, slots: Math.min(MAX_SLOTS, sol.length + 2) };
}

export function gardenLevel(id: string, map: string[], intro: string): LevelDef {
  const c = checkGarden(map);
  return { id: `garten-${id}`, map, palette: GARDEN_PALETTE, slots: c.ok ? c.slots : MAX_SLOTS, intro };
}
