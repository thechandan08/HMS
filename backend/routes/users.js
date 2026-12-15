const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { validatePassword } = require('../utils/password');
const { logAudit } = require('../utils/audit');
const { wrap, pick } = require('../utils/helpers');

// Staff account management: admin only. There is no public sign-up.
router.use(protect, authorize('admin'));

router.get('/', wrap(async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
}));

router.post('/', wrap(async (req, res) => {
  const { name, email, role, password } = req.body;
  if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });
  const problem = validatePassword(password, email);
  if (problem) return res.status(400).json({ message: problem });

  const user = await User.create({ name, email, role, password: await bcrypt.hash(password, 12) });
  await logAudit({ req, user: req.user, action: 'USER_CREATED', entity: 'User', entityId: user._id, details: `${user.email} (${user.role})` });
  res.status(201).json(user);
}));

router.put('/:id', wrap(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const isSelf = String(user._id) === String(req.user._id);
  const changes = pick(req.body, ['name', 'role', 'isActive']);

  if (isSelf && (changes.isActive === false || (changes.role && changes.role !== 'admin'))) {
    return res.status(400).json({ message: 'You cannot disable or demote your own account' });
  }
  Object.assign(user, changes);
  await user.save();
  await logAudit({ req, user: req.user, action: 'USER_UPDATED', entity: 'User', entityId: user._id, details: JSON.stringify(changes) });
  res.json(user);
}));

router.post('/:id/reset-password', wrap(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const problem = validatePassword(req.body.password, user.email);
  if (problem) return res.status(400).json({ message: problem });

  user.password = await bcrypt.hash(req.body.password, 12);
  await user.save();
  await logAudit({ req, user: req.user, action: 'USER_PASSWORD_RESET', entity: 'User', entityId: user._id });
  res.json(user);
}));

module.exports = router;
