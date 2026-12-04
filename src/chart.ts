import type { Entry } from './coach';
import { h, num, parseIso, s, shortDate } from './dom';

export interface Point extends Entry {
  date: string;
}

const DAY = 86_400_000;

/** Pas « rond » pour l'axe vertical. */
function niceStep(range: number): number {
  const raw = range / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * p).find((st) => st >= raw) ?? raw;
}

/**
 * Courbe des points par jour + ligne pointillée du max.
 * Un toucher / survol affiche le détail du jour le plus proche.
 */
export function lineChart(data: Point[], width: number, height = 230): HTMLElement {
  const wrap = h('div', { class: 'chart' });
  if (data.length === 0) return wrap;

  const pad = { top: 16, right: 40, bottom: 28, left: 34 };
  const iw = Math.max(10, width - pad.left - pad.right);
  const ih = height - pad.top - pad.bottom;

  const t0 = parseIso(data[0].date).getTime();
  const t1 = parseIso(data[data.length - 1].date).getTime();
  const span = Math.max(DAY, t1 - t0);
  const yMaxRaw = Math.max(...data.map((d) => Math.max(d.points, d.max))) * 1.1;
  const step = niceStep(yMaxRaw);
  const yMax = Math.ceil(yMaxRaw / step) * step;

  const x = (d: Point) =>
    data.length === 1 ? pad.left + iw / 2 : pad.left + ((parseIso(d.date).getTime() - t0) / span) * iw;
  const y = (v: number) => pad.top + ih - (v / yMax) * ih;

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    role: 'img',
    'aria-label': `Courbe des points sur ${data.length} jour${data.length > 1 ? 's' : ''}`,
  });

  // Grille et axe Y (discrets).
  for (let v = 0; v <= yMax + 1e-9; v += step) {
    svg.append(
      s('line', { x1: pad.left, x2: pad.left + iw, y1: y(v), y2: y(v), class: v === 0 ? 'axis' : 'grid' }),
      s('text', { x: pad.left - 8, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }, num(v)),
    );
  }

  // Axe X : 2 à 4 dates.
  const nTicks = Math.min(data.length, width < 360 ? 3 : 4);
  const seen = new Set<string>();
  for (let i = 0; i < nTicks; i++) {
    const d = data[Math.round((i * (data.length - 1)) / Math.max(1, nTicks - 1))];
    if (seen.has(d.date)) continue;
    seen.add(d.date);
    const anchor = nTicks > 1 && i === 0 ? 'start' : nTicks > 1 && i === nTicks - 1 ? 'end' : 'middle';
    svg.append(s('text', { x: x(d), y: height - 8, class: 'tick', 'text-anchor': anchor }, shortDate(d.date)));
  }

  // Max (en escalier s'il a changé dans le temps).
  let maxPath = '';
  data.forEach((d, i) => {
    maxPath += i === 0 ? `M${data.length === 1 ? pad.left : x(d)} ${y(d.max)}` : ` H${x(d)} V${y(d.max)}`;
  });
  maxPath += ` H${pad.left + iw}`;
  const last = data[data.length - 1];
  svg.append(
    s('path', { d: maxPath, class: 'max-line' }),
    s('text', { x: pad.left + iw + 6, y: y(last.max) + 4, class: 'max-label' }, 'max'),
  );

  // Courbe.
  if (data.length > 1) {
    const d = data.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p.points).toFixed(1)}`).join(' ');
    svg.append(s('path', { d, class: 'line' }));
  }
  const dense = data.length > 45;
  for (const p of data) {
    const over = p.points > p.max;
    if (dense && !over) continue;
    svg.append(s('circle', { cx: x(p), cy: y(p.points), r: dense ? 3.5 : 4.5, class: over ? 'dot over' : 'dot ok' }));
  }

  // Survol / toucher.
  const cross = s('line', { y1: pad.top, y2: pad.top + ih, class: 'cross', visibility: 'hidden' });
  const focus = s('circle', { r: 6, class: 'focus', visibility: 'hidden' });
  svg.append(cross, focus);
  const tip = h('div', { class: 'tip', hidden: true });
  wrap.append(svg, tip);

  const show = (ev: PointerEvent) => {
    const rect = svg.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * width;
    let best = data[0];
    for (const p of data) if (Math.abs(x(p) - px) < Math.abs(x(best) - px)) best = p;
    const bx = x(best);
    const by = y(best.points);
    for (const [el, k, v] of [
      [cross, 'x1', bx],
      [cross, 'x2', bx],
      [focus, 'cx', bx],
      [focus, 'cy', by],
    ] as const)
      el.setAttribute(k, String(v));
    cross.setAttribute('visibility', 'visible');
    focus.setAttribute('visibility', 'visible');
    focus.setAttribute('class', best.points > best.max ? 'focus over' : 'focus ok');
    const diff = best.points - best.max;
    tip.replaceChildren(
      h('strong', null, `${num(best.points)} pts`),
      h('span', null, shortDate(best.date)),
      h('span', { class: diff > 0 ? 'bad' : 'good' }, diff > 0 ? `+${num(diff)} au-dessus du max` : `${num(-diff)} sous le max`),
    );
    tip.hidden = false;
    const left = (bx / width) * rect.width;
    tip.style.left = `${Math.min(Math.max(left, 70), rect.width - 70)}px`;
  };
  const hide = () => {
    tip.hidden = true;
    cross.setAttribute('visibility', 'hidden');
    focus.setAttribute('visibility', 'hidden');
  };
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerleave', hide);
  return wrap;
}
