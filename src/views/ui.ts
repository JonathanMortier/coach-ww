import { coachMessage, type CoachMessage, type Level } from '../coach';
import { h } from '../dom';
import { icon } from '../icons';
import { canSpeak, isIOS, speak, stopSpeaking } from '../voice';

/**
 * Tête du coach : le cochon de l'icône (public/coach-pig.png).
 * L'humeur se voit au liseré coloré (vert = content, rouge = en colère).
 */
export function avatar(size = 56, mood: Level | 'intro' = 'intro'): HTMLImageElement {
  return h('img', {
    src: `${import.meta.env.BASE_URL}coach-pig.png`,
    width: size,
    height: size,
    alt: '',
    draggable: false,
    class: `avatar mood-${mood}`,
  });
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
    h('div', { class: 'coach-head' }, avatar(52, mood), h('div', null, h('strong', null, 'Coach Pig'), h('small', null, moodLabel(mood)))),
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

export function segmented<T extends string>(options: [T, string][], value: T, onChange: (v: T) => void, variant = ''): HTMLElement {
  const el = h('div', { class: `segmented ${variant}`.trim(), role: 'radiogroup' });
  const render = (v: T) =>
    el.replaceChildren(
      ...options.map(([k, label]) =>
        h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === v), 'data-value': k, class: k === v ? 'on' : '', onclick: () => { render(k); onChange(k); } }, label),
      ),
    );
  render(value);
  return el;
}

export type { CoachMessage };
export { coachMessage };

/**
 * Feuille de confirmation façon iOS, dans l'appli. Remplace window.confirm(),
 * que certains navigateurs et applis installées bloquent (il répond alors « non » sans rien afficher).
 */
export function confirmSheet(message: string, confirmLabel: string, opts: { destructive?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    const previous = document.activeElement as HTMLElement | null;
    const close = (ok: boolean) => {
      overlay.classList.remove('open');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => overlay.remove(), 250);
      previous?.focus?.();
      resolve(ok);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(false);
    };
    const cancel = h('button', { type: 'button', class: 'sheet-btn cancel', onclick: () => close(false) }, 'Annuler');
    const overlay = h(
      'div',
      { class: 'sheet-overlay', onclick: (e: Event) => e.target === overlay && close(false) },
      h(
        'div',
        { class: 'sheet', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': message },
        h(
          'div',
          { class: 'sheet-group' },
          h('p', { class: 'sheet-msg' }, message),
          h('button', { type: 'button', class: `sheet-btn${opts.destructive ? ' destructive' : ''}`, onclick: () => close(true) }, confirmLabel),
        ),
        cancel,
      ),
    );
    document.body.append(overlay);
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => {
      overlay.classList.add('open');
      cancel.focus();
    });
  });
}
