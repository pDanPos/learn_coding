import { P } from '../lib/phrases';
import { isLoop, type Block, type Command, type Dir, type Loop, type Pad, type PyLine, type Ref, type Rule } from './types';

/**
 * Code-Brille: übersetzt die Karten in Python mit deutschen Befehlsnamen.
 * Jede Zeile weiß, zu welchem Raupenteil sie gehört (zum Mitleuchten) und was Funki dazu sagt.
 */

/** Farbe eines Wortes, passend zu den Karten: Pfeile blau, Licht gelb, Schleife orange, Zauber lila, Regeln türkis */
export type Tone = 'move' | 'light' | 'loop' | 'magic' | 'rule' | 'num' | 'plain' | 'comment' | 'pad';
export interface Part {
  text: string;
  tone: Tone;
}
export interface CodeLine {
  indent: number;
  parts: Part[];
  /** Raupenteil (i/j), Zauberkisten-Karte (box = m) oder Regel (rule) */
  ref?: Ref;
  box?: number;
  rule?: number;
  /** Kopfzeile einer Schleife: leuchtet bei jeder Karte darin mit */
  header?: boolean;
  say: string;
}

export const PY_NAME: Record<Command, string> = { right: 'rechts', left: 'links', up: 'hoch', down: 'runter', light: 'licht' };
const SAY_CMD: Record<Command, string> = { right: P.codeRight, left: P.codeLeft, up: P.codeUp, down: P.codeDown, light: P.codeLight };
const PAD_NAME: Record<Pad, string> = { r: 'rot', b: 'blau', y: 'gelb' };
const PAD_IDX: Record<Pad, number> = { r: 0, b: 1, y: 2 };
const SAY_SET: Record<Dir, string> = { up: P.codeSetUp, down: P.codeSetDown, left: P.codeSetLeft, right: P.codeSetRight };

const call = (name: string, tone: Tone): Part[] => [
  { text: name, tone },
  { text: '()', tone: 'plain' },
];

function step(s: Command | 'magic'): { parts: Part[]; say: string } {
  if (s === 'magic') return { parts: call('zauber', 'magic'), say: P.codeCall };
  return { parts: call(PY_NAME[s], s === 'light' ? 'light' : 'move'), say: SAY_CMD[s] };
}

/** Raupe (und Zauberkiste) als Python */
export function toPython(program: Block[], magic: Command[] = [], withBox = false): CodeLine[] {
  const out: CodeLine[] = [];
  if (withBox && (magic.length || program.some((b) => b === 'magic' || (isLoop(b) && b.body.includes('magic'))))) {
    out.push({ indent: 0, parts: [{ text: 'def ', tone: 'magic' }, ...call('zauber', 'magic'), { text: ':', tone: 'plain' }], say: P.codeDef });
    if (magic.length === 0) out.push({ indent: 1, parts: [{ text: '# leer', tone: 'comment' }], say: P.boxEmpty });
    magic.forEach((c, m) => out.push({ indent: 1, box: m, ...step(c) }));
    out.push({ indent: 0, parts: [], say: '' });
  }
  program.forEach((b, i) => {
    if (isLoop(b)) {
      out.push({
        indent: 0,
        ref: { i },
        header: true,
        parts: [
          { text: 'for', tone: 'loop' },
          { text: ' i ', tone: 'plain' },
          { text: 'in', tone: 'loop' },
          { text: ' range(', tone: 'plain' },
          { text: String(b.repeat), tone: 'num' },
          { text: '):', tone: 'plain' },
        ],
        say: P.codeFor[b.repeat - 2] ?? P.codeFor[0],
      });
      if (b.body.length === 0) out.push({ indent: 1, ref: { i }, parts: [{ text: '# leer', tone: 'comment' }], say: P.codeLoopEmpty });
      b.body.forEach((s, j) => out.push({ indent: 1, ref: { i, j }, ...step(s) }));
    } else {
      out.push({ indent: 0, ref: { i }, ...step(b) });
    }
  });
  return out;
}

