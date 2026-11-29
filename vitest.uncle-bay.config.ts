import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/uncle-bay-*.test.ts', 'src/uncle-bay/**/*.test.ts'],
    environment: 'node',
  },
});
