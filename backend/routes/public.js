const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const Doctor = require('../models/Doctor');
const Enquiry = require('../models/Enquiry');
const { wrap } = require('../utils/helpers');

// Public data for the website. No login needed, so only harmless fields are returned
// (no phone, email or fees) and requests are rate limited.
router.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false }));

router.get('/doctors', wrap(async (req, res) => {
  const doctors = await Doctor.find({ isActive: true })
    .sort({ name: 1 })
    .limit(50)
    .select('name department specialization qualification experience availableDays -_id');
  res.set('Cache-Control', 'public, max-age=300');
  res.json(doctors);
}));

// "Request a free demo" form on the website. Tighter limit than the rest, plus a hidden
// honeypot field that real visitors never fill in.
const enquiryLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 8, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later or call us.' } });

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

router.post('/enquiry', enquiryLimit, wrap(async (req, res) => {
  if (req.body.website) return res.status(201).json({ message: 'Thank you' }); // bot filled the trap field
  const name = str(req.body.name, 80);
  const phone = str(req.body.phone, 20);
  const email = str(req.body.email, 120);
  if (name.length < 2) return res.status(400).json({ message: 'Please enter your name' });
  if (!/^[0-9+\-\s()]{8,20}$/.test(phone)) return res.status(400).json({ message: 'Please enter a valid phone number' });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email' });
  const type = ['Hospital', 'Clinic', 'Clinic chain', 'Other'].includes(req.body.type) ? req.body.type : 'Other';
  await Enquiry.create({ name, phone, email: email || undefined, type, organisation: str(req.body.organisation, 120), message: str(req.body.message, 600) });
  res.status(201).json({ message: 'Thank you. We will call you soon.' });
}));

module.exports = router;
