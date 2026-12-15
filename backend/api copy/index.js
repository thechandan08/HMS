// Vercel serverless entry. Vercel has no long-running server: every request runs this function,
// so there is no app.listen() here and the database connection is cached between requests.
const mongoose = require('mongoose');

let app;
let pending;

async function connect() {
  if (mongoose.connection.readyState === 1) return;
  if (!pending) {
    const { mongoUri } = require('../config/env');
    pending = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
      .catch((err) => { pending = null; throw err; });
  }
  await pending;
}

function send(res, code, message, req) {
  // without this header the browser hides the real message behind a vague "CORS error"
  if (req && req.headers.origin) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Vary', 'Origin');
  }
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ message }));
}

module.exports = async (req, res) => {
  try {
    if (!app) app = require('../app'); // also validates MONGO_URI and JWT_SECRET
  } catch (err) {
    console.error('Startup error:', err.message);
    return send(res, 500, `Server is not configured: ${err.message}`, req);
  }
  // preflight (OPTIONS), the home page and the health check answer even when the database is down, so you can tell the two problems apart
  const path = String(req.url).split('?')[0];
  if (req.method !== 'OPTIONS' && path !== '/' && path !== '/api/health') {
    try {
      await connect();
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
      return send(res, 503, 'Cannot reach the database. Check MONGO_URI and the Atlas network access list.', req);
    }
  }
  return app(req, res);
};
