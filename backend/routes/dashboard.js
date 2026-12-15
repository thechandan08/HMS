const router = require('express').Router();
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Invoice = require('../models/Invoice');
const Medicine = require('../models/Medicine');
const LabOrder = require('../models/LabOrder');
const Ward = require('../models/Ward');
const Admission = require('../models/Admission');
const { protect } = require('../middleware/auth');
const { wrap } = require('../utils/helpers');

router.use(protect);

router.get('/', wrap(async (req, res) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const weekAgo = new Date(today); weekAgo.setDate(today.getDate() - 6);
  const canSeeMoney = ['admin', 'receptionist'].includes(req.user.role);

  const [patients, admitted, doctors, todayAppts, upcoming, weekly, recentPatients, money, medicines, labPending, wardList, bedsUsed] = await Promise.all([
    Patient.countDocuments(),
    Patient.countDocuments({ status: 'Admitted' }),
    Doctor.countDocuments({ isActive: true }),
    Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow }, status: { $ne: 'Cancelled' } }),
    Appointment.find({ date: { $gte: today, $lt: tomorrow }, status: 'Scheduled' })
      .populate('patient', 'name patientId')
      .populate('doctor', 'name department')
      .sort({ timeSlot: 1 })
      .limit(6),
    Appointment.aggregate([
      { $match: { date: { $gte: weekAgo, $lt: tomorrow }, status: { $ne: 'Cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, count: { $sum: 1 } } },
    ]),
    Patient.find().sort({ createdAt: -1 }).limit(5).select('name patientId age gender status createdAt'),
    canSeeMoney
      ? Invoice.aggregate([{ $group: { _id: '$status', total: { $sum: '$total' }, count: { $sum: 1 } } }])
      : [],
    Medicine.find({ isActive: true }).select('stock reorderLevel').lean(),
    LabOrder.countDocuments({ status: { $in: ['Ordered', 'Sample Collected'] } }),
    Ward.find().select('totalBeds').lean(),
    Admission.countDocuments({ status: 'Admitted' }),
  ]);

  // fill the last 7 days, including days with zero appointments
  const counts = Object.fromEntries(weekly.map((w) => [w._id, w.count]));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAgo); d.setDate(weekAgo.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { date: key, label: d.toLocaleDateString('en-US', { weekday: 'short' }), count: counts[key] || 0 };
  });

  const bill = (s) => money.find((m) => m._id === s) || { total: 0, count: 0 };
  res.json({
    lowStock: medicines.filter((m) => m.stock <= m.reorderLevel).length,
    labPending,
    beds: { total: wardList.reduce((n, w) => n + w.totalBeds, 0), used: bedsUsed },
    patients, admitted, doctors, todayAppts, upcoming, week, recentPatients,
    billing: canSeeMoney ? { revenue: bill('Paid').total, pending: bill('Unpaid').total, pendingCount: bill('Unpaid').count } : null,
  });
}));

module.exports = router;
