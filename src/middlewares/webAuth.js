const tokenService = require('../services/auth/token.service');
const authService = require('../services/auth/auth.service');
const database = require('../config/database');
const redis = require('../config/redis');
const { setAuthCookies, clearAuthCookies } = require('../utils/authCookies');

/**
 * Resolve the access-token payload for the current request, transparently
 * re-minting an expired access token from the refresh-token cookie.
 *
 * Returns the decoded access-token payload, or `null` when there is no usable
 * session. When a refresh succeeds, fresh auth cookies are written to `res` so
 * the very next request already carries a valid access token.
 */
async function resolveDecoded(req, res) {
  const token = req.cookies?.token;
  if (!token) return null;

  const isBlacklisted = await redis.get(`blacklist:${token}`);
  if (isBlacklisted) return null;

  try {
    return tokenService.decodeAccessToken(token);
  } catch (err) {
    // Only an *expired* access token is recoverable via refresh. A malformed or
    // tampered token is treated as no session at all.
    if (err.name !== 'TokenExpiredError') return null;

    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) return null;

    try {
      const tokens = await authService.refreshAccessToken(refreshToken);
      setAuthCookies(res, tokens);
      return tokenService.decodeAccessToken(tokens.accessToken);
    } catch (_e) {
      return null;
    }
  }
}

function computeProfileComplete(user) {
  return Boolean(
    user.firstName &&
    user.firstName.trim() &&
    user.profile &&
    user.profile.dateOfBirth &&
    user.profile.gender &&
    user.fitnessProfile &&
    user.fitnessProfile.currentHeightCm &&
    user.fitnessProfile.currentWeightKg &&
    user.fitnessProfile.activityLevel
  );
}

async function webAuth(req, res, next) {
  let decoded;
  try {
    decoded = await resolveDecoded(req, res);
  } catch (_err) {
    decoded = null;
  }

  if (!decoded) {
    clearAuthCookies(res);
    return res.redirect('/login');
  }

  try {
    const prisma = database.getClient();
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: {
        profile: true,
        fitnessProfile: true,
        healthProfile: true,
      },
    });

    if (!user || user.status !== 'ACTIVE' || user.deletedAt) {
      clearAuthCookies(res);
      return res.redirect('/login');
    }

    const isProfileComplete = computeProfileComplete(user);

    req.user = {
      id: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName || ''}`.trim() || user.email,
      isProfileComplete,
    };

    const currentPath = (req.originalUrl || req.path || '').split('?')[0];
    const isProfilePage = currentPath === '/dashboard/profile' || currentPath === '/dashboard/profile/';

    if (!isProfileComplete && !isProfilePage) {
      return res.redirect('/dashboard/profile');
    }

    next();
  } catch (err) {
    clearAuthCookies(res);
    return res.redirect('/login');
  }
}

async function redirectIfAuthenticated(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return next();
  }

  let decoded;
  try {
    decoded = await resolveDecoded(req, res);
  } catch (_err) {
    decoded = null;
  }

  if (!decoded) {
    clearAuthCookies(res);
    return next();
  }

  try {
    const prisma = database.getClient();
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: {
        profile: true,
        fitnessProfile: true,
      },
    });

    if (user && user.status === 'ACTIVE' && !user.deletedAt) {
      if (!computeProfileComplete(user)) {
        return res.redirect('/dashboard/profile');
      }
      return res.redirect('/dashboard');
    }

    clearAuthCookies(res);
    next();
  } catch (err) {
    clearAuthCookies(res);
    next();
  }
}

module.exports = webAuth;
module.exports.redirectIfAuthenticated = redirectIfAuthenticated;
