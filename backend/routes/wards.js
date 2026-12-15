const router = require('express').Router();
const mongoose = require('mongoose');
const Ward = require('../models/Ward');
const Admission = require('../models/Admission');
const Patient = require('../models/Patient');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, pick } = require('../utils/helpers');

router.use(protect);

// Wards with live bed counts
router.get('/', wrap(async (req, res) => {
  const [wards, occ] = await Promise.all([
    Ward.find().sort({ name: 1 }).lean(),
    Admission.aggregate([{ $match: { status: 'Admitted' } }, { $group: { _id: '$ward', n: { $sum: 1 } } }]),
  ]);
  const used = Object.fromEntries(occ.map((o) => [String(o._id), o.n]));
  res.json(wards.map((w) => ({ ...w, occupied: used[String(w._id)] || 0 })));
}));

router.post('/', authorize('admin'), wrap(async (req, res) => {
  const ward = await Ward.create(pick(req.body, ['name', 'type', 'totalBeds', 'dailyCharge']));
  await logAudit({ req, user: req.user, action: 'WARD_CREATED', entity: 'Ward', entityId: ward._id, details: ward.name });
  res.status(201).json(ward);
}));

router.get('/admissions', wrap(async (req, res) => {
  const filter = req.query.status === 'Discharged' ? { status: 'Discharged' } : { status: 'Admitted' };
  res.json(
    await Admission.find(filter)
      .populate('patient', 'name patientId age gender')
      .populate('ward', 'name type dailyCharge')
      .populate('doctor', 'name')
      .sort({ admittedAt: -1 })
      .limit(200)
  );
}));

router.post('/admit', authorize('admin', 'doctor', 'nurse', 'receptionist'), wrap(async (req, res) => {
  const { patient, ward, doctor, reason } = req.body;
  if (!mongoose.isValidObjectId(patient) || !mongoose.isValidObjectId(ward)) {
    return res.status(400).json({ message: 'Choose a patient and a ward' });
  }
  const [pat, wd] = await Promise.all([Patient.findById(patient), Ward.findById(ward)]);
  if (!pat || !wd) return res.status(400).json({ message: 'Patient or ward not found' });
  if (await Admission.exists({ patient, status: 'Admitted' })) {
    return res.status(400).json({ message: `${pat.name} is already admitted` });
  }
  const taken = (await Admission.find({ ward, status: 'Admitted' }).select('bedNo')).map((a) => a.bedNo);
  let bedNo = 1;
  while (taken.includes(bedNo) && bedNo <= wd.totalBeds) bedNo += 1;
  if (bedNo > wd.totalBeds) return res.status(400).json({ message: `${wd.name} is full` });

  const adm = await Admission.create({
    patient, ward, bedNo, reason: typeof reason === 'string' ? reason.slice(0, 300) : undefined,
    ...(mongoose.isValidObjectId(doctor) ? { doctor } : {}), admittedBy: req.user._id,
  });
  pat.status = 'Admitted';
  await pat.save();
  await logAudit({ req, user: req.user, action: 'PATIENT_ADMITTED', entity: 'Admission', entityId: adm._id, details: `${pat.name} -> ${wd.name} bed ${bedNo}` });
  res.status(201).json(adm);
}));

router.post('/admissions/:id/discharge', authorize('admin', 'doctor', 'nurse'), wrap(async (req, res) => {
  const adm = await Admission.findById(req.params.id);
  if (!adm || adm.status !== 'Admitted') return res.status(404).json({ message: 'Active admission not found' });
  adm.status = 'Discharged';
  adm.dischargedAt = new Date();
  await adm.save();
  await Patient.findByIdAndUpdate(adm.patient, { status: 'Discharged' });
  await logAudit({ req, user: req.user, action: 'PATIENT_DISCHARGED', entity: 'Admission', entityId: adm._id });
  res.json(adm);
}));

module.exports = router;
