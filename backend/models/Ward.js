const mongoose = require('mongoose');

const wardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 60 },
    type: { type: String, enum: ['General', 'Private', 'ICU', 'Paediatric', 'Maternity'], default: 'General' },
    totalBeds: { type: Number, required: true, min: 1, max: 200 },
    dailyCharge: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ward', wardSchema);
