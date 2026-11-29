import { flatten, run } from './interpreter';
import { parsePy } from './python';
import { runRules, solveRules } from './rules';
import { solve } from './solver';
import { isLoop, PADS, type Block, type Card, type Command, type ParsedLevel, type Pos, type PyLine, type Ref, type Rule } from './types';

/**
 * Ein Tipp zeigt immer genau einen nächsten Schritt:
 *  - next:  diese Karte als Nächstes nehmen (into sagt, wohin sie gehört)
 *  - wrong: dieses Teil stimmt nicht (rot markieren); card = was stattdessen hingehört
 *  - count: bei dieser Wiederhole-Karte stimmt die Anzahl nicht
 *  - pad:   bei dieser Regel die Farbe der Seerose ändern
 *  - start: alles richtig, jetzt auf Start drücken
 */
export type Tip =
  | { kind: 'next'; card: Card; into?: 'box' | 'loop' | 'rule'; at?: number }
  | { kind: 'wrong'; ref: Ref; into?: 'box' | 'rule'; card?: Card }
  | { kind: 'count'; i: number }
  | { kind: 'pad'; i: number }
  | { kind: 'indent'; i: number }
  | { kind: 'start' };

const sameStep = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Welt 0: von der aktuellen Stelle aus die nächste Karte */
export function tipDirect(lvl: ParsedLevel, pos: Pos, lit: number[]): Tip | null {
  const mask = lit.reduce((m, l) => m | (1 << l), 0);
  const sol = solve(lvl, 40, { pos, mask });
  if (!sol) return null;
  return sol.length ? { kind: 'next', card: sol[0] } : { kind: 'start' };
}

/** Planen-Modus (Wiese, Wald, Höhle) */
export function tipPlan(lvl: ParsedLevel, program: Block[], magic: Command[]): Tip | null {
  const def = lvl.def;
  if (program.length && run(lvl, program, { magic }).outcome === 'success') return { kind: 'start' };

  // Einfache Level: längsten Anfang der Raupe suchen, der sich noch zu einer Lösung ergänzen lässt.
  // So zählt auch ein anderer richtiger Weg als der aus der Musterlösung.
  const simple = program.every((b) => !isLoop(b) && b !== 'magic');
  if (!def.solution && simple) {
    const cmds = program as Command[];
    for (let k = cmds.length; k >= 0; k--) {
      const res = run(lvl, cmds.slice(0, k));
      if (res.outcome === 'bump') continue;
      const mask = [...res.lit].reduce((m, l) => m | (1 << l), 0);
      const rest = solve(lvl, def.slots - k, { pos: res.pos, mask });
      if (!rest) continue;
      if (k < cmds.length) return { kind: 'wrong', ref: { i: k }, card: rest[0] };
      return rest.length ? { kind: 'next', card: rest[0] } : { kind: 'start' };
    }
    return program.length ? { kind: 'wrong', ref: { i: 0 } } : null;
  }

  const sol = def.solution;
  if (!sol) return null;

  // Zauberkiste zuerst, wenn die Lösung sie braucht
  const want = def.solutionMagic ?? [];
  if (want.length) {
    for (let m = 0; m < Math.max(want.length, magic.length); m++) {
      if (m >= want.length) return { kind: 'wrong', ref: { i: -1, m }, into: 'box' };
      if (m >= magic.length) return { kind: 'next', card: want[m], into: 'box' };
      if (magic[m] !== want[m]) return { kind: 'wrong', ref: { i: -1, m }, into: 'box', card: want[m] };
    }
  }

  for (let i = 0; i < Math.max(sol.length, program.length); i++) {
    const want = sol[i];
    const have = program[i];
    if (want === undefined) return { kind: 'wrong', ref: { i } };
    if (have === undefined) return { kind: 'next', card: isLoop(want) ? 'loop' : want };
    if (isLoop(want)) {
      if (!isLoop(have)) return { kind: 'wrong', ref: { i }, card: 'loop' };
      for (let j = 0; j < Math.max(want.body.length, have.body.length); j++) {
        if (j >= want.body.length) return { kind: 'wrong', ref: { i, j } };
        if (j < have.body.length && have.body[j] !== want.body[j]) return { kind: 'wrong', ref: { i, j }, card: want.body[j] };
        if (j >= have.body.length) return { kind: 'next', card: want.body[j], into: 'loop', at: i };
      }
      if (have.repeat !== want.repeat) return { kind: 'count', i };
    } else if (!sameStep(have, want)) {
      return { kind: 'wrong', ref: { i }, card: isLoop(have) ? undefined : want };
    }
  }
  return { kind: 'start' };
}

