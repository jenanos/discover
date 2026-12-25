import { defineConfig } from 'vite';
import { discover } from './build/plugin.ts';

export default defineConfig({
  // Relative adresser: samme bygg virker på roten av et domene og under /discover/.
  base: './',
  plugins: [discover('content')],
  build: {
    // Se «Støttede nettlesere» i README. JavaScript skrives om til ES2015, CSS til det Chrome 60 forstår.
    target: 'es2015',
    cssTarget: 'chrome60',
    modulePreload: false,
    assetsInlineLimit: 0,
  },
});
