const router = require('express').Router();
const mongoose = require('mongoose');
const LabOrder = require('../models/LabOrder');
const Patient = require('../models/Patient');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, pick, paging } = require('../utils/helpers');

const FIELDS = ['patient', 'doctor', 'test', 'category', 'price'];
const STATUSES = ['Ordered', 'Sample Collected', 'Completed', 'Cancelled'];

router.use(protect);

router.get('/', wrap(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const filter = {};
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.patient && mongoose.isValidObjectId(req.query.patient)) filter.patient = req.query.patient;
  const [rows, total] = await Promise.all([
    LabOrder.find(filter).populate('patient', 'name patientId').populate('doctor', 'name')
      .sort({ createdAt: -1 }).skip(skip).limit(limit),
    LabOrder.countDocuments(filter),
  ]);
  res.json({ rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}));

router.post('/', authorize('admin', 'doctor', 'nurse', 'receptionist'), wrap(async (req, res) => {
  const body = pick(req.body, FIELDS);
  if (!mongoose.isValidObjectId(body.patient) || !(await Patient.exists({ _id: body.patient }))) {
    return res.status(400).json({ message: 'Choose a valid patient' });
  }
  if (!body.doctor) delete body.doctor;
  const order = await LabOrder.create({ ...body, orderedBy: req.user._id });
  await logAudit({ req, user: req.user, action: 'LAB_ORDERED', entity: 'LabOrder', entityId: order._id, details: `${order.orderId} ${order.test}` });
  res.status(201).json(order);
}));

// Move an order forward, or save a result (which also completes it).
router.patch('/:id', authorize('admin', 'doctor', 'nurse'), wrap(async (req, res) => {
  const order = await LabOrder.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Lab order not found' });
  if (order.status === 'Completed' || order.status === 'Cancelled') {
    return res.status(400).json({ message: `This order is already ${order.status.toLowerCase()}` });
  }
  const { status, result } = req.body;
  if (typeof result === 'string' && result.trim()) {
    order.result = result.trim().slice(0, 2000);
    order.status = 'Completed';
    order.completedAt = new Date();
  } else if (STATUSES.includes(status)) {
    order.status = status;
  } else {
    return res.status(400).json({ message: 'Send a valid status or a result' });
  }
  await order.save();
  await logAudit({ req, user: req.user, action: 'LAB_UPDATED', entity: 'LabOrder', entityId: order._id, details: `${order.orderId} -> ${order.status}` });
  res.json(order);
}));

module.exports = router;
