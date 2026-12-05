import {
  INTRO,
  PHRASES,
  PHRASES_18,
  RELAPSE_PHRASES,
  RELAPSE_PHRASES_18,
  STREAK_PHRASES,
  STREAK_PHRASES_18,
  type Level,
} from './phrases';

export type { Level };

/** Sexe de l'utilisateur : h = homme, f = femme. */
export type Gender = 'h' | 'f';

/** Une saisie : points mangés et max en vigueur ce jour-là (le max peut changer dans le temps). */
export interface Entry {
  points: number;
  max: number;
}
export type Entries = Record<string, Entry>; // clé : date ISO AAAA-MM-JJ

export interface CoachInput {
  points: number;
  max: number;
  name: string;
  streak: number; // jours réussis d'affilée, aujourd'hui compris
  overStreak: number; // jours ratés d'affilée, aujourd'hui compris
  lastKey?: string; // phrase dite la dernière fois (évite les répétitions)
  explicit?: boolean; // mode -18 : gros mots et insultes
  gender?: Gender; // accords des phrases (masculin par défaut)
  rng?: () => number;
}

export interface CoachMessage {
  level: Level;
  text: string;
  key: string;
  angry: boolean;
}

/** Probabilité de citer le prénom quand il est connu. */
export const NAME_PROBABILITY = 0.4;

/** En mode -18, probabilité de piocher une réplique grossière plutôt qu'une normale. */
export const EXPLICIT_PROBABILITY = 0.6;

export function levelFor(points: number, max: number): Level {
  if (points <= max) return points <= max - 3 ? 'bravo' : 'juste';
  const ratio = (points - max) / max;
  if (ratio <= 0.1 + 1e-9) return 'leger';
  if (ratio <= 0.3 + 1e-9) return 'moyen';
  return 'grave';
}

export const isAngry = (level: Level) => level === 'leger' || level === 'moyen' || level === 'grave';

const fmt = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
const pts = (n: number) => `${fmt(n)} point${Math.abs(n) >= 2 ? 's' : ''}`;

/** Choisit la forme selon le sexe : « [tombé|tombée] » → « tombé » ou « tombée ». */
export function genderize(template: string, gender: Gender = 'h'): string {
  return template.replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m: string, f: string) => (gender === 'f' ? f : m));
}

export function fill(template: string, v: Record<string, string>): string {
  return genderize(template, v.gender === 'f' ? 'f' : 'h').replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');
}

const pick = <T>(list: T[], rng: () => number): T => list[Math.floor(rng() * list.length) % list.length];

export function coachMessage(input: CoachInput): CoachMessage {
  const rng = input.rng ?? Math.random;
  const { points, max } = input;
  const name = input.name.trim();
  const level = levelFor(points, max);

  const crude = input.explicit === true && rng() < EXPLICIT_PROBABILITY;
  const all = crude
    ? PHRASES_18[level].map((t, i) => ({ t, key: `x-${level}:${i}` }))
    : PHRASES[level].map((t, i) => ({ t, key: `${level}:${i}` }));
  const fresh = all.filter((p) => p.key !== input.lastKey);
  const withName = fresh.filter((p) => p.t.includes('{name}'));
  const withoutName = fresh.filter((p) => !p.t.includes('{name}'));
  const useName = name !== '' && withName.length > 0 && rng() < NAME_PROBABILITY;
  const chosen = pick(useName ? withName : withoutName.length ? withoutName : fresh, rng);

  const vars = {
    name,
    points: fmt(points),
    max: fmt(max),
    over: pts(Math.max(0, points - max)),
    left: pts(Math.max(0, max - points)),
    streak: String(input.streak),
    overStreak: String(input.overStreak),
    gender: input.gender ?? 'h',
  };
  let text = fill(chosen.t, vars);
  const angry = isAngry(level);
  const streakList = crude ? STREAK_PHRASES_18 : STREAK_PHRASES;
  const relapseList = crude ? RELAPSE_PHRASES_18 : RELAPSE_PHRASES;
  if (!angry && input.streak >= 3) text += ' ' + fill(pick(streakList, rng), vars);
  if (angry && input.overStreak >= 2) text += ' ' + fill(pick(relapseList, rng), vars);

  return { level, text, key: chosen.key, angry };
}

export function introMessage(name: string, max: number): string {
  return fill(INTRO, { name: name.trim(), max: fmt(max) });
}

function prevDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

/** Séries consécutives se terminant à `date` (incluse) : jours réussis et jours ratés. */
export function streaks(entries: Entries, date: string): { streak: number; overStreak: number } {
  const count = (ok: boolean) => {
    let n = 0;
    let d = date;
    for (;;) {
      const e = entries[d];
      if (!e || e.points <= e.max !== ok) return n;
      n++;
      d = prevDay(d);
    }
  };
  return { streak: count(true), overStreak: count(false) };
}
