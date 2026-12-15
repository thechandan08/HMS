const router = require('express').Router();
const Doctor = require('../models/Doctor');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, pick, escapeRegex } = require('../utils/helpers');

const FIELDS = ['name', 'email', 'phone', 'department', 'specialization', 'qualification', 'experience', 'consultationFee', 'availableDays', 'isActive'];

router.use(protect);

router.get('/', wrap(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: rx }, { department: rx }, { specialization: rx }];
  }
  if (req.query.active === 'true') filter.isActive = true;
  res.json(await Doctor.find(filter).sort({ name: 1 }));
}));

router.post('/', authorize('admin'), wrap(async (req, res) => {
  const doctor = await Doctor.create(pick(req.body, FIELDS));
  await logAudit({ req, user: req.user, action: 'DOCTOR_CREATED', entity: 'Doctor', entityId: doctor._id, details: doctor.name });
  res.status(201).json(doctor);
}));

router.put('/:id', authorize('admin'), wrap(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  Object.assign(doctor, pick(req.body, FIELDS));
  await doctor.save();
  await logAudit({ req, user: req.user, action: 'DOCTOR_UPDATED', entity: 'Doctor', entityId: doctor._id, details: doctor.name });
  res.json(doctor);
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  await logAudit({ req, user: req.user, action: 'DOCTOR_DELETED', entity: 'Doctor', entityId: doctor._id, details: doctor.name });
  res.json({ message: 'Doctor deleted' });
}));

module.exports = router;
