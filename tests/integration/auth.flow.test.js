const request = require('supertest');
const app = require('../../src/app');
const database = require('../../src/config/database');

/**
 * End-to-end auth flow over HTTP (supertest). These tests double as regression
 * coverage for the "user logged out on some pages after login" bug:
 *
 *   1. Web login must set BOTH the `token` AND `refreshToken` cookies, otherwise
 *      the session dies when the 15-minute access token expires.
 *   2. `POST /auth/refresh-token` must work with ONLY the httpOnly refresh cookie
 *      and an empty body (browsers can't read/send the token in the body).
 *
 * The DB-backed tests self-skip when MySQL is unreachable so the suite stays
 * green in environments without a database (the unit tests still run). A unique
 * per-run email keeps them from colliding with real users, and afterAll deletes
 * the created user (auth_refresh_tokens / auth_otps cascade on user delete).
 */
describe('auth flow (integration)', () => {
  let dbAvailable = false;
  let agent;
  let registerRes;
  let userId;
  const email = `itest_${Date.now()}@example.com`;
  const password = 'Test1234!';

  beforeAll(async () => {
    try {
      await database.connect();
      dbAvailable = true;
    } catch (err) {
      dbAvailable = false;
      // eslint-disable-next-line no-console
      console.warn(`[integration] DB unavailable — skipping DB-backed auth tests: ${err.message}`);
      return;
    }

    agent = request.agent(app);
    registerRes = await agent.post('/api/v1/auth/register').send({
      firstName: 'Itest',
      lastName: 'User',
      email,
      password,
      confirmPassword: password,
    });
    userId = registerRes.body?.data?.user?.id;
  });

  afterAll(async () => {
    if (dbAvailable && userId) {
      const prisma = database.getClient();
      // Children cascade on user delete, but remove them explicitly first to be
      // robust against schema changes; ignore failures (best-effort cleanup).
      await prisma.authRefreshToken.deleteMany({ where: { userId } }).catch(() => {});
      await prisma.authOtp.deleteMany({ where: { userId } }).catch(() => {});
      // Prefer a hard delete (works on the fresh CI DB). The local dev DB has a
      // trigger that forbids hard-deleting users, so fall back to a soft delete
      // (DISABLED + deletedAt) — either way the test user is left inactive and
      // never pollutes the set of real, active users.
      try {
        await prisma.user.delete({ where: { id: userId } });
      } catch (_e) {
        await prisma.user
          .update({ where: { id: userId }, data: { status: 'DISABLED', deletedAt: new Date() } })
          .catch(() => {});
      }
    }
    if (dbAvailable) {
      await database.disconnect();
    }
  });

  it('registers a new user, returns 201 with an access token, and sets both auth cookies', () => {
    if (!dbAvailable) return;
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.success).toBe(true);
    expect(registerRes.body.data.user.email).toBe(email);
    expect(registerRes.body.data.accessToken).toBeTruthy();

    const setCookie = (registerRes.headers['set-cookie'] || []).join('; ');
    expect(setCookie).toMatch(/(?:^|; )token=/);
    expect(setCookie).toMatch(/refreshToken=/);
  });

  it('GET /auth/me returns the authenticated user via the session cookie', async () => {
    if (!dbAvailable) return;
    const res = await agent.get('/api/v1/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.user.id).toBe(userId);
  });

  it('GET /auth/me returns 401 without a session', async () => {
    if (!dbAvailable) return;
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('web POST /login sets BOTH token and refreshToken cookies (regression: silent logout)', async () => {
    if (!dbAvailable) return;
    const res = await request(app).post('/login').send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body.redirect).toBe('/dashboard');

    const setCookie = (res.headers['set-cookie'] || []).join('; ');
    expect(setCookie).toMatch(/(?:^|; )token=/);
    expect(setCookie).toMatch(/refreshToken=/);
  });

  it('POST /auth/refresh-token works with only the httpOnly cookie and an empty body (regression)', async () => {
    if (!dbAvailable) return;
    // Fresh agent that authenticates via the web login to obtain the refresh cookie.
    const cookieAgent = request.agent(app);
    await cookieAgent.post('/login').send({ email, password });

    const res = await cookieAgent.post('/api/v1/auth/refresh-token').send({});
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
  });

  it('POST /auth/refresh-token returns 401 when no refresh token is present anywhere', async () => {
    if (!dbAvailable) return;
    const res = await request(app).post('/api/v1/auth/refresh-token').send({});
    expect(res.status).toBe(401);
  });

  it('lands on a real page after login instead of looping (regression: post-login redirect loop)', async () => {
    if (!dbAvailable) return;
    const loginAgent = request.agent(app);
    const loginRes = await loginAgent.post('/login').send({ email, password });
    expect(loginRes.status).toBe(200);

    // Follow the post-login hop the browser makes, bounded, and assert it
    // settles on a 200 page rather than bouncing between /dashboard and
    // /dashboard/ forever.
    let url = loginRes.body.redirect || '/dashboard';
    let res;
    for (let hop = 0; hop < 5; hop++) {
      res = await loginAgent.get(url);
      if (res.status < 300 || res.status >= 400) break;
      url = res.headers.location;
      // A redirect back to /login would mean the session was not accepted.
      expect(url).not.toBe('/login');
    }

    expect(res.status).toBe(200);
    expect(res.text).toContain('<!DOCTYPE html>');
  });
});

/**
 * Routing guards around the protected page trees (no DB needed, so these always
 * run). Two properties are asserted:
 *
 *   1. An unauthenticated request for a protected page never receives page HTML
 *      — it is handed to webAuth, which redirects to /login. (Previously
 *      express.static served `/dashboard/` straight off disk, bypassing auth.)
 *   2. `/dashboard` must NOT 301 to `/dashboard/`. express.static's directory
 *      redirect used to fight the canonicalizer and produce an infinite
 *      redirect loop, which broke login: the post-login hop to /dashboard died
 *      with ERR_TOO_MANY_REDIRECTS.
 */
describe('protected page routing', () => {
  it('does not redirect /dashboard to /dashboard/ (regression: infinite redirect loop)', async () => {
    const res = await request(app).get('/dashboard');
    expect(res.status).not.toBe(301);
    expect(res.headers.location).not.toBe('/dashboard/');
  });

  it('sends an unauthenticated /dashboard through webAuth to /login', async () => {
    const res = await request(app).get('/dashboard');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  it('sends an unauthenticated /dashboard/ through webAuth to /login (no static bypass)', async () => {
    const res = await request(app).get('/dashboard/');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  it('canonicalizes /dashboard/analytics.html to its clean, auth-checked URL', async () => {
    const res = await request(app).get('/dashboard/analytics.html');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/dashboard/analytics');
  });

  it('canonicalizes /admin/index.html to /admin', async () => {
    const res = await request(app).get('/admin/index.html');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/admin');
  });

  it('still serves public static assets', async () => {
    const res = await request(app).get('/js/api.js');
    expect(res.status).toBe(200);
    expect(res.text).toContain('API_PREFIX');
  });
});
