const mongoose = require('mongoose');
const Counter = require('./Counter');

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, unique: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    items: {
      type: [
        {
          description: { type: String, required: true, trim: true },
          quantity: { type: Number, required: true, min: 1, default: 1 },
          amount: { type: Number, required: true, min: 0 },
        },
      ],
      validate: [(v) => v.length > 0, 'At least one item is required'],
    },
    total: { type: Number, default: 0 },
    status: { type: String, enum: ['Unpaid', 'Paid', 'Cancelled'], default: 'Unpaid' },
    paymentMethod: { type: String, enum: ['', 'Cash', 'Card', 'UPI', 'Insurance'], default: '' },
    paidAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

invoiceSchema.pre('validate', async function () {
  if (!this.invoiceNo) {
    const n = await Counter.next('invoice');
    this.invoiceNo = `INV-${String(n).padStart(6, '0')}`;
  }
  // total is always computed on the server, never trusted from the client
  this.total = this.items.reduce((sum, i) => sum + i.quantity * i.amount, 0);
});

module.exports = mongoose.model('Invoice', invoiceSchema);