/** Seerosenfluss */
export function tipRules(lvl: ParsedLevel, rules: Rule[]): Tip | null {
  const def = lvl.def;
  if (rules.some((r) => r.then) && rules.every((r) => !r.then || r.when) && runRules(lvl, rules).outcome === 'success') {
    return { kind: 'start' };
  }
  // Passen die gewählten Farben zu einer Lösung? Sonst die erste falsche Farbe zeigen.
  const colorsOnly = rules.map((r, i) => ({ when: r.when ?? def.rules![i].when, then: null }));
  let sol = solveRules(lvl, colorsOnly);
  if (!sol) {
    // Welche gewählte Farbe muss sich ändern? Bevorzugt eine, die doppelt vorkommt.
    const pads = PADS.filter((p) => lvl.tiles.some((row) => row.includes(p)));
    const fixable = rules
      .map((r, i) => i)
      .filter((i) => rules[i].when && def.rules![i].when === null)
      .filter((i) => pads.some((c) => c !== rules[i].when && solveRules(lvl, colorsOnly.map((r, k) => (k === i ? { when: c, then: null } : r)))));
    const dup = fixable.find((i) => rules.some((r, k) => k !== i && r.when === rules[i].when));
    const i = dup ?? fixable[0] ?? rules.findIndex((r, k) => r.when !== def.solutionRules![k].when);
    if (i >= 0) return { kind: 'pad', i };
    sol = def.solutionRules!;
  }
  // erst alle Farben, dann die Pfeile
  for (let i = 0; i < rules.length; i++) if (!rules[i].when && sol[i].then) return { kind: 'pad', i };
  for (let i = 0; i < rules.length; i++) {
    if (rules[i].then && rules[i].then !== sol[i].then) return { kind: 'wrong', ref: { i }, into: 'rule', card: sol[i].then ?? undefined };
    if (!rules[i].then && sol[i].then) return { kind: 'next', card: sol[i].then!, into: 'rule', at: i };
  }
  return { kind: 'start' };
}

/** Hilfsspur für den Planen-Modus: Felder der Musterlösung bzw. einer gefundenen Lösung */
export function planPath(lvl: ParsedLevel): Pos[] | null {
  const def = lvl.def;
  const cmds = def.solution ? flatten(def.solution, def.solutionMagic ?? []).map((s) => s.cmd) : solve(lvl, 40);
  if (!cmds) return null;
  const out: Pos[] = [lvl.start];
  for (const ev of run(lvl, cmds as Block[]).events) if (ev.kind === 'move') out.push(ev.to);
  return out;
}

/** Schreibstube: Zeile für Zeile mit der Musterlösung vergleichen (ref.i = Zeile) */
export function tipCode(lvl: ParsedLevel, lines: PyLine[]): Tip | null {
  const p = parsePy(lines);
  if (lines.length && !p.error && run(lvl, p.program).outcome === 'success') return { kind: 'start' };
  const sol = lvl.def.solutionCode;
  if (!sol) return null;
  for (let n = 0; n < Math.max(sol.length, lines.length); n++) {
    const want = sol[n];
    const have = lines[n];
    if (!want) return { kind: 'wrong', ref: { i: n } };
    const card: Card = want.cmd === 'for' ? 'loop' : want.cmd;
    if (!have) return { kind: 'next', card };
    if (have.cmd !== want.cmd) return { kind: 'wrong', ref: { i: n }, card };
    if (have.indent !== want.indent) return { kind: 'indent', i: n };
    if (want.cmd === 'for' && (have.repeat ?? 2) !== want.repeat) return { kind: 'count', i: n };
  }
  return { kind: 'start' };
}

/** Neue Zeile: wie ein Code-Editor nach einem Doppelpunkt oder in einer Schleife automatisch eingerückt */
export function autoIndent(lines: PyLine[], cmd: PyLine['cmd']): number {
  const prev = lines[lines.length - 1];
  if (cmd === 'for' || !prev) return 0;
  return prev.cmd === 'for' || prev.indent > 0 ? 1 : 0;
}
