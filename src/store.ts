import { createStore, del as idbDel, get as idbGet, set as idbSet } from 'idb-keyval';
import { BETA, KEY_PREFIX } from './env';
import type { Entries, Entry, Gender } from './coach';

export type Theme = 'auto' | 'light' | 'dark';

export interface Settings {
  name: string;
  gender: Gender; // accords des phrases du coach
  maxPoints: number;
  autoSpeak: boolean;
  voiceURI: string; // '' = choix automatique
  theme: Theme;
  explicit: boolean; // mode -18 (gros mots et insultes)
  lastKey?: string; // dernière phrase du coach
}

// La bêta (branche develop) a sa propre base : ses données de test ne touchent pas la version stable.
const db = BETA ? createStore('coach-ww-beta', 'keyval') : undefined;
const get = <T>(k: string) => idbGet<T>(k, db);
const set = (k: string, v: unknown) => idbSet(k, v, db);
const del = (k: string) => idbDel(k, db);

const DEFAULTS: Settings = { name: '', gender: 'h', maxPoints: 23, autoSpeak: true, voiceURI: '', theme: 'auto', explicit: false };

let settings: Settings = { ...DEFAULTS };
let entries: Entries = {};

/** Chargé une fois au démarrage, puis lu de façon synchrone. */
export async function load(): Promise<void> {
  settings = { ...DEFAULTS, ...((await get<Settings>('settings')) ?? {}) };
  entries = (await get<Entries>('entries')) ?? {};
  navigator.storage?.persist?.().catch(() => {});
}

export const getSettings = (): Readonly<Settings> => settings;
export const isOnboarded = () => settings.name.trim() !== '';

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  settings = { ...settings, ...patch };
  await set('settings', settings);
  if (patch.theme) applyTheme();
}

export const getEntries = (): Readonly<Entries> => entries;

export async function saveEntry(date: string, entry: Entry): Promise<void> {
  entries = { ...entries, [date]: entry };
  await set('entries', entries);
}

export async function deleteEntry(date: string): Promise<void> {
  const { [date]: _, ...rest } = entries;
  entries = rest;
  await set('entries', entries);
}

/** Dates triées, de la plus ancienne à la plus récente. */
export const sortedDates = () => Object.keys(entries).sort();

export function applyTheme(): void {
  const t = settings.theme;
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(`${KEY_PREFIX}theme`, t);
  } catch {}
}

// --- Sauvegarde / restauration -------------------------------------------------

// Identifiant interne « coach-ww » gardé : les sauvegardes déjà exportées restent importables.
export interface Backup {
  app: 'coach-ww';
  version: 1;
  exportedAt: string;
  settings: Settings;
  entries: Entries;
}

export function exportBackup(): Backup {
  return { app: 'coach-ww', version: 1, exportedAt: new Date().toISOString(), settings, entries };
}

export async function importBackup(data: unknown): Promise<number> {
  const b = data as Partial<Backup>;
  if (!b || b.app !== 'coach-ww' || typeof b.entries !== 'object' || b.entries === null) {
    throw new Error('Ce fichier n’est pas une sauvegarde Coach Pig.');
  }
  const clean: Entries = {};
  for (const [date, e] of Object.entries(b.entries)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(e?.points) && Number.isFinite(e?.max)) {
      clean[date] = { points: e.points, max: e.max };
    }
  }
  entries = { ...entries, ...clean };
  await set('entries', entries);
  if (b.settings && !settings.name) await saveSettings({ ...DEFAULTS, ...b.settings });
  return Object.keys(clean).length;
}

export async function resetAll(): Promise<void> {
  await del('entries');
  await del('settings');
  entries = {};
  settings = { ...DEFAULTS };
  applyTheme();
}
