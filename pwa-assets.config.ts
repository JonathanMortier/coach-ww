import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// L'icône est déjà pleine page (fond rouge) : pas de marge, fond rouge pour l'iPhone et Android.
const bg = { padding: 0, resizeOptions: { background: '#FF3B30' } };
export default defineConfig({
  preset: { ...minimal2023Preset, transparent: { ...minimal2023Preset.transparent, padding: 0 }, maskable: { ...minimal2023Preset.maskable, ...bg }, apple: { ...minimal2023Preset.apple, ...bg } },
  images: ['public/icon.svg'],
});
