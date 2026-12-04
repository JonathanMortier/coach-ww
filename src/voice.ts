import type { Level } from './coach';
import { getSettings } from './store';

export const canSpeak = () => 'speechSynthesis' in window;

export function frenchVoices(): SpeechSynthesisVoice[] {
  if (!canSpeak()) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'));
}

/** Les voix arrivent parfois après le chargement (Chrome) : on attend l'évènement. */
export function onVoicesReady(cb: () => void): void {
  if (!canSpeak()) return;
  if (speechSynthesis.getVoices().length) cb();
  speechSynthesis.addEventListener('voiceschanged', cb, { once: true });
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = frenchVoices();
  const wanted = getSettings().voiceURI;
  return (
    voices.find((v) => v.voiceURI === wanted) ??
    // Voix masculines françaises connues (iPhone, macOS, Android, Windows), puis fr-FR.
    voices.find((v) => /thomas|daniel|nicolas|paul|henri|mathieu/i.test(v.name) && v.lang === 'fr-FR') ??
    voices.find((v) => v.lang === 'fr-FR') ??
    voices[0]
  );
}

const MOOD: Record<Level | 'intro', { rate: number; pitch: number }> = {
  intro: { rate: 1, pitch: 0.9 },
  bravo: { rate: 1, pitch: 1 },
  juste: { rate: 1, pitch: 0.95 },
  leger: { rate: 1.05, pitch: 0.85 },
  moyen: { rate: 1.12, pitch: 0.8 },
  grave: { rate: 1.2, pitch: 0.7 },
};

/**
 * Lit le texte. Sur iPhone, l'appel doit partir directement d'un geste (clic),
 * sans attente asynchrone avant.
 */
export function speak(text: string, mood: Level | 'intro' = 'intro', onEnd?: () => void): void {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  // Mots en MAJUSCULES : certaines voix les épellent. On les passe en minuscules.
  const said = text.replace(/\p{Lu}{2,}[\p{Lu}’']*/gu, (w) => w.toLowerCase());
  const u = new SpeechSynthesisUtterance(said);
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? 'fr-FR';
  u.rate = MOOD[mood].rate;
  u.pitch = MOOD[mood].pitch;
  if (onEnd) {
    u.onend = onEnd;
    u.onerror = onEnd;
  }
  speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  if (canSpeak()) speechSynthesis.cancel();
}
