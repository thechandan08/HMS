const router = require('express').Router();
const AuditLog = require('../models/AuditLog');
const { protect, authorize } = require('../middleware/auth');
const { wrap, paging, escapeRegex } = require('../utils/helpers');

router.use(protect, authorize('admin'));

router.get('/', wrap(async (req, res) => {
  const { page, limit, skip } = paging({ ...req.query, limit: req.query.limit || 20 });
  const filter = {};
  if (req.query.success === 'false') filter.success = false;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ action: rx }, { email: rx }, { userName: rx }, { details: rx }];
  }
  const [data, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  res.json({ data, total, page, pages: Math.ceil(total / limit) || 1 });
}));

module.exports = router;
