import { introMessage, type Gender } from '../coach';
import { h, parsePoints } from '../dom';
import { saveSettings } from '../store';
import { avatar, coachCard, segmented } from './ui';

export function renderOnboarding(main: HTMLElement, done: () => void): void {
  const name = h('input', { id: 'ob-name', type: 'text', autocomplete: 'given-name', autocapitalize: 'words', placeholder: 'Ton prénom', required: true, maxLength: 30 });
  const max = h('input', { id: 'ob-max', type: 'text', inputMode: 'decimal', value: '23', required: true });
  const err = h('p', { class: 'error', role: 'alert' });
  let gender: Gender | '' = '';
  const sex = segmented<Gender | ''>([['h', '♂\uFE0E Homme'], ['f', '♀\uFE0E Femme']], '', (g) => {
    gender = g;
    err.textContent = '';
  });

  const form = h(
    'form',
    {
      class: 'onboarding',
      onsubmit: (e: Event) => {
        e.preventDefault();
        const n = name.value.trim();
        const m = parsePoints(max.value);
        if (!n) return void (err.textContent = 'Le sergent veut ton prénom, recrue.');
        if (!gender) return void (err.textContent = 'Homme ou femme ? Le sergent doit savoir comment t’engueuler.');
        if (!m || m < 1) return void (err.textContent = 'Indique un nombre de points valide.');
        const text = introMessage(n, m);
        // Lecture lancée directement dans le geste (obligatoire sur iPhone).
        const card = coachCard(text, 'intro', { autoplay: true });
        void saveSettings({ name: n, gender, maxPoints: m });
        main.replaceChildren(
          h('div', { class: 'onboarding' }, h('h1', null, `Rompez, ${n} !`), card, h('button', { class: 'primary', type: 'button', onclick: done }, 'Commencer')),
        );
      },
    },
    h('div', { class: 'hero' }, avatar(112)),
    h('h1', null, 'Coach WW'),
    h('p', { class: 'lead' }, 'Chaque soir, tu donnes tes points au sergent. Tu respectes ton quota : il te félicite. Tu dépasses : il te passe un savon.'),
    h(
      'div',
      { class: 'group' },
      h('label', { class: 'row field', for: 'ob-name' }, h('span', null, 'Prénom'), name),
      h('label', { class: 'row field', for: 'ob-max' }, h('span', null, 'Points max par jour'), max),
    ),
    h('h2', { class: 'section' }, 'Tu es'),
    sex,
    err,
    h('button', { class: 'primary', type: 'submit' }, 'C’est parti'),
  );
  main.replaceChildren(form);
  setTimeout(() => name.focus(), 300);
}
