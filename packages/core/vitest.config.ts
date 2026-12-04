import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    // Use dot reporter — avoids interactive TTY mode that hangs in CI/non-TTY shells
    reporter: ['dot'],
    // Hard timeout per test so a hanging test doesn't block the suite
    testTimeout: 10000,
    coverage: {
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/index.ts'],
    },
  },
  resolve: {
    alias: {
      '@echo/types': resolve(__dirname, '../types/src/index.ts'),
    },
  },
});
