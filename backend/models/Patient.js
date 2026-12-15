const mongoose = require('mongoose');
const Counter = require('./Counter');

const patientSchema = new mongoose.Schema(
  {
    patientId: { type: String, unique: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    age: { type: Number, required: true, min: 0, max: 130 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true, maxlength: 250 },
    bloodGroup: { type: String, enum: ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], default: '' },
    allergies: { type: String, trim: true, maxlength: 250 },
    medicalHistory: { type: String, trim: true, maxlength: 1000 },
    emergencyContact: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
    },
    status: { type: String, enum: ['Outpatient', 'Admitted', 'Discharged'], default: 'Outpatient' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

patientSchema.pre('validate', async function () {
  if (!this.patientId) {
    const n = await Counter.next('patient');
    this.patientId = `PT-${String(n).padStart(6, '0')}`;
  }
});

module.exports = mongoose.model('Patient', patientSchema);
