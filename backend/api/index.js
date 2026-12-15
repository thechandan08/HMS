// Vercel serverless entry. There is no app.listen() here: Vercel runs this function for every request.
// The database connection is made inside app.js (see the /api middleware), so this file only loads the app.
let app;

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

module.exports = (req, res) => {
  try {
    if (!app) app = require('../app'); // also validates MONGO_URI and JWT_SECRET
  } catch (err) {
    console.error('Startup error:', err.message);
    return send(res, 500, `Server is not configured: ${err.message}`, req);
  }
  return app(req, res);
};
