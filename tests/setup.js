/**
 * Global test environment defaults.
 *
 * Loaded via setupFilesAfterEnv BEFORE each test file requires the app, so the
 * app's config module (which reads process.env once at require time) picks these
 * up. dotenv does not override already-set vars, so values set here win locally.
 * In CI these are provided by the workflow and preserved via the `|| ...` guards.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || 'test-access-secret-min-32-chars-long-xx';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-min-32-chars-long-xx';
process.env.JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';

// Don't require a live Redis for tests.
process.env.CACHE_ENABLED = 'false';

// Make any outbound SMTP attempt fail fast (ECONNREFUSED) rather than hang;
// email sends in the auth flow are best-effort and swallow errors.
process.env.SMTP_HOST = '127.0.0.1';
process.env.SMTP_PORT = '1';
