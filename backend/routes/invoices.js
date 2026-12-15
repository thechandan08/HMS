const router = require('express').Router();
const Invoice = require('../models/Invoice');
const { protect, authorize } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { wrap, paging } = require('../utils/helpers');

// Billing is restricted to admin and reception staff.
router.use(protect, authorize('admin', 'receptionist'));

router.get('/', wrap(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const filter = {};
  if (['Unpaid', 'Paid', 'Cancelled'].includes(req.query.status)) filter.status = req.query.status;
  const [data, total] = await Promise.all([
    Invoice.find(filter).populate('patient', 'name patientId').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Invoice.countDocuments(filter),
  ]);
  res.json({ data, total, page, pages: Math.ceil(total / limit) || 1 });
}));

router.post('/', wrap(async (req, res) => {
  const { patient, items } = req.body;
  const clean = Array.isArray(items)
    ? items.map((i) => ({ description: i.description, quantity: Number(i.quantity) || 1, amount: Number(i.amount) }))
    : [];
  const invoice = await Invoice.create({ patient, items: clean, createdBy: req.user._id });
  await logAudit({ req, user: req.user, action: 'INVOICE_CREATED', entity: 'Invoice', entityId: invoice._id, details: `${invoice.invoiceNo} total ${invoice.total}` });
  res.status(201).json(invoice);
}));

router.patch('/:id/pay', wrap(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
  if (invoice.status !== 'Unpaid') return res.status(400).json({ message: `Invoice is already ${invoice.status}` });
  if (!['Cash', 'Card', 'UPI', 'Insurance'].includes(req.body.paymentMethod)) {
    return res.status(400).json({ message: 'Choose a payment method' });
  }
  invoice.status = 'Paid';
  invoice.paymentMethod = req.body.paymentMethod;
  invoice.paidAt = new Date();
  await invoice.save();
  await logAudit({ req, user: req.user, action: 'INVOICE_PAID', entity: 'Invoice', entityId: invoice._id, details: invoice.invoiceNo });
  res.json(invoice);
}));

router.patch('/:id/cancel', authorize('admin'), wrap(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
  if (invoice.status === 'Paid') return res.status(400).json({ message: 'Paid invoices cannot be cancelled' });
  invoice.status = 'Cancelled';
  await invoice.save();
  await logAudit({ req, user: req.user, action: 'INVOICE_CANCELLED', entity: 'Invoice', entityId: invoice._id, details: invoice.invoiceNo });
  res.json(invoice);
}));

module.exports = router;
