const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const cfg = require('./config/env');
const User = require('./models/User');

(async () => {
  await mongoose.connect(cfg.mongoUri);
  console.log('Database:', mongoose.connection.name);
  const email = 'admin@hospital.com';
  const hash = await bcrypt.hash('Admin@12345!', 12);
  const user = await User.findOneAndUpdate(
    { email },
    { name: 'System Admin', password: hash, role: 'admin', isActive: true },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  console.log('Admin ready:', user.email);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
