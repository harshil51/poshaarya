const tokenService = require('../services/auth/token.service');
const database = require('../config/database');
const redis = require('../config/redis');

async function webAuth(req, res, next) {
  const token = req.cookies?.token;

  if (!token) {
    return res.redirect('/login');
  }

  try {
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      res.clearCookie('token', { path: '/' });
      return res.redirect('/login');
    }

    const decoded = tokenService.decodeAccessToken(token);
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
      res.clearCookie('token', { path: '/' });
      return res.redirect('/login');
    }

    const isProfileComplete = Boolean(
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
    res.clearCookie('token', { path: '/' });
    return res.redirect('/login');
  }
}

async function redirectIfAuthenticated(req, res, next) {
  const token = req.cookies?.token;

  if (!token) {
    return next();
  }

  try {
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      res.clearCookie('token', { path: '/' });
      return next();
    }

    const decoded = tokenService.decodeAccessToken(token);
    const prisma = database.getClient();
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: {
        profile: true,
        fitnessProfile: true,
      },
    });

    if (user && user.status === 'ACTIVE' && !user.deletedAt) {
      const isProfileComplete = Boolean(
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

      if (!isProfileComplete) {
        return res.redirect('/dashboard/profile');
      }
      return res.redirect('/dashboard');
    }

    res.clearCookie('token', { path: '/' });
    next();
  } catch (err) {
    res.clearCookie('token', { path: '/' });
    next();
  }
}

module.exports = webAuth;
module.exports.redirectIfAuthenticated = redirectIfAuthenticated;

