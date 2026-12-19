import { defineConfig } from 'vitest/config'

// API tests against the production build and the test database (TEST_DATABASE_URL, name ends in _test).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/api/**/*.test.ts'],
    globalSetup: ['tests/api/setup.ts'],
    fileParallelism: false,
    sequence: { concurrent: false },
  },
})
