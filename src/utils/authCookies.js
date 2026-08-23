const config = require('../config/environment');

/**
 * Centralized auth-cookie handling.
 *
 * The access token (JWT) is short-lived (JWT_ACCESS_EXPIRY, e.g. 15m) while the
 * cookies live much longer. Session continuity is provided by the refresh token:
 * when the access token expires it is silently re-minted from the refresh token
 * (server-side in webAuth for page loads, and via /auth/refresh-token for XHR).
 *
 * Both cookies MUST use identical options (name, path, sameSite) so they are sent
 * on every same-site navigation and can be cleared reliably. `sameSite: 'lax'` is
 * required so the cookies survive top-level navigations (clicking a link, redirect
 * after login); 'strict' would drop them on some navigations and log users out.
 */

const ACCESS_COOKIE = 'token';
const REFRESH_COOKIE = 'refreshToken';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function baseOptions() {
  return {
    httpOnly: true,
    secure: config.app.isProduction,
    sameSite: 'lax',
    path: '/',
  };
}

function cookieMaxAge(rememberMe) {
  return rememberMe ? THIRTY_DAYS_MS : SEVEN_DAYS_MS;
}

/**
 * Set (or refresh) the access + refresh cookies on a response.
 * @param {import('express').Response} res
 * @param {{ accessToken: string, refreshToken?: string }} tokens
 * @param {boolean} [rememberMe=false]
 */
function setAuthCookies(res, tokens, rememberMe = false) {
  const maxAge = cookieMaxAge(rememberMe);
  res.cookie(ACCESS_COOKIE, tokens.accessToken, { ...baseOptions(), maxAge });
  if (tokens.refreshToken) {
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, { ...baseOptions(), maxAge });
  }
}

/** Clear both auth cookies. Options (minus maxAge) must match how they were set. */
function clearAuthCookies(res) {
  const opts = baseOptions();
  res.clearCookie(ACCESS_COOKIE, opts);
  res.clearCookie(REFRESH_COOKIE, opts);
}

module.exports = {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  baseOptions,
  cookieMaxAge,
  setAuthCookies,
  clearAuthCookies,
};
