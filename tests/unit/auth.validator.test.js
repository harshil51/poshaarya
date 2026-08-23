const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} = require('../../src/validators/auth/auth.validator');

/**
 * Unit tests for the auth Joi schemas. Pure validation logic, no I/O.
 */
describe('auth validators', () => {
  describe('registerSchema', () => {
    const valid = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      password: 'Test1234!',
      confirmPassword: 'Test1234!',
    };

    it('accepts a well-formed registration payload', () => {
      const { error } = registerSchema.validate(valid);
      expect(error).toBeUndefined();
    });

    it('rejects a weak password (no uppercase/number/special)', () => {
      const { error } = registerSchema.validate({ ...valid, password: 'weakpass', confirmPassword: 'weakpass' });
      expect(error).toBeDefined();
      expect(error.message).toMatch(/Password must be at least 8 characters/i);
    });

    it('rejects when confirmPassword does not match password', () => {
      const { error } = registerSchema.validate({ ...valid, confirmPassword: 'Different1!' });
      expect(error).toBeDefined();
      expect(error.message).toMatch(/Passwords do not match/i);
    });

    it('requires confirmPassword', () => {
      const { confirmPassword, ...withoutConfirm } = valid;
      const { error } = registerSchema.validate(withoutConfirm);
      expect(error).toBeDefined();
    });

    it('requires a valid email', () => {
      const { error } = registerSchema.validate({ ...valid, email: 'not-an-email' });
      expect(error).toBeDefined();
    });
  });

  describe('loginSchema', () => {
    it('accepts email + password', () => {
      const { error } = loginSchema.validate({ email: 'a@b.com', password: 'anything' });
      expect(error).toBeUndefined();
    });

    it('requires a password', () => {
      const { error } = loginSchema.validate({ email: 'a@b.com' });
      expect(error).toBeDefined();
    });
  });

  describe('refreshTokenSchema', () => {
    // Regression: web clients send the refresh token via an httpOnly cookie, so
    // the request BODY is empty. The schema must therefore accept an empty body
    // (previously `refreshToken` was `.required()`, which 400'd every web refresh).
    it('accepts an empty body (cookie-based refresh)', () => {
      const { error } = refreshTokenSchema.validate({});
      expect(error).toBeUndefined();
    });

    it('still accepts a body-supplied refresh token (native/API clients)', () => {
      const { error } = refreshTokenSchema.validate({ refreshToken: 'abc123' });
      expect(error).toBeUndefined();
    });
  });
});
