import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Source : docs/icon-coachpig-1024.png (tirée de docs/icon-1024.png : haltère retiré, texte centré,
// dessin réduit pour rester visible dans les coins arrondis). Fond crème.
const bg = { resizeOptions: { background: '#fbf5e9' } };
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    apple: { ...minimal2023Preset.apple, ...bg, padding: 0 },
    // Android peut découper l'icône en cercle : un peu plus de marge.
    maskable: { ...minimal2023Preset.maskable, ...bg, padding: 0.12 },
  },
  images: ['docs/icon-coachpig-1024.png'],
});
