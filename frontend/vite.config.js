import { defineConfig } from 'vite';
import { cpSync, existsSync } from 'fs';
import { resolve } from 'path';

function copyPublicAndCleanImportMap() {
  return {
    name: 'compost-static-public',
    transformIndexHtml(html, ctx) {
      if (ctx.bundle) {
        return html.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/i, '');
      }
      return html;
    },
    closeBundle() {
      const srcPublic = resolve(__dirname, 'public');
      const destPublic = resolve(__dirname, 'dist/public');
      if (existsSync(srcPublic)) {
        cpSync(srcPublic, destPublic, { recursive: true });
      }
    }
  };
}

export default defineConfig({
  root: __dirname,
  base: './',
  publicDir: false,
  envDir: __dirname,
  plugins: [copyPublicAndCleanImportMap()],
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    sourcemap: false
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.BACKEND_URL || 'http://localhost:3001',
        changeOrigin: true
      },
      '/socket.io': {
        target: process.env.BACKEND_URL || 'http://localhost:3001',
        ws: true
      }
    }
  }
});
