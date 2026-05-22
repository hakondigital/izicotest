import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: {
        main:                resolve(__dirname, 'index.html'),
        work:                resolve(__dirname, 'our-work.html'),
        carpentry:           resolve(__dirname, 'carpentry.html'),
        roofing:             resolve(__dirname, 'roofing.html'),
        roofTiling:          resolve(__dirname, 'roof-tiling.html'),
        metalRoofing:        resolve(__dirname, 'metal-roofing.html'),
        roofReplacements:    resolve(__dirname, 'roof-replacements.html'),
        skylights:           resolve(__dirname, 'skylights.html'),
        fasciaGutter:        resolve(__dirname, 'fascia-gutter-gutter-guard.html'),
        cladding:            resolve(__dirname, 'cladding.html'),
        contact:             resolve(__dirname, 'contact.html'),
      },
    },
  },
});
