require('dotenv').config({ quiet: true });

// JWT_SECRET is the name used now. JWT_ACCESS_SECRET (older .env files) still works.
const jwtSecret = process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET;

const missing = [];
if (!process.env.MONGO_URI) missing.push('MONGO_URI');
if (!jwtSecret) missing.push('JWT_SECRET');
// A normal server stops when it is misconfigured. A serverless function must not exit the process:
// it throws instead, and api/index.js turns the message into a readable error.
const fail = (msg) => {
  if (process.env.VERCEL) throw new Error(msg);
  console.error(msg);
  process.exit(1);
};
if (missing.length) {
  fail(`Missing required environment variables: ${missing.join(', ')}. Copy .env.example to .env (or add them in the Vercel project settings).`);
}

const isProd = process.env.NODE_ENV === 'production';
if (isProd && jwtSecret.length < 32) {
  fail('JWT_SECRET must be at least 32 characters in production.');
}

module.exports = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret,
  jwtExpires: process.env.JWT_EXPIRES_IN || '1d',
};
