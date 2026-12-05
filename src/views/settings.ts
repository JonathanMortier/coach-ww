import { BETA, VERSION } from '../env';
import { h, num, parsePoints, todayIso, toast } from '../dom';
import { icon } from '../icons';
import type { Gender } from '../coach';
import { exportBackup, getSettings, importBackup, resetAll, saveSettings, type Theme } from '../store';
import { canSpeak, frenchVoices, isIOS, onVoicesReady, speak } from '../voice';
import { confirmSheet, largeTitle, segmented } from './ui';

export function renderSettings(main: HTMLElement, onReset: () => void): void {
  const st = getSettings();

  const name = h('input', { id: 'set-name', type: 'text', value: st.name, autocapitalize: 'words', maxLength: 30 });
  name.addEventListener('change', () => {
    const v = name.value.trim();
    if (v) void saveSettings({ name: v }).then(() => toast('Prénom enregistré'));
    else name.value = getSettings().name;
  });

  const max = h('input', { id: 'set-max', type: 'text', inputMode: 'decimal', value: num(st.maxPoints) });
  max.addEventListener('change', () => {
    const v = parsePoints(max.value);
    if (v && v >= 1) void saveSettings({ maxPoints: v }).then(() => toast('Quota enregistré'));
    else max.value = num(getSettings().maxPoints);
  });

  const auto = h('input', { id: 'set-auto', type: 'checkbox', class: 'switch', checked: st.autoSpeak, role: 'switch' });
  auto.addEventListener('change', () => void saveSettings({ autoSpeak: auto.checked }));

  const explicit = h('input', { id: 'set-explicit', type: 'checkbox', class: 'switch', checked: st.explicit, role: 'switch' });
  explicit.addEventListener('change', async () => {
    if (
      explicit.checked &&
      !(await confirmSheet('Le mode -18 ajoute des gros mots et des insultes. Tu confirmes avoir 18 ans ou plus ?', 'J’ai 18 ans ou plus'))
    ) {
      explicit.checked = false;
      return;
    }
    void saveSettings({ explicit: explicit.checked }).then(() => toast(explicit.checked ? 'Mode -18 activé' : 'Mode -18 désactivé'));
  });

  const voice = h('select', { id: 'set-voice' });
  const fillVoices = () => {
    const voices = frenchVoices();
    voice.replaceChildren(
      h('option', { value: '' }, 'Automatique (recommandé)'),
      ...voices.map((v) => h('option', { value: v.voiceURI, selected: v.voiceURI === getSettings().voiceURI }, v.name)),
    );
  };
  fillVoices();
  onVoicesReady(fillVoices);
  voice.addEventListener('change', () => void saveSettings({ voiceURI: voice.value }));

  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    try {
      const n = await importBackup(JSON.parse(await f.text()));
      toast(`${n} jour${n > 1 ? 's' : ''} importé${n > 1 ? 's' : ''}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Import impossible');
    }
    fileInput.value = '';
  });

  const doExport = async () => {
    const json = JSON.stringify(exportBackup(), null, 2);
    const file = new File([json], `coach-pig-${todayIso()}.json`, { type: 'application/json' });
    // Sur iPhone : feuille de partage (Enregistrer dans Fichiers, AirDrop…).
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Sauvegarde Coach Pig' });
        return;
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return;
      }
    }
    const a = h('a', { href: URL.createObjectURL(file), download: file.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  main.replaceChildren(
    largeTitle('Réglages'),
    h('h2', { class: 'section' }, 'Profil'),
    h(
      'div',
      { class: 'group' },
      h('label', { class: 'row field', for: 'set-name' }, h('span', null, 'Prénom'), name),
      h('label', { class: 'row field', for: 'set-max' }, h('span', null, 'Points max par jour'), max),
    ),
    h('p', { class: 'footnote' }, 'Changer le quota ne modifie pas les jours déjà saisis.'),
    h('h2', { class: 'section' }, 'Sexe'),
    // ︎ : symbole en texte (sinon l'iPhone l'affiche en emoji coloré).
    segmented<Gender>([['h', '♂︎ Homme'], ['f', '♀︎ Femme']], st.gender, (g) => void saveSettings({ gender: g }).then(() => toast('Enregistré')), 'gender'),
    h('p', { class: 'footnote' }, 'Coach Pig accorde ses phrases (et ses insultes) en conséquence.'),
    h('h2', { class: 'section' }, 'Ton du coach'),
    h('div', { class: 'group' }, h('label', { class: 'row field', for: 'set-explicit' }, h('span', null, 'Mode -18'), explicit)),
    h('p', { class: 'footnote' }, 'Interdit aux moins de 18 ans : Coach Pig jure et t’insulte copieusement.'),
    h('h2', { class: 'section' }, 'Voix du coach'),
    canSpeak()
      ? h(
          'div',
          { class: 'group' },
          h('label', { class: 'row field', for: 'set-auto' }, h('span', null, 'Lire automatiquement'), auto),
          h('label', { class: 'row field', for: 'set-voice' }, h('span', null, 'Voix'), voice),
          h(
            'button',
            { class: 'row action', type: 'button', onclick: () => speak(`Garde-à-vous, ${getSettings().name} ! Ceci est un test.`, 'moyen') },
            icon('speak', 20),
            h('span', null, 'Tester la voix'),
          ),
        )
      : h('p', { class: 'footnote' }, 'La synthèse vocale n’est pas disponible sur cet appareil.'),
    ...(canSpeak() && isIOS()
      ? [h('p', { class: 'footnote' }, 'Sur iPhone, la voix est coupée en mode silencieux et suit le volume « Sonnerie ». Si une voix choisie reste muette, elle n’est pas téléchargée : reviens sur « Automatique » ou installe-la dans Réglages › Accessibilité › Contenu énoncé › Voix.')]
      : []),
    h('h2', { class: 'section' }, 'Apparence'),
    segmented<Theme>([['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']], st.theme, (t) => void saveSettings({ theme: t })),
    h('h2', { class: 'section' }, 'Données'),
    h(
      'div',
      { class: 'group' },
      h('button', { class: 'row action', type: 'button', onclick: doExport }, icon('download', 20), h('span', null, 'Exporter une sauvegarde')),
      h('button', { class: 'row action', type: 'button', onclick: () => fileInput.click() }, icon('upload', 20), h('span', null, 'Importer une sauvegarde')),
      h(
        'button',
        {
          class: 'row action destructive',
          type: 'button',
          onclick: async () => {
            if (!(await confirmSheet('Effacer le prénom, les réglages et tout l’historique ? C’est définitif.', 'Tout effacer', { destructive: true }))) return;
            await resetAll();
            onReset();
          },
        },
        icon('trash', 20),
        h('span', null, 'Tout effacer'),
      ),
    ),
    h('p', { class: 'footnote' }, 'Tes données restent sur ce téléphone. Exporte une sauvegarde de temps en temps pour ne rien perdre.'),
    h('p', { class: 'footnote version' }, `Coach Pig ${VERSION}${BETA ? ' · bêta' : ''}`),
    fileInput,
  );
}
