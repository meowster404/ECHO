import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@echo/types': resolve(__dirname, '../../packages/types/src'),
      '@echo/core': resolve(__dirname, '../../packages/core/src'),
      '@echo/ui': resolve(__dirname, '../../packages/ui/src'),
    },
  },
});
