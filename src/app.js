const express = require('express');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const morganMiddleware = require('./logger/morgan');
const { securityHeaders, corsOptions, hppProtection } = require('./middlewares/security');
const { apiLimiter } = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');
const config = require('./config/environment');
const routes = require('./routes');
const webRoutes = require('./web');

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Security
app.use(securityHeaders);
app.use(cors(corsOptions));
app.use(hppProtection);

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging
app.use(morganMiddleware);

// ─── Protected page trees ──────────────────────────────────────────────
// `/dashboard` and `/admin` hold only HTML pages, and every one of them has a
// webAuth-guarded route in the web router. express.static must never serve or
// redirect inside these trees: it would hand out the page HTML with no auth
// check, and its directory redirect (301 `/dashboard` → `/dashboard/`) would
// ping-pong against the canonicalizer below into an infinite redirect loop.
const PROTECTED_TREE = /^\/(dashboard|admin)(\/|$)/i;

// Canonicalize ".html" page URLs onto their clean, auth-checked equivalents.
// Trailing slashes are deliberately NOT redirected: Express already matches
// `/dashboard/` to the `/dashboard` route, and serving it directly means any
// browser that cached the old 301 resolves to a real page instead of looping.
app.use((req, res, next) => {
  if (PROTECTED_TREE.test(req.path) && /\.html$/i.test(req.path)) {
    const clean = req.path.replace(/\/?(index)?\.html$/i, '').replace(/\/+$/, '');
    return res.redirect(clean || '/dashboard');
  }
  next();
});

// Static files (public assets), skipped for the protected trees above.
const staticFiles = express.static('frontend');
app.use((req, res, next) => (
  PROTECTED_TREE.test(req.path) ? next() : staticFiles(req, res, next)
));

// Web routes
app.use(webRoutes);

// API routes
app.use(config.app.apiPrefix, apiLimiter, routes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Poshaarya API is running',
    environment: config.app.env,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  if (req.accepts('html')) {
    const path = require('path');
    return res.status(404).sendFile(path.join(__dirname, '../frontend/static/404.html'), (err) => {
      if (err) res.status(404).send('<h1>404 - Page Not Found</h1><a href="/">Go Home</a>');
    });
  }
  res.status(404).json({
    success: false,
    message: 'Route not found',
    error: { code: 'NOT_FOUND' },
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;
