import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./tests/setup/vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    env: { SKIP_ENV_VALIDATION: '1' },
    coverage: {
      provider: 'v8',
      include: ['src/features/**', 'src/lib/**', 'src/hooks/**'],
      exclude: ['**/*.test.{ts,tsx}', '**/index.ts', 'src/lib/logger.ts', 'src/lib/env.ts'],
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
  },
});
