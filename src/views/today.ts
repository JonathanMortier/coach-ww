import { coachMessage, streaks } from '../coach';
import { addDays, dayLabel, h, num, parsePoints, s, todayIso, toast } from '../dom';
import { icon } from '../icons';
import { deleteEntry, getEntries, getSettings, saveEntry, saveSettings } from '../store';
import { coachCard, confirmSheet, largeTitle } from './ui';

function ring(points: number, max: number): SVGElement {
  const r = 84;
  const c = 2 * Math.PI * r;
  const ratio = max > 0 ? points / max : 0;
  const over = points > max;
  const main = Math.min(ratio, 1);
  const extra = over ? Math.min(ratio - 1, 1) : 0;
  // Poignée au bout de l'arc : montre qu'on peut faire tourner l'anneau.
  const a = ((ratio % 1 || (ratio > 0 ? 1 : 0)) * 2 * Math.PI) - Math.PI / 2;
  return s(
    'svg',
    { viewBox: '0 0 220 220', class: 'ring', 'aria-hidden': 'true' },
    s('circle', { cx: 110, cy: 110, r, class: 'ring-track' }),
    s('circle', { cx: 110, cy: 110, r, class: 'ring-fill', 'stroke-dasharray': `${main * c} ${c}`, transform: 'rotate(-90 110 110)' }),
    ...(extra > 0
      ? [s('circle', { cx: 110, cy: 110, r, class: 'ring-over', 'stroke-dasharray': `${extra * c} ${c}`, transform: 'rotate(-90 110 110)' })]
      : []),
    s('circle', { cx: 110 + r * Math.cos(a), cy: 110 + r * Math.sin(a), r: 10, class: 'ring-knob' }),
  );
}

/**
 * Molette : faire tourner l'anneau du doigt. Un tour complet = le quota du jour,
 * sens des aiguilles d'une montre = plus, sens inverse = moins.
 */
function dial(box: HTMLElement, max: number, get: () => number, set: (v: number) => void): void {
  let last: number | null = null; // angle précédent du doigt
  let turned = 0; // angle cumulé depuis le début du geste
  let start = 0;
  const step = (2 * Math.PI) / Math.max(1, max);

  const angle = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    return Math.hypot(x, y) < r.width * 0.12 ? null : Math.atan2(y, x); // trop près du centre : instable
  };

  box.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    box.setPointerCapture(e.pointerId);
    last = angle(e);
    turned = 0;
    start = get();
    box.classList.add('dragging');
    (document.activeElement as HTMLElement | null)?.blur?.(); // referme le clavier
  });
  box.addEventListener('pointermove', (e) => {
    if (!box.hasPointerCapture(e.pointerId)) return;
    const a = angle(e);
    if (a === null) return;
    if (last !== null) {
      let d = a - last;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      turned += d; // angle croissant = sens des aiguilles d'une montre (axe Y vers le bas)
    }
    last = a;
    const v = Math.max(0, Math.round(start + turned / step));
    if (v !== get()) {
      set(v);
      navigator.vibrate?.(6);
    }
    // En butée à 0 : on ne « stocke » pas de tours négatifs.
    if (v === 0 && start + turned / step < 0) turned = -start * step;
  });
  const end = (e: PointerEvent) => {
    if (box.hasPointerCapture(e.pointerId)) box.releasePointerCapture(e.pointerId);
    last = null;
    box.classList.remove('dragging');
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);

  box.addEventListener('keydown', (e) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    set(Math.max(0, Math.round(get()) + d));
  });
}

