const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const cfg = require('./config/env');
const connectDB = require('./config/db');
const sanitize = require('./middleware/sanitize');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.set('trust proxy', 1); // correct client IPs behind a reverse proxy / load balancer
app.disable('x-powered-by');

app.use(helmet()); // secure HTTP headers
// CLIENT_URL holds the allowed frontend addresses, separated by commas. A * works as a wildcard, so
// https://hms-vo43*.vercel.app covers the main address and every preview address of that project.
const escapeRe = (t) => t.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const allowed = cfg.clientUrl
  .split(',')
  .map((u) => u.trim().replace(/\/$/, ''))
  .filter(Boolean)
  .map((u) => (u.includes('*') ? new RegExp(`^${u.split('*').map(escapeRe).join('[a-z0-9-]*')}$`, 'i') : u));
const isAllowedOrigin = (origin) => !origin || allowed.some((a) => (typeof a === 'string' ? a === origin : a.test(origin)));
app.use(cors({ origin: (origin, cb) => cb(null, isAllowedOrigin(origin)), credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(sanitize);
if (!process.env.JEST_WORKER_ID && process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// general rate limit for the whole API
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false }));

// Make sure the database is connected before any API route runs. This sits inside the app itself, so it
// works however the host starts it (local server, Vercel function or Vercel's own Express runtime).
app.use('/api', (req, res, next) => {
  if (req.method === 'OPTIONS' || req.path === '/health') return next();
  connectDB().then(() => next()).catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    res.status(503).json({ message: 'Cannot reach the database. Check MONGO_URI and the Atlas network access list.' });
  });
});

app.get('/', (req, res) => res.json({ status: 'ok', message: 'ChanduMedics API is running. Try /api/health' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/public', require('./routes/public'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/pharmacy', require('./routes/pharmacy'));
app.use('/api/lab', require('./routes/lab'));
app.use('/api/wards', require('./routes/wards'));
app.use('/api/enquiries', require('./routes/enquiries'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/audit', require('./routes/audit'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
