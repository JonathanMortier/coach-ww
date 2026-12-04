import { lineChart, type Point } from '../chart';
import { streaks } from '../coach';
import { addDays, dayLabelShort, h, num, todayIso } from '../dom';
import { icon } from '../icons';
import { KEY_PREFIX } from '../env';
import { getEntries } from '../store';
import { largeTitle, segmented } from './ui';

type Range = '7' | '30' | '90' | 'all';

function savedRange(): Range {
  try {
    const r = localStorage.getItem(`${KEY_PREFIX}range`);
    if (r === '7' || r === '30' || r === '90' || r === 'all') return r;
  } catch {}
  return '30';
}

export function renderHistory(main: HTMLElement): void {
  const body = h('div');
  const draw = (range: Range) => {
    try {
      localStorage.setItem(`${KEY_PREFIX}range`, range);
    } catch {}
    const entries = getEntries();
    const from = range === 'all' ? '' : addDays(todayIso(), -(Number(range) - 1));
    const data: Point[] = Object.keys(entries)
      .filter((d) => d >= from)
      .sort()
      .map((date) => ({ date, ...entries[date] }));

    if (data.length === 0) {
      body.replaceChildren(
        h('div', { class: 'empty card' }, h('strong', null, 'Rien à afficher'), h('p', null, 'Saisis tes points ce soir : la courbe apparaîtra ici.')),
      );
      return;
    }
    const ok = data.filter((d) => d.points <= d.max).length;
    const avg = data.reduce((a, d) => a + d.points, 0) / data.length;
    const { streak } = streaks(entries, todayIso());
    const streakNow = streak || streaks(entries, addDays(todayIso(), -1)).streak;

    const chartCard = h('section', { class: 'card chart-card' });
    body.replaceChildren(
      h(
        'div',
        { class: 'tiles' },
        h('div', { class: 'tile' }, h('small', null, 'Moyenne'), h('strong', null, num(avg)), h('span', null, 'pts / jour')),
        h('div', { class: 'tile' }, h('small', null, 'Réussite'), h('strong', null, `${Math.round((ok / data.length) * 100)} %`), h('span', null, `${ok} / ${data.length} jours`)),
        h('div', { class: 'tile' }, h('small', null, 'Série'), h('strong', null, String(streakNow)), h('span', null, streakNow > 1 ? 'jours d’affilée' : 'jour')),
      ),
      chartCard,
      h('h2', { class: 'section' }, 'Jours'),
      h(
        'ul',
        { class: 'group list' },
        [...data].reverse().map((d) => {
          const over = d.points > d.max;
          return h(
            'li',
            null,
            h(
              'a',
              { class: 'row', href: `#/today/${d.date}` },
              h('span', { class: `badge ${over ? 'over' : 'ok'}` }, over ? 'Dépassé' : 'OK'),
              h('span', { class: 'grow' }, dayLabelShort(d.date)),
              h('span', { class: 'value' }, `${num(d.points)} / ${num(d.max)}`),
              icon('next', 18),
            ),
          );
        }),
      ),
    );
    // Largeur réelle connue une fois la carte dans la page.
    requestAnimationFrame(() => chartCard.replaceChildren(lineChart(data, chartCard.clientWidth - 24)));
  };

  const range = savedRange();
  main.replaceChildren(
    largeTitle('Progression'),
    segmented<Range>([['7', '7 j'], ['30', '30 j'], ['90', '90 j'], ['all', 'Tout']], range, draw),
    body,
  );
  draw(range);
}
