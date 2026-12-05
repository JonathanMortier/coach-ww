import { coachMessage, type CoachMessage, type Level } from '../coach';
import { h, s } from '../dom';
import { icon } from '../icons';
import { canSpeak, isIOS, speak, stopSpeaking } from '../voice';

/** Tête du sergent (même dessin que l'icône de l'appli). */
export function avatar(size = 56, mood: Level | 'intro' = 'intro'): SVGElement {
  const angry = mood === 'leger' || mood === 'moyen' || mood === 'grave';
  const brows = angry ? 'M160 282 L232 306 M352 282 L280 306' : 'M164 296 L232 290 M348 296 L280 290';
  const mouth =
    mood === 'grave' || mood === 'moyen'
      ? [s('ellipse', { cx: 256, cy: 420, rx: 58, ry: 40, fill: '#fff' }), s('ellipse', { cx: 256, cy: 426, rx: 40, ry: 26, class: 'av-mouth' })]
      : angry
        ? [s('path', { d: 'M206 428 L306 428', stroke: '#fff', 'stroke-width': 22, 'stroke-linecap': 'round' })]
        : [s('path', { d: 'M196 404 Q256 456 316 404', stroke: '#fff', 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none' })];
  return s(
    'svg',
    { viewBox: '0 0 512 512', width: size, height: size, class: `avatar mood-${mood}`, 'aria-hidden': 'true' },
    s('rect', { width: 512, height: 512, rx: 114, class: 'av-bg' }),
    s('path', { d: 'M160 196 L196 96 Q256 64 316 96 L352 196 Z', fill: '#fff' }),
    s('path', { d: 'M256 76 L256 120', class: 'av-crease', 'stroke-width': 10, 'stroke-linecap': 'round' }),
    s('ellipse', { cx: 256, cy: 204, rx: 196, ry: 30, fill: '#fff' }),
    s('path', { d: brows, stroke: '#fff', 'stroke-width': 24, 'stroke-linecap': 'round' }),
    s('circle', { cx: 204, cy: 340, r: 17, fill: '#fff' }),
    s('circle', { cx: 308, cy: 340, r: 17, fill: '#fff' }),
    ...mouth,
  );
}

/** Carte du coach : avatar, bulle et bouton « Écouter ». */
export function coachCard(text: string, mood: Level | 'intro', opts: { autoplay?: boolean } = {}): HTMLElement {
  const angry = mood === 'leger' || mood === 'moyen' || mood === 'grave';
  const btn = h('button', { class: 'listen', type: 'button' }, icon('speak', 18), h('span', null, 'Écouter'));
  const label = btn.querySelector('span')!;
  const setPlaying = (on: boolean) => {
    btn.classList.toggle('playing', on);
    label.textContent = on ? 'Stop' : 'Écouter';
  };
  btn.addEventListener('click', () => {
    if (btn.classList.contains('playing')) {
      stopSpeaking();
      setPlaying(false);
    } else {
      setPlaying(true);
      speak(text, mood, () => setPlaying(false));
    }
  });
  const card = h(
    'section',
    { class: `coach level-${mood}${angry ? ' angry' : ''}`, 'aria-live': 'polite' },
    h('div', { class: 'coach-head' }, avatar(52, mood), h('div', null, h('strong', null, 'Sergent'), h('small', null, moodLabel(mood)))),
    h('p', { class: 'bubble' }, text),
    canSpeak() ? btn : null,
    canSpeak() && isIOS() ? h('p', { class: 'sound-hint' }, 'Pas de son ? Coupe le mode silencieux de l’iPhone.') : null,
  );
  if (opts.autoplay && canSpeak()) {
    setPlaying(true);
    speak(text, mood, () => setPlaying(false));
  }
  if (angry) navigator.vibrate?.(mood === 'grave' ? [120, 60, 120, 60, 200] : [80, 50, 80]);
  return card;
}

function moodLabel(mood: Level | 'intro'): string {
  return { intro: 'Ton coach', bravo: 'Satisfait', juste: 'Méfiant', leger: 'Agacé', moyen: 'Furieux', grave: 'Hors de lui' }[mood];
}

// Observateur du grand titre affiché : un seul à la fois.
let titleObserver: IntersectionObserver | null = null;

/** Masque la barre compacte (changement d'écran). */
export function resetNavbar(): void {
  titleObserver?.disconnect();
  titleObserver = null;
  const bar = document.getElementById('navbar');
  if (bar) {
    bar.textContent = '';
    bar.classList.remove('show');
  }
}

/** Grand titre iOS + barre compacte qui apparaît au défilement. */
export function largeTitle(title: string, subtitle?: string | Node, trailing?: Node): HTMLElement {
  const h1 = h('h1', null, title);
  const header = h('header', { class: 'large-title' }, h('div', { class: 'lt-row' }, h1, trailing ?? null), subtitle ? h('p', { class: 'subtitle' }, subtitle) : null);
  const bar = document.getElementById('navbar');
  if (bar) {
    resetNavbar();
    bar.textContent = title;
    const io = (titleObserver = new IntersectionObserver(([e]) => bar.classList.toggle('show', !e.isIntersecting), {
      rootMargin: '-44px 0px 0px 0px',
    }));
    io.observe(h1);
  }
  return header;
}

export function segmented<T extends string>(options: [T, string][], value: T, onChange: (v: T) => void): HTMLElement {
  const el = h('div', { class: 'segmented', role: 'radiogroup' });
  const render = (v: T) =>
    el.replaceChildren(
      ...options.map(([k, label]) =>
        h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === v), class: k === v ? 'on' : '', onclick: () => { render(k); onChange(k); } }, label),
      ),
    );
  render(value);
  return el;
}

export type { CoachMessage };
export { coachMessage };
