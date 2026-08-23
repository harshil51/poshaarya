/** Jest configuration for Poshaarya. */
module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/config/swagger.js',
    '!src/**/index.js',
  ],
  coverageDirectory: 'coverage',
  // Integration tests talk to MySQL, so allow generous time.
  testTimeout: 30000,
  // Prisma/Redis clients can keep the event loop alive; ensure a clean exit.
  forceExit: true,
  clearMocks: true,
};
