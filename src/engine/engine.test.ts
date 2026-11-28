import { describe, expect, it } from 'vitest';
import { parseLevel, run } from './interpreter';
import { WIESE } from './levels';
import { solve } from './solver';

describe('Level der Blumenwiese', () => {
  for (const def of WIESE) {
    it(`${def.id} ist mit den erlaubten Karten lösbar`, () => {
      const lvl = parseLevel(def);
      const sol = solve(lvl);
      expect(sol).not.toBeNull();
      expect(sol!.length).toBeLessThanOrEqual(def.slots);
      expect(run(lvl, sol!).outcome).toBe('success');
    });
  }

  it('wiese-5 startet mit einem Käfer, der gegen den Baum fliegt', () => {
    const def = WIESE.find((d) => d.id === 'wiese-5')!;
    const res = run(parseLevel(def), def.prefilled!);
    expect(res.outcome).toBe('bump');
    expect(res.errorIndex).toBe(1);
  });

  it('wiese-5 lässt sich durch Tauschen von zwei Teilen reparieren', () => {
    const def = WIESE.find((d) => d.id === 'wiese-5')!;
    const fixed = [...def.prefilled!];
    fixed[1] = 'right';
    fixed[2] = 'up';
    expect(run(parseLevel(def), fixed).outcome).toBe('success');
  });
});

describe('Interpreter', () => {
  const lvl = parseLevel({ id: 't', map: ['SL', 'T.'], palette: [], slots: 5, intro: '' });

  it('hält beim Anstoßen an und merkt sich das Raupenteil', () => {
    const res = run(lvl, ['down', 'right', 'light']);
    expect(res.outcome).toBe('bump');
    expect(res.errorIndex).toBe(0);
    expect(res.events).toHaveLength(1);
  });

  it('Rand des Spielfelds blockiert ebenfalls', () => {
    expect(run(lvl, ['up']).outcome).toBe('bump');
  });

  it('Stern ohne Laterne verpufft, das Programm läuft weiter', () => {
    const res = run(lvl, ['light', 'right', 'light']);
    expect(res.events.map((e) => e.kind)).toEqual(['fizzle', 'move', 'light']);
    expect(res.outcome).toBe('success');
  });

  it('ohne angezündete Laterne ist das Level unfertig', () => {
    expect(run(lvl, ['right']).outcome).toBe('unfinished');
  });
});
