const tokenService = require('../../src/services/auth/token.service');

/**
 * Unit tests for TokenService. These exercise the pure, in-process token logic
 * (signing/verifying JWTs and parsing duration strings) and require no DB/Redis.
 */
describe('TokenService', () => {
  describe('generateAccessToken / decodeAccessToken', () => {
    it('round-trips the user id and email through a signed JWT', () => {
      const token = tokenService.generateAccessToken({
        id: 'user-abc-123',
        email: 'round.trip@example.com',
      });

      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // header.payload.signature

      const decoded = tokenService.decodeAccessToken(token);
      expect(decoded.sub).toBe('user-abc-123');
      expect(decoded.email).toBe('round.trip@example.com');
      // exp must be in the future relative to iat.
      expect(decoded.exp).toBeGreaterThan(decoded.iat);
    });

    it('rejects a tampered/invalid token', () => {
      const token = tokenService.generateAccessToken({ id: 'x', email: 'x@y.z' });
      expect(() => tokenService.decodeAccessToken(`${token}tampered`)).toThrow();
      expect(() => tokenService.decodeAccessToken('not-a-jwt')).toThrow();
    });
  });

  describe('generateRefreshToken', () => {
    it('returns a 80-char hex string (40 random bytes) and is unique per call', () => {
      const a = tokenService.generateRefreshToken();
      const b = tokenService.generateRefreshToken();
      expect(a).toMatch(/^[0-9a-f]{80}$/);
      expect(b).toMatch(/^[0-9a-f]{80}$/);
      expect(a).not.toBe(b);
    });
  });

  describe('_parseDurationToDate', () => {
    it('parses minutes', () => {
      const d = tokenService._parseDurationToDate('15m');
      expect(Math.round((d.getTime() - Date.now()) / 60000)).toBe(15);
    });

    it('parses days', () => {
      const d = tokenService._parseDurationToDate('7d');
      expect(Math.round((d.getTime() - Date.now()) / 86400000)).toBe(7);
    });

    it('parses weeks', () => {
      const d = tokenService._parseDurationToDate('1w');
      expect(Math.round((d.getTime() - Date.now()) / 86400000)).toBe(7);
    });

    it('falls back to a 7-day expiry for an unparseable duration', () => {
      const d = tokenService._parseDurationToDate('not-a-duration');
      expect(Math.round((d.getTime() - Date.now()) / 86400000)).toBe(7);
    });
  });
});
