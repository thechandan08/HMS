const { isProd } = require('../config/env');

exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl.split('?')[0]}` });

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id or value' });
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'value';
    return res.status(409).json({ message: `${field} already exists` });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });

  console.error(err);
  res.status(err.status || 500).json({ message: isProd ? 'Server error' : err.message });
};
