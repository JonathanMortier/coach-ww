import { describe, expect, it } from 'vitest';
import { coachMessage, genderize, introMessage, levelFor, streaks, type Entries } from './coach';
import { PHRASES, PHRASES_18 } from './phrases';

/** Générateur pseudo-aléatoire déterministe. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    return seed / 2 ** 32;
  };
}

describe('levelFor', () => {
  it('classe selon le max', () => {
    expect(levelFor(10, 23)).toBe('bravo');
    expect(levelFor(20, 23)).toBe('bravo');
    expect(levelFor(21, 23)).toBe('juste');
    expect(levelFor(23, 23)).toBe('juste');
    expect(levelFor(24, 23)).toBe('leger'); // +4 %
    expect(levelFor(25.3, 23)).toBe('leger'); // +10 %
    expect(levelFor(26, 23)).toBe('moyen');
    expect(levelFor(29.9, 23)).toBe('moyen'); // +30 %
    expect(levelFor(30, 23)).toBe('grave');
  });
});

describe('coachMessage', () => {
  const base = { max: 23, name: 'Julie', streak: 0, overStreak: 0 };

  it('cite le prénom parfois, mais pas toujours', () => {
    const rng = seeded(42);
    const texts = Array.from({ length: 200 }, () => coachMessage({ ...base, points: 30, rng }).text);
    const withName = texts.filter((t) => t.includes('Julie')).length;
    expect(withName).toBeGreaterThan(40);
    expect(withName).toBeLessThan(140);
  });

  it('ne cite jamais de prénom vide et ne laisse aucune variable', () => {
    const rng = seeded(1);
    for (const points of [5, 22, 24, 27, 40]) {
      for (let i = 0; i < 50; i++) {
        const { text } = coachMessage({ ...base, name: '  ', points, rng });
        expect(text).not.toMatch(/[{}]/);
        expect(text).not.toMatch(/^\s*[,…]/);
      }
    }
  });

  it('ne répète pas la phrase précédente', () => {
    const rng = seeded(7);
    let lastKey: string | undefined;
    for (let i = 0; i < 100; i++) {
      const m = coachMessage({ ...base, points: 26, lastKey, rng });
      expect(m.key).not.toBe(lastKey);
      lastKey = m.key;
    }
  });

  it('accorde « point » au singulier', () => {
    const rng = () => 0; // première phrase sans prénom du niveau léger : « {over} de trop »
    expect(coachMessage({ ...base, name: '', points: 24, rng }).text).toContain('1 point de trop');
    expect(coachMessage({ ...base, name: '', points: 25, rng }).text).toContain('2 points de trop');
  });

  it('ajoute la série et la récidive', () => {
    expect(coachMessage({ ...base, points: 10, streak: 5, rng: () => 0.9 }).text).toMatch(/5 jours/);
    expect(coachMessage({ ...base, points: 40, overStreak: 3, rng: () => 0.9 }).text).toMatch(/3 jours/);
    expect(coachMessage({ ...base, points: 10, streak: 2, rng: () => 0.9 }).text).not.toMatch(/2 jours/);
  });

  it('a assez de phrases avec et sans prénom à chaque niveau', () => {
    for (const list of [...Object.values(PHRASES), ...Object.values(PHRASES_18)]) {
      expect(list.filter((t) => t.includes('{name}')).length).toBeGreaterThanOrEqual(3);
      expect(list.filter((t) => !t.includes('{name}')).length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('accords selon le sexe', () => {
  const base = { max: 23, name: 'Julie', streak: 4, overStreak: 3 };
  const all = [...Object.values(PHRASES), ...Object.values(PHRASES_18)].flat();

  it('choisit la bonne forme', () => {
    expect(genderize('tu es [tombé|tombée]', 'h')).toBe('tu es tombé');
    expect(genderize('tu es [tombé|tombée]', 'f')).toBe('tu es tombée');
    expect(genderize('[gros|grosse] [porc|truie]')).toBe('gros porc');
  });

  it('a des crochets bien formés dans toutes les phrases', () => {
    for (const t of all) {
      for (const g of ['h', 'f'] as const) expect(genderize(t, g)).not.toMatch(/[[\]|]/);
    }
  });

  it('accorde les messages du coach', () => {
    const rng = seeded(9);
    for (const gender of ['h', 'f'] as const) {
      for (const points of [5, 22, 24, 27, 40]) {
        for (let i = 0; i < 80; i++) {
          const { text } = coachMessage({ ...base, points, gender, explicit: true, rng });
          expect(text).not.toMatch(/[[\]|{}]/);
        }
      }
    }
    const f = (points: number) => coachMessage({ ...base, name: '', points, gender: 'f', rng: () => 0 }).text;
    expect(f(5)).toContain('Repos, soldate');
  });
});

describe('mode -18', () => {
  const base = { max: 23, name: 'Julie', streak: 0, overStreak: 0 };
  const crude = new Set(Object.values(PHRASES_18).flat());

  it('n’utilise jamais de phrase grossière sans l’option', () => {
    const rng = seeded(3);
    for (const points of [5, 22, 24, 27, 40]) {
      for (let i = 0; i < 100; i++) {
        expect(coachMessage({ ...base, points, rng }).key).not.toMatch(/^x-/);
      }
    }
  });

  it('mélange phrases grossières et normales avec l’option', () => {
    const rng = seeded(11);
    const keys = Array.from({ length: 300 }, () => coachMessage({ ...base, points: 40, explicit: true, rng }).key);
    const n = keys.filter((k) => k.startsWith('x-')).length;
    expect(n).toBeGreaterThan(120);
    expect(n).toBeLessThan(260);
  });

  it('remplit toutes les variables des phrases grossières', () => {
    const rng = seeded(5);
    for (const points of [5, 22, 24, 27, 40]) {
      for (let i = 0; i < 80; i++) {
        const { text } = coachMessage({ ...base, name: '', points, explicit: true, streak: 4, overStreak: 3, rng });
        expect(text).not.toMatch(/[{}]/);
      }
    }
    expect(crude.size).toBeGreaterThan(40);
  });
});

describe('streaks', () => {
  const e: Entries = {
    '2026-03-01': { points: 30, max: 23 },
    '2026-03-02': { points: 20, max: 23 },
    '2026-03-03': { points: 23, max: 23 },
    '2026-03-04': { points: 18, max: 23 },
    '2026-03-06': { points: 30, max: 23 },
    '2026-03-07': { points: 25, max: 23 },
  };
  it('compte les jours consécutifs', () => {
    expect(streaks(e, '2026-03-04')).toEqual({ streak: 3, overStreak: 0 });
    expect(streaks(e, '2026-03-07')).toEqual({ streak: 0, overStreak: 2 });
    expect(streaks(e, '2026-03-05')).toEqual({ streak: 0, overStreak: 0 });
  });
  it('traverse les changements de mois', () => {
    expect(streaks({ '2026-02-28': { points: 1, max: 23 }, '2026-03-01': { points: 1, max: 23 } }, '2026-03-01').streak).toBe(2);
  });
});

it('introMessage', () => {
  expect(introMessage('Julie', 23)).toContain('Bonjour Julie');
  expect(introMessage('Julie', 23)).toContain('23');
});
