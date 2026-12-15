const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret } = require('../config/env');

// Reads the JWT from the "Authorization: Bearer <token>" header, verifies it,
// and loads the user. The user is re-read from the database on every request,
// so a disabled account or a changed role takes effect immediately.
exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Login required' });
    }
    let payload;
    try {
      payload = jwt.verify(header.slice(7), jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Account not found or disabled' });
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to do this' });
  }
  next();
};
