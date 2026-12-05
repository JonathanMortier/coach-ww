import { introMessage, type Gender } from '../coach';
import { h, parsePoints } from '../dom';
import { saveSettings } from '../store';
import { avatar, coachCard, segmented } from './ui';

export function renderOnboarding(main: HTMLElement, done: () => void): void {
  const name = h('input', { id: 'ob-name', type: 'text', autocomplete: 'given-name', autocapitalize: 'words', placeholder: 'Ton prénom', required: true, maxLength: 30 });
  const max = h('input', { id: 'ob-max', type: 'text', inputMode: 'decimal', value: '23', required: true, 'aria-describedby': 'ob-max-help' });
  const err = h('p', { class: 'error', role: 'alert' });
  let gender: Gender | '' = '';
  const sex = segmented<Gender | ''>([['h', '♂\uFE0E Homme'], ['f', '♀\uFE0E Femme']], '', (g) => {
    gender = g;
    clear();
  }, 'gender');
  sex.setAttribute('aria-label', 'Tu es'); // le titre visible a été retiré : on garde l'intitulé pour les lecteurs d'écran

  const nameRow = h('label', { class: 'row field', for: 'ob-name' }, h('span', null, 'Prénom'), name);
  const maxRow = h('label', { class: 'row field', for: 'ob-max' }, h('span', null, 'Points max par jour'), max);

  /** Affiche l'erreur et désigne le champ en cause. */
  const fail = (message: string, target: 'name' | 'sex' | 'max') => {
    err.textContent = message;
    nameRow.classList.toggle('invalid', target === 'name');
    maxRow.classList.toggle('invalid', target === 'max');
    sex.classList.remove('invalid');
    if (target === 'name') name.focus();
    if (target === 'max') {
      max.focus();
      max.select();
    }
    if (target === 'sex') {
      void sex.offsetWidth; // relance l'animation
      sex.classList.add('invalid');
      sex.querySelector('button')?.focus();
    }
  };
  const clear = () => {
    err.textContent = '';
    nameRow.classList.remove('invalid');
    maxRow.classList.remove('invalid');
    sex.classList.remove('invalid');
  };
  name.addEventListener('input', clear);
  max.addEventListener('input', clear);

  const form = h(
    'form',
    {
      class: 'onboarding',
      noValidate: true, // validation faite par l'appli (messages de Coach Pig + champ signalé)
      onsubmit: (e: Event) => {
        e.preventDefault();
        const n = name.value.trim();
        const m = parsePoints(max.value);
        if (!n) return fail('Coach Pig veut ton prénom, recrue.', 'name');
        if (!gender) return fail('Homme ou femme ? Coach Pig doit savoir comment t’engueuler.', 'sex');
        if (!m || m < 1) return fail('Indique un nombre de points valide.', 'max');
        const text = introMessage(n, m);
        // Lecture lancée directement dans le geste (obligatoire sur iPhone).
        const card = coachCard(text, 'intro', { autoplay: true });
        void saveSettings({ name: n, gender, maxPoints: m });
        main.replaceChildren(
          h('div', { class: 'onboarding' }, h('h1', null, `Rompez, ${n} !`), card, h('button', { class: 'primary', type: 'button', onclick: done }, 'Commencer')),
        );
      },
    },
    h('div', { class: 'hero' }, avatar(140)),
    h('h1', null, 'Coach Pig'),
    h('p', { class: 'lead' }, 'Chaque soir, tu donnes tes points à Coach Pig. Tu respectes ton quota : il te félicite. Tu dépasses : il te passe un savon.'),
    h(
      'div',
      { class: 'group' },
      nameRow,
      h('div', { class: 'row sex-row' }, sex),
      maxRow,
    ),
    h('p', { class: 'footnote', id: 'ob-max-help' }, 'Ton quota de points par jour. Tu pourras le changer dans les Réglages.'),
    err,
    h('button', { class: 'primary', type: 'submit' }, 'C’est parti'),
  );
  main.replaceChildren(form);
  // Pas de focus automatique : sur Android le clavier s'ouvrirait et cacherait la page.
}
