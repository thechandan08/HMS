const router = require('express').Router();
const Patient = require('../models/Patient');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, pick, paging, escapeRegex } = require('../utils/helpers');

const FIELDS = ['name', 'age', 'gender', 'phone', 'email', 'address', 'bloodGroup', 'allergies', 'medicalHistory', 'emergencyContact', 'status'];

router.use(protect);

// Everyone logged in can view patients (needed for appointments); each view of a record is audited.
router.get('/', wrap(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: rx }, { phone: rx }, { patientId: rx }];
  }
  if (['Outpatient', 'Admitted', 'Discharged'].includes(req.query.status)) filter.status = req.query.status;

  const [data, total] = await Promise.all([
    Patient.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Patient.countDocuments(filter),
  ]);
  res.json({ data, total, page, pages: Math.ceil(total / limit) || 1 });
}));

router.get('/:id', wrap(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  await logAudit({ req, user: req.user, action: 'PATIENT_VIEWED', entity: 'Patient', entityId: patient._id, details: patient.patientId });
  res.json(patient);
}));

router.post('/', authorize('admin', 'receptionist', 'nurse'), wrap(async (req, res) => {
  const patient = await Patient.create({ ...pick(req.body, FIELDS), createdBy: req.user._id });
  await logAudit({ req, user: req.user, action: 'PATIENT_CREATED', entity: 'Patient', entityId: patient._id, details: patient.patientId });
  res.status(201).json(patient);
}));

router.put('/:id', authorize('admin', 'receptionist', 'nurse', 'doctor'), wrap(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  // doctors may only update clinical information
  const allowed = req.user.role === 'doctor' ? ['allergies', 'medicalHistory', 'status'] : FIELDS;
  Object.assign(patient, pick(req.body, allowed));
  await patient.save();
  await logAudit({ req, user: req.user, action: 'PATIENT_UPDATED', entity: 'Patient', entityId: patient._id, details: patient.patientId });
  res.json(patient);
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  await logAudit({ req, user: req.user, action: 'PATIENT_DELETED', entity: 'Patient', entityId: patient._id, details: patient.patientId });
  res.json({ message: 'Patient deleted' });
}));

module.exports = router;
