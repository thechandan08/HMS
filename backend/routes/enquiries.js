const router = require('express').Router();
const Enquiry = require('../models/Enquiry');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap } = require('../utils/helpers');

router.use(protect, authorize('admin', 'receptionist'));

router.get('/', wrap(async (req, res) => {
  const filter = ['New', 'Contacted', 'Closed'].includes(req.query.status) ? { status: req.query.status } : {};
  res.json(await Enquiry.find(filter).sort({ createdAt: -1 }).limit(200));
}));

router.patch('/:id', wrap(async (req, res) => {
  if (!['New', 'Contacted', 'Closed'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
  const e = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { returnDocument: 'after' });
  if (!e) return res.status(404).json({ message: 'Enquiry not found' });
  await logAudit({ req, user: req.user, action: 'ENQUIRY_UPDATED', entity: 'Enquiry', entityId: e._id, details: `${e.name} -> ${e.status}` });
  res.json(e);
}));

module.exports = router;
