import { registerSW } from 'virtual:pwa-register';
import { h, toast } from './dom';
import { icon } from './icons';
import { applyTheme, isOnboarded, load } from './store';
import { renderHistory } from './views/history';
import { renderOnboarding } from './views/onboarding';
import { renderSettings } from './views/settings';
import { renderToday } from './views/today';
import { resetNavbar } from './views/ui';
import { onSpeechError, stopSpeaking } from './voice';
import './style.css';

registerSW({ immediate: true });
onSpeechError(toast);

const main = document.getElementById('app')!;
document.body.prepend(h('div', { id: 'navbar', 'aria-hidden': 'true' }));
const tabs = {
  today: h('a', { href: '#/today' }, icon('today', 26), h('span', null, 'Ce soir')),
  history: h('a', { href: '#/history' }, icon('history', 26), h('span', null, 'Progression')),
  settings: h('a', { href: '#/settings' }, icon('settings', 26), h('span', null, 'Réglages')),
};
const nav = h('nav', { class: 'tabs' }, Object.values(tabs));
document.body.append(nav);

function route() {
  stopSpeaking();
  resetNavbar();
  window.scrollTo(0, 0);
  if (!isOnboarded()) {
    nav.hidden = true;
    document.body.classList.add('no-tabs');
    renderOnboarding(main, () => {
      if (location.hash === '#/today') route();
      else location.hash = '#/today'; // déclenche route() via hashchange
    });
    return;
  }
  nav.hidden = false;
  document.body.classList.remove('no-tabs');
  const [, page = 'today', arg] = location.hash.split('/');
  Object.entries(tabs).forEach(([k, el]) => {
    el.classList.toggle('active', k === page);
    if (k === page) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  switch (page) {
    case 'history':
      renderHistory(main);
      break;
    case 'settings':
      renderSettings(main, () => {
        // Après « Tout effacer » : adresse nette, puis écran d'accueil comme au 1er lancement.
        history.replaceState(null, '', location.pathname + location.search);
        route();
      });
      break;
    default:
      renderToday(main, arg && /^\d{4}-\d{2}-\d{2}$/.test(arg) ? arg : undefined);
  }
}

await load();
applyTheme();
window.addEventListener('hashchange', route);
route();
