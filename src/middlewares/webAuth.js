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
      include: { profile: true },
    });

    if (!user || user.status !== 'ACTIVE' || user.deletedAt) {
      res.clearCookie('token', { path: '/' });
      return res.redirect('/login');
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName || ''}`.trim() || user.email,
    };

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
    });

    if (user && user.status === 'ACTIVE' && !user.deletedAt) {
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

