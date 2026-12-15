const mongoose = require('mongoose');
const Counter = require('./Counter');

const labOrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    test: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: ['Blood', 'Urine', 'Imaging', 'Cardiac', 'Other'], default: 'Blood' },
    price: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ['Ordered', 'Sample Collected', 'Completed', 'Cancelled'], default: 'Ordered' },
    result: { type: String, trim: true, maxlength: 2000 },
    completedAt: { type: Date },
    orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

labOrderSchema.pre('validate', async function () {
  if (!this.orderId) {
    const n = await Counter.next('lab');
    this.orderId = `LAB-${String(n).padStart(6, '0')}`;
  }
});

module.exports = mongoose.model('LabOrder', labOrderSchema);
