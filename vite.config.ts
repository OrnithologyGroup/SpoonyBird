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
      // Windows + 非 ASCII 项目路径在 Vite 6 中可能被错误转码并误判为越界。
      // 本配置仅用于本机课程项目预览；生产构建不经过开发服务器文件门禁。
      strict: false,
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
