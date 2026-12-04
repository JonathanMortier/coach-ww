import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// docs/icon-1024.png (1024 px, tiré de l'image ChatGPT du même dossier) est déjà pleine page : pas de marge, fond crème si besoin.
const bg = { padding: 0, resizeOptions: { background: '#fcf5eb' } };
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, ...bg },
    apple: { ...minimal2023Preset.apple, ...bg },
  },
  images: ['docs/icon-1024.png'],
});
