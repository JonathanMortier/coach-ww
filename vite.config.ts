import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Sur GitHub Pages le site est servi sous /<nom-du-dépôt>/ (et /<nom-du-dépôt>/beta/ pour la bêta) :
// le workflow définit BASE. VITE_BETA=1 construit la bêta (branche develop).
const base = process.env.BASE ?? '/';
const beta = process.env.VITE_BETA === '1';
// Titre de l'écran d'accueil iPhone (index.html).
process.env.VITE_APP_TITLE = beta ? 'Coach Pig β' : 'Coach Pig';
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: base,
        name: beta ? 'Coach Pig β' : 'Coach Pig',
        short_name: beta ? 'Coach Pig β' : 'Coach Pig',
        description: 'Ton coach points du soir : il félicite… ou il engueule.',
        lang: 'fr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f2f2f7',
        theme_color: '#f2f2f7',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        // La version stable ne doit pas intercepter les pages de la bêta (servie dans /beta/).
        globIgnores: ['beta/**'],
        navigateFallbackDenylist: beta ? [] : [/\/beta\//],
      },
    }),
  ],
});
