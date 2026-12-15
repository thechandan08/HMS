// On Vercel the app runs as a serverless function (see api/[...all].js). Locally it is a normal server.
if (process.env.VERCEL) {
  module.exports = require('./api/[...all]');
  return;
}

const cfg = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

connectDB()
  .then(() => {
    app.listen(cfg.port, () => console.log(`Server running on port ${cfg.port}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Is MongoDB running? Check MONGO_URI in your .env file.');
    process.exit(1);
  });
