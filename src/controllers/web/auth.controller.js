const authService = require('../../services/auth/auth.service');
const { setAuthCookies, clearAuthCookies } = require('../../utils/authCookies');

class WebAuthController {
  async login(req, res, _next) {
    try {
      const { email, password, rememberMe } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
      }

      const result = await authService.login({ email, password, rememberMe: !!rememberMe });

      // Set BOTH the access and refresh cookies. Without the refresh cookie the
      // session dies when the short-lived access token expires (~15m), which
      // silently logged users out on any page opened after that window.
      setAuthCookies(res, result.tokens, !!rememberMe);

      return res.status(200).json({ success: true, redirect: '/dashboard' });
    } catch (err) {
      return res.status(401).json({ success: false, message: err.message || 'Invalid email or password' });
    }
  }

  async signup(req, res, _next) {
    try {
      const { firstName, lastName, email, password, confirmPassword } = req.body;

      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({ success: false, message: 'Passwords do not match' });
      }

      if (password.length < 8) {
        return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
      }

      await authService.register({ firstName, lastName, email, password });

      return res.status(200).json({ success: true, message: 'Signup successful' });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message || 'Registration failed' });
    }
  }

  async logout(req, res, _next) {
    try {
      const token = req.cookies?.token;
      if (token) {
        try {
          await authService.logout(null, token, null);
        } catch (_err) {
          // Ignore token revocation failure during logout
        }
      }
    } catch (_err) {
      // Ignore cookie parsing error during logout
    }

    clearAuthCookies(res);
    return res.redirect('/login');
  }
}

module.exports = new WebAuthController();
