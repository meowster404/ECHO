import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Tauri expects the dev server on a fixed port
const host = process.env.TAURI_DEV_HOST ?? 'localhost';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@echo/types': resolve(__dirname, '../../packages/types/src'),
      '@echo/core': resolve(__dirname, '../../packages/core/src'),
      '@echo/ui': resolve(__dirname, '../../packages/ui/src'),
    },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host === 'localhost' ? false : host,
  },
  envPrefix: ['VITE_', 'TAURI_'],
  build: {
    target: process.env.TAURI_PLATFORM === 'windows' ? 'chrome105' : 'safari13',
    minify: !process.env.TAURI_DEBUG ? 'esbuild' : false,
    sourcemap: !!process.env.TAURI_DEBUG,
  },
});
