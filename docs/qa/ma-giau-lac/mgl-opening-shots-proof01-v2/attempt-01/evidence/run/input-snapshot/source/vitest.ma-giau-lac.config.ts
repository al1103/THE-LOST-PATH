import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/ma-giau-lac/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
  },
});
