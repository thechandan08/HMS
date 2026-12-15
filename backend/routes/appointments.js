const router = require('express').Router();
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, pick, paging } = require('../utils/helpers');

const FIELDS = ['patient', 'doctor', 'date', 'timeSlot', 'reason', 'notes'];
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const endOfDay = (d) => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };

router.use(protect);

router.get('/', wrap(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const filter = {};
  if (['Scheduled', 'Completed', 'Cancelled'].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.date) {
    const d = new Date(req.query.date);
    if (!isNaN(d)) filter.date = { $gte: startOfDay(d), $lte: endOfDay(d) };
  }
  if (req.query.doctor) filter.doctor = req.query.doctor;

  const [data, total] = await Promise.all([
    Appointment.find(filter)
      .populate('patient', 'name patientId phone')
      .populate('doctor', 'name department')
      .sort({ date: -1, timeSlot: 1 })
      .skip(skip)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);
  res.json({ data, total, page, pages: Math.ceil(total / limit) || 1 });
}));

router.post('/', authorize('admin', 'receptionist'), wrap(async (req, res) => {
  const body = pick(req.body, FIELDS);
  const date = new Date(body.date);
  if (isNaN(date)) return res.status(400).json({ message: 'A valid date is required' });

  // prevent double booking of the same doctor / day / time slot
  const clash = await Appointment.findOne({
    doctor: body.doctor,
    date: { $gte: startOfDay(date), $lte: endOfDay(date) },
    timeSlot: body.timeSlot,
    status: { $ne: 'Cancelled' },
  });
  if (clash) return res.status(409).json({ message: 'This doctor already has an appointment at that time' });

  const appt = await Appointment.create({ ...body, date: startOfDay(date), createdBy: req.user._id });
  await logAudit({ req, user: req.user, action: 'APPOINTMENT_CREATED', entity: 'Appointment', entityId: appt._id });
  res.status(201).json(appt);
}));

router.patch('/:id/status', authorize('admin', 'receptionist', 'doctor'), wrap(async (req, res) => {
  const { status, notes } = req.body;
  if (!['Scheduled', 'Completed', 'Cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  appt.status = status;
  if (typeof notes === 'string' && req.user.role !== 'receptionist') appt.notes = notes;
  await appt.save();
  await logAudit({ req, user: req.user, action: 'APPOINTMENT_STATUS', entity: 'Appointment', entityId: appt._id, details: status });
  res.json(appt);
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  const appt = await Appointment.findByIdAndDelete(req.params.id);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  await logAudit({ req, user: req.user, action: 'APPOINTMENT_DELETED', entity: 'Appointment', entityId: appt._id });
  res.json({ message: 'Appointment deleted' });
}));

module.exports = router;
