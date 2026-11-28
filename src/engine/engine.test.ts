import { describe, expect, it } from 'vitest';
import { flatten, parseLevel, run, slotsUsed } from './interpreter';
import { ALL_LEVELS, FLUSS, HOEHLE, START, WALD, WIESE } from './levels';
import { runRules, solveRules } from './rules';
import { solve } from './solver';
import { LOOP_BODY_MAX, LOOP_MAX, LOOP_MIN, MAGIC_MAX, isLoop, type Block } from './types';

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
