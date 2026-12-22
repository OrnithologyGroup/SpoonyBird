import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, '04-frontend'),
  base: './',
  resolve: {
    alias: {
      '@types': resolve(__dirname, '01-types'),
      '@data': resolve(__dirname, '02-data'),
      '@backend': resolve(__dirname, '03-backend'),
      '@frontend': resolve(__dirname, '04-frontend'),
    },
  },
  server: {
    port: 5173,
    fs: {
      allow: [resolve(__dirname)],
    },
  },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, '04-frontend/index.html'),
        rigShowcase: resolve(__dirname, '04-frontend/art/rig-showcase.html'),
      },
    },
  },
});
