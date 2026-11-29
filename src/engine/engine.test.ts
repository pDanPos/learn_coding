import { describe, expect, it } from 'vitest';
import { flatten, parseLevel, run, slotsUsed } from './interpreter';
import { ALL_LEVELS, FLUSS, HOEHLE, SCHREIB, START, WALD, WIESE } from './levels';
import { runRules, solveRules } from './rules';
import { solve } from './solver';
import { checkGarden, emptyGarden, gardenLevel, placeTile } from './garden';
import { codeText, lineActive, parsePy, pyText, rulesToPython, toPython } from './python';
import { allPhrases } from '../lib/phrases';
import { autoIndent, tipCode, tipDirect, tipPlan, tipRules } from './tips';
import { LOOP_BODY_MAX, LOOP_MAX, LOOP_MIN, MAGIC_MAX, PADS, isLoop, type Block, type Command, type Dir, type Loop, type PyLine, type Ref, type Rule, type Step } from './types';

describe('alle Level', () => {
  for (const def of ALL_LEVELS) {
    it(`${def.id} lässt sich einlesen und ist lösbar`, () => {
      const lvl = parseLevel(def);
      if (def.mode === 'rules') {
        const sol = def.solutionRules!;
        expect(sol.length).toBe(def.rules!.length);
        for (const r of sol) if (r.then) expect(def.palette).toContain(r.then);
        expect(runRules(lvl, sol).outcome).toBe('success');
      } else if (def.solution) {
        expect(slotsUsed(def.solution)).toBeLessThanOrEqual(def.slots);
        for (const b of def.solution) {
          if (isLoop(b)) {
            expect(b.repeat).toBeGreaterThanOrEqual(LOOP_MIN);
            expect(b.repeat).toBeLessThanOrEqual(LOOP_MAX);
            expect(b.body.length).toBeLessThanOrEqual(LOOP_BODY_MAX);
            for (const s of b.body) expect(def.palette).toContain(s);
          } else {
            expect(def.palette).toContain(b);
          }
        }
        const magic = def.solutionMagic ?? [];
        expect(magic.length).toBeLessThanOrEqual(MAGIC_MAX);
        for (const c of magic) expect(def.palette).toContain(c);
        expect(run(lvl, def.solution, { magic }).outcome).toBe('success');
      } else {
        const sol = solve(lvl);
        expect(sol).not.toBeNull();
        expect(run(lvl, sol!).outcome).toBe('success');
      }
    });
  }

  it('Level-IDs sind eindeutig', () => {
    const ids = ALL_LEVELS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Welt 0', () => {
  it('alle Level sind im Sofort-Modus', () => {
    expect(START.every((d) => d.mode === 'direct')).toBe(true);
  });
});

describe('Blumenwiese', () => {
  it('wiese-5 startet mit einem Käfer, der gegen den Baum fliegt', () => {
    const def = WIESE.find((d) => d.id === 'wiese-5')!;
    const res = run(parseLevel(def), def.prefilled!);
    expect(res.outcome).toBe('bump');
    expect(res.errorRef).toEqual({ i: 1 });
  });

  it('wiese-5 lässt sich durch Tauschen von zwei Teilen reparieren', () => {
    const def = WIESE.find((d) => d.id === 'wiese-5')!;
    const fixed = [...def.prefilled!];
    fixed[1] = 'right';
    fixed[2] = 'up';
    expect(run(parseLevel(def), fixed).outcome).toBe('success');
  });
});

describe('Glühwald', () => {
  it('ohne Wiederhole-Karte passt die Lösung nicht in die Raupe', () => {
    for (const def of WALD) {
      const sol = solve(parseLevel(def), 40);
      expect(sol, def.id).not.toBeNull();
      expect(sol!.length, def.id).toBeGreaterThan(def.slots);
    }
  });

  it('wald-6 hört mit der vorgelegten Raupe zu früh auf', () => {
    const def = WALD.find((d) => d.id === 'wald-6')!;
    expect(run(parseLevel(def), def.prefilled!).outcome).toBe('unfinished');
  });
});

describe('Interpreter', () => {
  const lvl = parseLevel({ id: 't', map: ['SLL', 'T..'], palette: [], slots: 5, intro: '' });

  it('hält beim Anstoßen an und merkt sich das Raupenteil', () => {
    const res = run(lvl, ['down', 'right', 'light']);
    expect(res.outcome).toBe('bump');
    expect(res.errorRef).toEqual({ i: 0 });
    expect(res.events).toHaveLength(1);
  });

  it('Rand des Spielfelds blockiert ebenfalls', () => {
    expect(run(lvl, ['up']).outcome).toBe('bump');
  });

  it('Stern ohne Laterne verpufft, das Programm läuft weiter', () => {
    const res = run(lvl, ['light', 'right', 'light', 'right', 'light']);
    expect(res.events.map((e) => e.kind)).toEqual(['fizzle', 'move', 'light', 'move', 'light']);
    expect(res.outcome).toBe('success');
  });

  it('ohne angezündete Laterne ist das Level unfertig', () => {
    expect(run(lvl, ['right']).outcome).toBe('unfinished');
  });

  it('Wiederhole-Karte führt ihren Inhalt mehrmals aus', () => {
    const prog: Block[] = [{ repeat: 2, body: ['right', 'light'] }];
    expect(flatten(prog).map((s) => s.ref)).toEqual([{ i: 0, j: 0 }, { i: 0, j: 1 }, { i: 0, j: 0 }, { i: 0, j: 1 }]);
    expect(run(lvl, prog).outcome).toBe('success');
    expect(slotsUsed(prog)).toBe(3);
  });

  it('Anstoßen in einer Wiederhole-Karte zeigt auf die Karte darin', () => {
    const res = run(lvl, [{ repeat: 3, body: ['right'] }]);
    expect(res.outcome).toBe('bump');
    expect(res.errorRef).toEqual({ i: 0, j: 0 });
  });

  it('Sofort-Modus: weiterspielen ab aktueller Position', () => {
    const first = run(lvl, ['right']);
    const second = run(lvl, ['light'], { from: { pos: first.pos, lit: first.lit } });
    expect(second.events[0].kind).toBe('light');
  });
});

describe('Kristallhöhle', () => {
  it('ohne Zauberkiste passt die Lösung nicht in die Raupe', () => {
    for (const def of HOEHLE) {
      const sol = solve(parseLevel(def), 40);
      expect(sol, def.id).not.toBeNull();
      expect(sol!.length, def.id).toBeGreaterThan(def.slots);
    }
  });

  it('Zauberkarte führt den Inhalt der Kiste aus und zeigt beim Fehler auf die Karte in der Kiste', () => {
    const lvl = parseLevel({ id: 't', map: ['SLL', 'R..'], palette: [], slots: 5, intro: '' });
    expect(run(lvl, ['magic', 'magic'], { magic: ['right', 'light'] }).outcome).toBe('success');
    const bump = run(lvl, [{ repeat: 2, body: ['magic'] }], { magic: ['down'] });
    expect(bump.errorRef).toEqual({ i: 0, j: 0, m: 0 });
  });

  it('hoehle-5 startet mit einer fehlerhaften Zauberkiste', () => {
    const def = HOEHLE.find((d) => d.id === 'hoehle-5')!;
    expect(run(parseLevel(def), def.prefilled!, { magic: def.prefilledMagic }).outcome).not.toBe('success');
  });
});

describe('Seerosenfluss', () => {
  it('alle Level sind im Regel-Modus', () => {
    expect(FLUSS.every((d) => d.mode === 'rules')).toBe(true);
  });

  it('ohne Regeln fliegt Funki nur geradeaus und kommt nicht ans Ziel', () => {
    for (const def of FLUSS) {
      const empty = def.rules!.map(() => ({ when: null, then: null }));
      expect(runRules(parseLevel(def), empty).outcome).not.toBe('success');
    }
  });

  it('der Löser findet zu jedem Level Regeln', () => {
    for (const def of FLUSS) expect(solveRules(parseLevel(def))).not.toBeNull();
  });

  it('eine Regel gilt immer wieder (Treppe in fluss-3)', () => {
    const def = FLUSS.find((d) => d.id === 'fluss-3')!;
    const turns = runRules(parseLevel(def), def.solutionRules!).events.filter((e) => e.kind === 'turn');
    expect(turns.length).toBe(6);
  });

  it('fluss-5 startet mit einer falschen Regel, die rot markiert wird', () => {
    const def = FLUSS.find((d) => d.id === 'fluss-5')!;
    const res = runRules(parseLevel(def), def.rules!);
    expect(res.outcome).toBe('bump');
    expect(res.errorRef).toEqual({ i: 2 });
  });

  it('im Kreis fliegen wird erkannt', () => {
    const def = { id: 'k', map: ['L...', 'Sr.b'], mode: 'rules' as const, palette: [], slots: 0, intro: '' };
    const res = runRules(parseLevel(def), [
      { when: 'r', then: 'right' },
      { when: 'b', then: 'left' },
    ]);
    expect(res.outcome).toBe('loop');
  });
});

describe('Tipps', () => {
  const play = (lvl: ReturnType<typeof parseLevel>) => {
    // Kind befolgt nur Tipps: am Ende muss das Level gelöst sein
    const program: Block[] = [];
    const magic: Command[] = [];
    for (let n = 0; n < 40; n++) {
      const t = tipPlan(lvl, program, magic);
      if (!t) throw new Error('kein Tipp');
      if (t.kind === 'start') return run(lvl, program, { magic }).outcome;
      if (t.kind === 'next') {
        if (t.into === 'box') magic.push(t.card as Command);
        else if (t.into === 'loop') (program[t.at!] as Loop).body.push(t.card as Step);
        else program.push(t.card === 'loop' ? { repeat: LOOP_MIN, body: [] } : (t.card as Step));
      } else if (t.kind === 'count') {
        (program[t.i] as Loop).repeat++;
      } else if (t.kind === 'wrong' && t.card && t.ref.i >= 0 && t.ref.j === undefined) {
        program[t.ref.i] = t.card === 'loop' ? { repeat: LOOP_MIN, body: [] } : (t.card as Step);
      } else throw new Error('unerwartet ' + t.kind);
    }
    return 'zu viele';
  };

  for (const def of ALL_LEVELS.filter((d) => !d.mode)) {
    it(`${def.id}: nur mit Tipps lösbar`, () => expect(play(parseLevel(def))).toBe('success'));
  }

  it('ein falsches Teil wird gefunden', () => {
    const def = WIESE.find((d) => d.id === 'wiese-5')!;
    const t = tipPlan(parseLevel(def), def.prefilled!, []);
    expect(t).toEqual({ kind: 'wrong', ref: { i: 1 }, card: 'right' });
  });

  it('Welt 0: Tipp von der aktuellen Stelle aus', () => {
    for (const def of START) {
      const lvl = parseLevel(def);
      let pos = lvl.start;
      let lit: number[] = [];
      for (let n = 0; n < 20; n++) {
        const t = tipDirect(lvl, pos, lit)!;
        if (t.kind === 'start') break;
        const res = run(lvl, [(t as { card: Command }).card], { from: { pos, lit } });
        pos = res.pos;
        lit = [...res.lit];
      }
      expect(lit.length).toBe(lvl.lanterns.length);
    }
  });

  it('Seerosenfluss: nur mit Tipps lösbar, auch mit falscher Regel am Anfang', () => {
    for (const def of FLUSS) {
      const lvl = parseLevel(def);
      const rules: Rule[] = def.rules!.map((r) => ({ ...r }));
      const order = PADS.filter((p) => lvl.tiles.some((row) => row.includes(p)));
      let done = false;
      for (let n = 0; n < 30 && !done; n++) {
        const t = tipRules(lvl, rules)!;
        if (t.kind === 'start') done = true;
        else if (t.kind === 'pad') rules[t.i].when = order[(order.indexOf(rules[t.i].when!) + 1) % order.length];
        else if (t.kind === 'wrong') rules[t.ref.i].then = (t.card as Dir) ?? null;
        else if (t.kind === 'next') rules[t.at!].then = t.card as Dir;
      }
      expect(done).toBe(true);
      expect(runRules(lvl, rules).outcome).toBe('success');
    }
  });

  it('Blumenwiese: falscher Anfang wird gefunden und repariert', () => {
    const def = WIESE.find((d) => d.id === 'wiese-3')!;
    const lvl = parseLevel(def);
    const t = tipPlan(lvl, ['left'], []);
    expect(t?.kind).toBe('wrong');
  });

  it('Seerosenfluss: andere Farbreihenfolge wird akzeptiert', () => {
    const def = FLUSS.find((d) => d.id === 'fluss-4')!;
    const t = tipRules(parseLevel(def), [{ when: 'r', then: null }, { when: 'y', then: null }]);
    expect(t).toEqual({ kind: 'next', card: 'left', into: 'rule', at: 0 });
  });
});

describe('Funkis Werkstatt', () => {
  it('ein neuer Garten ist sofort spielbar', () => {
    const c = checkGarden(emptyGarden());
    expect(c.ok).toBe(true);
  });

  it('Funki gibt es genau einmal und ihr Feld wird nicht überschrieben', () => {
    let map = emptyGarden();
    map = placeTile(map, 2, 2, 'S') as string[];
    expect(map.join('').split('S').length - 1).toBe(1);
    expect(placeTile(map, 2, 2, 'T')).toBe('same');
  });

  it('höchstens vier Laternen', () => {
    let map = emptyGarden();
    for (let x = 0; x < 3; x++) map = placeTile(map, x, 0, 'L') as string[];
    expect(placeTile(map, 3, 0, 'L')).toBe('tooMany');
  });

  it('ohne Laterne oder mit eingemauerter Laterne nicht spielbar', () => {
    expect(checkGarden(['S.....', '......', '......', '......'])).toEqual({ ok: false, reason: 'noLantern' });
    expect(checkGarden(['S.....', '......', '....TT', '....TL'])).toEqual({ ok: false, reason: 'unreachable' });
  });

  it('Raupenlänge = kürzester Weg plus zwei', () => {
    const c = checkGarden(['SL....', '......', '......', '......']);
    expect(c).toEqual({ ok: true, slots: 4 });
    const def = gardenLevel('x', ['SL....', '......', '......', '......'], '');
    expect(run(parseLevel(def), ['right', 'light']).outcome).toBe('success');
  });
});

describe('Code-Brille (Python)', () => {
  it('einfache Raupe', () => {
    expect(codeText(toPython(['right', 'up', 'light']))).toBe('rechts()\nhoch()\nlicht()');
  });

  it('Schleife und Zauberkiste', () => {
    const code = codeText(toPython([{ repeat: 4, body: ['magic'] }], ['right', 'up', 'light', 'down'], true));
    expect(code).toBe('def zauber():\n    rechts()\n    hoch()\n    licht()\n    runter()\n\nfor i in range(4):\n    zauber()');
  });

  it('Regeln im Seerosenfluss', () => {
    const code = codeText(rulesToPython([{ when: 'r', then: 'up' }, { when: 'b', then: null }], 'right'));
    expect(code).toBe(
      'richtung = rechts\nwhile laterne_aus():\n    if seerose == rot:\n        richtung = hoch\n    elif seerose == blau:\n        # Pfeil fehlt\n    fliege(richtung)',
    );
  });

  it('die passende Zeile leuchtet mit', () => {
    const lines = toPython(['right', { repeat: 2, body: ['magic', 'light'] }], ['up'], true);
    const lit = (ref: Ref) => lines.filter((l) => lineActive(l, ref, false)).map((l) => codeText([{ ...l, indent: 0 }]));
    expect(lit({ i: 1, j: 0, m: 0 })).toEqual(['hoch()', 'for i in range(2):', 'zauber()']);
    expect(lit({ i: 0 })).toEqual(['rechts()']);
  });

  it('jede Zeile hat eine Ansage, die es als Sprachdatei gibt', () => {
    const all = new Set(allPhrases());
    const lines = [
      ...toPython(['right', 'left', 'up', 'down', 'light', 'magic', { repeat: 6, body: [] }], [], true),
      ...rulesToPython([{ when: 'y', then: 'left' }, { when: 'r', then: null }], 'down'),
    ];
    for (const l of lines) if (l.say) expect(all.has(l.say)).toBe(true);
  });
});

describe('Schreibstube: Python-Zeilen lesen', () => {
  const L = (cmd: PyLine['cmd'], indent = 0, repeat?: number): PyLine => ({ cmd, indent, repeat });

  it('Befehle und Schleife', () => {
    const p = parsePy([L('up'), L('for', 0, 3), L('right', 1), L('light', 1), L('down')]);
    expect(p.error).toBeUndefined();
    expect(p.program).toEqual(['up', { repeat: 3, body: ['right', 'light'] }, 'down']);
    expect(p.lineOf({ i: 1, j: 1 })).toBe(3);
    expect(p.lineOf({ i: 2 })).toBe(4);
    expect(pyText([L('for', 0, 3), L('right', 1)])).toBe('for i in range(3):\n    rechts()');
  });

  it('Einrück-Fehler werden erkannt', () => {
    expect(parsePy([L('right', 1)]).error).toEqual({ line: 0, kind: 'indent' });
    expect(parsePy([L('for', 0, 2), L('right')]).error).toEqual({ line: 0, kind: 'emptyFor' });
    expect(parsePy([L('for', 0, 2)]).error).toEqual({ line: 0, kind: 'emptyFor' });
    expect(parsePy([L('for', 0, 2), L('for', 1, 2)]).error).toEqual({ line: 1, kind: 'forInFor' });
  });
});

describe('Schreibstube', () => {
  it('Musterlösung als Zeilen ergibt dieselbe Raupe und passt in die Zeilen', () => {
    for (const def of SCHREIB) {
      const p = parsePy(def.solutionCode!);
      expect(p.error).toBeUndefined();
      expect(p.program).toEqual(def.solution);
      expect(def.solutionCode!.length).toBeLessThanOrEqual(def.slots);
    }
  });

  it('schreib-3: die rote Zeile ist die fünfte', () => {
    const def = SCHREIB.find((d) => d.id === 'schreib-3')!;
    const p = parsePy(def.prefilledCode!);
    const res = run(parseLevel(def), p.program);
    expect(res.outcome).toBe('bump');
    expect(p.lineOf(res.errorRef!)).toBe(4);
  });

  it('schreib-6: falsch eingerückt zündet nur eine Laterne an', () => {
    const def = SCHREIB.find((d) => d.id === 'schreib-6')!;
    const res = run(parseLevel(def), parsePy(def.prefilledCode!).program);
    expect(res.outcome).toBe('unfinished');
    expect(res.lit.size).toBe(1);
  });

  it('for-Level brauchen die Schleife', () => {
    for (const id of ['schreib-4', 'schreib-5']) {
      const def = SCHREIB.find((d) => d.id === id)!;
      expect(solve(parseLevel(def))).toBeNull();
    }
  });
});

describe('Schreibstube: Tipps', () => {
  it('jedes Level ist nur mit Tipps lösbar (mit automatischem Einrücken)', () => {
    for (const def of SCHREIB) {
      const lvl = parseLevel(def);
      const lines: PyLine[] = (def.prefilledCode ?? []).map((l) => ({ ...l }));
      let done = false;
      for (let n = 0; n < 30 && !done; n++) {
        const t = tipCode(lvl, lines)!;
        if (t.kind === 'start') done = true;
        else if (t.kind === 'next') {
          const cmd = t.card === 'loop' ? 'for' : (t.card as Command);
          lines.push({ cmd, indent: autoIndent(lines, cmd), repeat: cmd === 'for' ? 2 : undefined });
        } else if (t.kind === 'wrong') {
          if (t.card) lines[t.ref.i].cmd = t.card === 'loop' ? 'for' : (t.card as Command);
          else lines.splice(t.ref.i, 1);
        } else if (t.kind === 'indent') lines[t.i].indent = lines[t.i].indent ? 0 : 1;
        else if (t.kind === 'count') lines[t.i].repeat = (lines[t.i].repeat ?? 2) + 1;
      }
      expect(done, def.id).toBe(true);
      expect(run(lvl, parsePy(lines).program).outcome).toBe('success');
    }
  });
});
