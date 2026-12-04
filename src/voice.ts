import type { Level } from './coach';
import { getSettings } from './store';

export const canSpeak = () => 'speechSynthesis' in window;

/** iPhone / iPad (les iPad récents se présentent comme un Mac tactile). */
export const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function frenchVoices(): SpeechSynthesisVoice[] {
  if (!canSpeak()) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('fr'));
}

/** Les voix arrivent parfois après le chargement (Chrome) : on attend l'évènement. */
export function onVoicesReady(cb: () => void): void {
  if (!canSpeak()) return;
  if (speechSynthesis.getVoices().length) cb();
  speechSynthesis.addEventListener?.('voiceschanged', cb, { once: true });
}

/**
 * Voix choisie dans les Réglages, sinon aucune : on donne seulement la langue et le système
 * prend sa voix française par défaut. Sur iPhone, getVoices() liste aussi des voix non
 * téléchargées : en imposer une rend l'appli muette, sans erreur.
 */
function chosenVoice(): SpeechSynthesisVoice | undefined {
  const wanted = getSettings().voiceURI;
  return wanted ? frenchVoices().find((v) => v.voiceURI === wanted) : undefined;
}

const MOOD: Record<Level | 'intro', { rate: number; pitch: number }> = {
  intro: { rate: 1, pitch: 0.9 },
  bravo: { rate: 1, pitch: 1 },
  juste: { rate: 1, pitch: 0.95 },
  leger: { rate: 1.05, pitch: 0.85 },
  moyen: { rate: 1.1, pitch: 0.8 },
  grave: { rate: 1.15, pitch: 0.7 },
};

// Safari peut libérer l'énoncé en cours de lecture s'il n'est plus référencé : on le garde ici.
let current: SpeechSynthesisUtterance | null = null;
let errorHandler: ((message: string) => void) | null = null;

/** Message affiché si la synthèse vocale échoue (pour savoir pourquoi sur iPhone). */
export function onSpeechError(cb: (message: string) => void): void {
  errorHandler = cb;
}

/**
 * Lit le texte. Sur iPhone, le premier appel doit partir directement d'un geste (clic),
 * sans attente asynchrone avant.
 */
export function speak(text: string, mood: Level | 'intro' = 'intro', onEnd?: () => void): void {
  if (!canSpeak()) return onEnd?.();
  const synth = window.speechSynthesis;
  // Mots en MAJUSCULES : certaines voix les épellent. On les passe en minuscules.
  const said = text.replace(/\p{Lu}{2,}[\p{Lu}’']*/gu, (w) => w.toLowerCase());
  const u = new SpeechSynthesisUtterance(said);
  const v = chosenVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? 'fr-FR';
  u.rate = MOOD[mood].rate;
  u.pitch = MOOD[mood].pitch;
  u.volume = 1;
  u.onend = () => {
    if (current === u) current = null;
    onEnd?.();
  };
  u.onerror = (e) => {
    if (current === u) current = null;
    onEnd?.();
    // « interrupted » / « canceled » : arrêt volontaire, pas une panne.
    if (e.error !== 'interrupted' && e.error !== 'canceled') errorHandler?.(`Voix indisponible (${e.error}).`);
  };
  current = u;

  const start = () => {
    synth.resume(); // Safari peut rester bloqué en pause après une interruption.
    synth.speak(u);
  };
  if (synth.speaking || synth.pending) {
    // WebKit ignore un speak() lancé juste après cancel() : on laisse passer un court instant.
    // (La lecture a déjà été débloquée par un geste précédent, le délai ne pose pas de problème.)
    synth.cancel();
    setTimeout(start, 120);
  } else {
    start();
  }
}

export function stopSpeaking(): void {
  if (canSpeak() && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  current = null;
}
