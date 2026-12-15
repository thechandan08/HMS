const mongoose = require('mongoose');
const { mongoUri } = require('./env');

// One shared, cached connection. Works the same for the local server and for a serverless function
// that is frozen and woken up between requests.
let pending = null;
mongoose.connection.on('disconnected', () => { pending = null; });

module.exports = async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!pending) {
    pending = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
      .then(() => console.log('MongoDB connected'))
      .catch((err) => { pending = null; throw err; });
  }
  await pending;
};
