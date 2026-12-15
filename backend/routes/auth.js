const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const cfg = require('../config/env');
const { protect } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap } = require('../utils/helpers');

// compared against when the email does not exist, so the response time doesn't reveal valid emails
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password-for-timing', 10);

// POST /api/auth/login  { email, password }  ->  { token, user }
router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  const passwordOk = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);

  if (!user || !passwordOk || !user.isActive) {
    await logAudit({ req, user, email, action: 'LOGIN_FAILED', success: false });
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = jwt.sign({ sub: String(user._id), role: user.role }, cfg.jwtSecret, {
    expiresIn: cfg.jwtExpires,
    algorithm: 'HS256',
  });
  await logAudit({ req, user, action: 'LOGIN_SUCCESS' });
  res.json({ token, user: user.toJSON() });
}));

// GET /api/auth/me  ->  the logged-in user (used to restore the session after a page reload)
router.get('/me', protect, (req, res) => res.json({ user: req.user.toJSON() }));

module.exports = router;