export function renderToday(main: HTMLElement, requested = todayIso()): void {
  const date = requested > todayIso() ? todayIso() : requested;
  const settings = getSettings();
  const existing = getEntries()[date];
  const max = existing?.max ?? settings.maxPoints;
  const isToday = date === todayIso();

  const input = h('input', {
    id: 'points',
    type: 'text',
    inputMode: 'decimal',
    autocomplete: 'off',
    placeholder: '0',
    value: existing ? num(existing.points) : '',
    'aria-label': 'Points mangés',
  });
  const ringBox = h('div', {
    class: 'ring-box',
    role: 'slider',
    tabIndex: 0,
    'aria-label': 'Points mangés : fais tourner l’anneau',
    'aria-valuemin': '0',
  });
  const ringValue = h('strong', { class: 'ring-value' });
  const ringSub = h('span', { class: 'ring-sub' });
  const result = h('div', { class: 'result' });

  const refresh = () => {
    const p = parsePoints(input.value) ?? 0;
    ringBox.replaceChildren(ring(p, max), h('div', { class: 'ring-text' }, ringValue, ringSub));
    ringValue.textContent = num(p);
    const left = max - p;
    ringSub.textContent = left >= 0 ? `sur ${num(max)} · reste ${num(left)}` : `sur ${num(max)} · +${num(-left)}`;
    ringBox.classList.toggle('over', left < 0);
    ringBox.setAttribute('aria-valuenow', String(p));
    ringBox.setAttribute('aria-valuetext', `${num(p)} points sur ${num(max)}`);
  };
  const bump = (d: number) => {
    const p = Math.max(0, (parsePoints(input.value) ?? 0) + d);
    input.value = num(p);
    refresh();
  };
  input.addEventListener('input', refresh);
  dial(
    ringBox,
    max,
    () => parsePoints(input.value) ?? 0,
    (v) => {
      input.value = num(v);
      refresh();
    },
  );

  const submit = (e: Event) => {
    e.preventDefault();
    const points = parsePoints(input.value);
    if (points === null) {
      toast('Entre un nombre de points.');
      input.focus();
      return;
    }
    input.blur();
    const entries = { ...getEntries(), [date]: { points, max } };
    const { streak, overStreak } = streaks(entries, date);
    const msg = coachMessage({ points, max, name: settings.name, streak, overStreak, lastKey: settings.lastKey, explicit: settings.explicit, gender: settings.gender });
    // La voix part tout de suite, dans le geste : condition pour que l'iPhone accepte de parler.
    const card = coachCard(msg.text, msg.level, { autoplay: settings.autoSpeak });
    result.replaceChildren(card);
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    submitBtn.textContent = 'Mettre à jour';
    void saveEntry(date, { points, max });
    void saveSettings({ lastKey: msg.key });
    delBtn.hidden = false;
  };

  const submitBtn = h('button', { class: 'primary', type: 'submit' }, existing ? 'Mettre à jour' : 'Valider');
  const delBtn = h(
    'button',
    {
      class: 'plain destructive',
      type: 'button',
      hidden: !existing,
      onclick: async () => {
        if (!(await confirmSheet(`Supprimer la saisie du ${dayLabel(date).toLowerCase()} ?`, 'Supprimer', { destructive: true }))) return;
        await deleteEntry(date);
        renderToday(main, date);
        toast('Saisie supprimée');
      },
    },
    'Supprimer cette saisie',
  );

  const go = (d: number) => (location.hash = `#/today/${addDays(date, d)}`);
  const dateNav = h(
    'div',
    { class: 'date-nav' },
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Jour précédent', onclick: () => go(-1) }, icon('prev', 22)),
    h('span', null, dayLabel(date)),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Jour suivant', disabled: isToday, onclick: () => go(1) }, icon('next', 22)),
  );

  const greeting = existing
    ? null
    : h('p', { class: 'hint' }, isToday ? `Alors ${settings.name}, combien de points aujourd’hui ?` : 'Saisie oubliée ? Coach Pig écoute.');

  main.replaceChildren(
    largeTitle(isToday ? 'Ce soir' : 'Rattrapage', dateNav),
    h(
      'form',
      { class: 'card entry', onsubmit: submit },
      ringBox,
      h('p', { class: 'ring-hint' }, 'Fais tourner l’anneau du doigt'),
      greeting,
      h(
        'div',
        { class: 'stepper' },
        h('button', { class: 'round', type: 'button', 'aria-label': 'Moins un point', onclick: () => bump(-1) }, icon('minus', 22)),
        input,
        h('button', { class: 'round', type: 'button', 'aria-label': 'Plus un point', onclick: () => bump(1) }, icon('plus', 22)),
      ),
      submitBtn,
    ),
    result,
    delBtn,
  );
  refresh();
}
