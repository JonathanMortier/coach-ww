# Coach Pig

PWA (iPhone + Android) : chaque soir, tu donnes tes points du jour à Coach Pig, un cochon coach au caractère de sergent instructeur.
Sous ton quota, il te félicite. Au-dessus, il t'engueule, de plus en plus fort selon le dépassement.
Tout ce qu'il dit peut être écouté à voix haute.

- **Front** : Vite + TypeScript, hébergé sur GitHub Pages, fonctionne hors ligne
- **Voix** : synthèse vocale du téléphone (Web Speech API) : gratuite, sans serveur ni clé
- **Données** : stockées sur le téléphone (IndexedDB). Export / import d'une sauvegarde JSON dans les Réglages

## Fonctions

- 1er lancement : prénom, sexe (homme / femme) + points max par jour. Le coach accorde ses phrases selon le sexe (« tu es tombé / tombée », « gros porc / grosse truie »…), modifiable dans les Réglages
- **Ce soir** : saisie des points (jour courant ou jour oublié), anneau de progression, réaction du coach, bouton « Écouter »
- Le coach cite parfois ton prénom (environ 4 fois sur 10), ne répète jamais la même phrase deux fois de suite, salue les séries de jours réussis et repère les récidives
- **Progression** : courbe sur 7 j / 30 j / 90 j / tout, moyenne, taux de réussite, série en cours, liste des jours (toucher un jour pour le modifier)
- Une centaine de répliques au ton varié : fier, absurde, pince-sans-rire, franchement méchant
- **Mode -18** (Réglages, désactivé par défaut, confirmation d'âge) : Coach Pig jure et insulte ; environ 6 répliques sur 10 viennent alors du lot grossier
- **Réglages** : prénom, sexe, quota, mode -18, voix, lecture automatique, thème clair/sombre, sauvegarde

Les répliques sont dans [src/phrases.ts](src/phrases.ts) : ajoute les tiennes.

## Développement

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # tests de la logique du coach
npm run build
npm run icons   # régénère les icônes à partir de docs/icon-coachpig-1024.png
```

## Branches et mise en ligne (GitHub Pages)

| Branche   | Rôle            | Adresse                                         | Nom sur l'iPhone |
|-----------|-----------------|-------------------------------------------------|------------------|
| `develop` | bêta, pour tester | `https://jonathanmortier.github.io/coach-ww/beta/` | Coach Pig β      |
| `main`    | version stable  | `https://jonathanmortier.github.io/coach-ww/`      | Coach Pig        |

On travaille sur `develop`. Chaque push lance les tests puis republie le site (le workflow
[.github/workflows/deploy.yml](.github/workflows/deploy.yml) reconstruit les deux branches à chaque fois).
Quand la bêta est validée :

```bash
git checkout main && git merge --no-ff develop -m "Version stable" && git push && git checkout develop
```

Toujours `--no-ff` : la fusion crée un commit propre à `main`. GitHub Pages identifie chaque déploiement
par son commit ; si `main` pointait sur le même commit que la dernière bêta, GitHub ignorerait le
déploiement et la version stable ne serait pas mise à jour.

La bêta a sa propre base de données : ses saisies de test n'apparaissent pas dans la version stable.

## Installer sur iPhone

Ouvre l'URL dans Safari, puis **Partager → Sur l'écran d'accueil**, et lance l'appli depuis l'icône.
L'appli installée n'a pas le même stockage que Safari : fais ta saisie depuis l'icône.
Si le coach reste muet, vérifie que le bouton silencieux de l'iPhone n'est pas activé.