/** Seerosenfluss: die Regeln als while-Schleife mit if/elif */
export function rulesToPython(rules: Rule[], heading: Dir): CodeLine[] {
  const out: CodeLine[] = [
    { indent: 0, parts: [{ text: 'richtung', tone: 'plain' }, { text: ' = ', tone: 'plain' }, { text: PY_NAME[heading], tone: 'move' }], say: P.codeDir },
    { indent: 0, parts: [{ text: 'while', tone: 'rule' }, { text: ' ', tone: 'plain' }, ...call('laterne_aus', 'light'), { text: ':', tone: 'plain' }], say: P.codeWhile },
  ];
  let first = true;
  rules.forEach((r, k) => {
    if (!r.when) return;
    out.push({
      indent: 1,
      rule: k,
      header: true,
      parts: [
        { text: first ? 'if' : 'elif', tone: 'rule' },
        { text: ' seerose == ', tone: 'plain' },
        { text: PAD_NAME[r.when], tone: 'pad' },
        { text: ':', tone: 'plain' },
      ],
      say: P.codeIf[PAD_IDX[r.when]],
    });
    first = false;
    if (r.then) {
      out.push({ indent: 2, rule: k, parts: [{ text: 'richtung', tone: 'plain' }, { text: ' = ', tone: 'plain' }, { text: PY_NAME[r.then], tone: 'move' }], say: SAY_SET[r.then] });
    } else {
      out.push({ indent: 2, rule: k, parts: [{ text: '# Pfeil fehlt', tone: 'comment' }], say: P.codeRuleEmpty });
    }
  });
  out.push({ indent: 1, parts: [...call('fliege', 'move').slice(0, 1), { text: '(richtung)', tone: 'plain' }], say: P.codeFly });
  return out;
}

/** Plain-Text-Fassung (für Tests und zum Kopieren) */
export function codeText(lines: CodeLine[]): string {
  return lines.map((l) => '    '.repeat(l.indent) + l.parts.map((p) => p.text).join('')).join('\n');
}

/** Leuchtet diese Zeile gerade? */
export function lineActive(line: CodeLine, active: Ref | null, rulesMode: boolean): boolean {
  if (!active) return false;
  if (rulesMode) return line.rule !== undefined && line.rule === active.i;
  if (line.box !== undefined) return active.m === line.box;
  if (!line.ref || line.ref.i !== active.i) return false;
  if (line.header) return true;
  return line.ref.j === active.j;
}

/* ---------- Schreibstube: Zeilen aus Wortkarten lesen ---------- */

export type PyError = { line: number; kind: 'indent' | 'emptyFor' | 'forInFor' };
export interface Parsed {
  program: Block[];
  /** Zeile zu einem Raupenteil (zum Mitleuchten) */
  lineOf: (ref: Ref) => number;
  error?: PyError;
}

/**
 * Liest die Zeilen wie Python: Eingerückte Zeilen direkt unter einem for gehören zur Schleife.
 * Fehler werden so gemeldet, dass Funki sie einfach erklären kann.
 */
export function parsePy(lines: PyLine[]): Parsed {
  const program: Block[] = [];
  const where = new Map<string, number>();
  let loop: { i: number; header: number } | null = null;
  const key = (r: Ref) => `${r.i}/${r.j ?? ''}`;
  const lineOf = (r: Ref) => where.get(key({ i: r.i, j: r.j })) ?? -1;

  for (let n = 0; n < lines.length; n++) {
    const l = lines[n];
    if (l.indent > 0) {
      if (!loop) return { program, lineOf, error: { line: n, kind: 'indent' } };
      if (l.cmd === 'for') return { program, lineOf, error: { line: n, kind: 'forInFor' } };
      const b = program[loop.i] as Loop;
      where.set(key({ i: loop.i, j: b.body.length }), n);
      b.body.push(l.cmd);
      continue;
    }
    if (loop && (program[loop.i] as Loop).body.length === 0) return { program, lineOf, error: { line: loop.header, kind: 'emptyFor' } };
    loop = null;
    where.set(key({ i: program.length }), n);
    if (l.cmd === 'for') {
      loop = { i: program.length, header: n };
      program.push({ repeat: l.repeat ?? 2, body: [] });
    } else {
      program.push(l.cmd);
    }
  }
  if (loop && (program[loop.i] as Loop).body.length === 0) return { program, lineOf, error: { line: loop.header, kind: 'emptyFor' } };
  return { program, lineOf };
}

/** Eine Zeile der Schreibstube als farbige Python-Zeile */
export function pyLineParts(l: PyLine): { parts: Part[]; say: string } {
  if (l.cmd === 'for') {
    const n = l.repeat ?? 2;
    return {
      parts: [
        { text: 'for', tone: 'loop' },
        { text: ' i ', tone: 'plain' },
        { text: 'in', tone: 'loop' },
        { text: ' range(', tone: 'plain' },
        { text: String(n), tone: 'num' },
        { text: '):', tone: 'plain' },
      ],
      say: P.codeFor[n - 2] ?? P.codeFor[0],
    };
  }
  return step(l.cmd);
}

/** Zeilen als Text (für Tests) */
export function pyText(lines: PyLine[]): string {
  return lines.map((l) => '    '.repeat(l.indent) + pyLineParts(l).parts.map((p) => p.text).join('')).join('\n');
}
