const router = require('express').Router();
const Medicine = require('../models/Medicine');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, pick, escapeRegex } = require('../utils/helpers');

const FIELDS = ['name', 'category', 'price', 'stock', 'reorderLevel', 'expiryDate', 'isActive'];
const STAFF = ['admin', 'nurse'];

router.use(protect);

router.get('/', wrap(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: rx }, { category: rx }];
  }
  let rows = await Medicine.find(filter).sort({ name: 1 }).limit(500);
  if (req.query.low === 'true') rows = rows.filter((m) => m.stock <= m.reorderLevel);
  res.json(rows);
}));

router.post('/', authorize(...STAFF), wrap(async (req, res) => {
  const med = await Medicine.create(pick(req.body, FIELDS));
  await logAudit({ req, user: req.user, action: 'MEDICINE_CREATED', entity: 'Medicine', entityId: med._id, details: med.name });
  res.status(201).json(med);
}));

router.put('/:id', authorize(...STAFF), wrap(async (req, res) => {
  const med = await Medicine.findById(req.params.id);
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  Object.assign(med, pick(req.body, FIELDS));
  await med.save();
  await logAudit({ req, user: req.user, action: 'MEDICINE_UPDATED', entity: 'Medicine', entityId: med._id, details: med.name });
  res.json(med);
}));

// Add or remove stock: { change: 50 } or { change: -5 }. Stock can never go below zero.
router.patch('/:id/stock', authorize(...STAFF), wrap(async (req, res) => {
  const change = Number(req.body.change);
  if (!Number.isInteger(change) || change === 0 || Math.abs(change) > 100000) {
    return res.status(400).json({ message: 'Enter a whole number, for example 50 or -5' });
  }
  const med = await Medicine.findOneAndUpdate(
    { _id: req.params.id, ...(change < 0 ? { stock: { $gte: -change } } : {}) },
    { $inc: { stock: change } },
    { returnDocument: 'after' }
  );
  if (!med) return res.status(400).json({ message: 'Not enough stock for that change, or medicine not found' });
  await logAudit({ req, user: req.user, action: 'STOCK_CHANGED', entity: 'Medicine', entityId: med._id, details: `${med.name}: ${change > 0 ? '+' : ''}${change}` });
  res.json(med);
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  const med = await Medicine.findByIdAndDelete(req.params.id);
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  await logAudit({ req, user: req.user, action: 'MEDICINE_DELETED', entity: 'Medicine', entityId: med._id, details: med.name });
  res.json({ message: 'Medicine deleted' });
}));

module.exports = router;
