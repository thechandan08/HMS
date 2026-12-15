const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 20 },
    department: { type: String, required: true, trim: true },
    specialization: { type: String, trim: true },
    qualification: { type: String, trim: true },
    experience: { type: Number, min: 0, max: 70, default: 0 },
    consultationFee: { type: Number, min: 0, default: 0 },
    availableDays: [{ type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
