const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward', required: true },
    bedNo: { type: Number, required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    reason: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: ['Admitted', 'Discharged'], default: 'Admitted' },
    admittedAt: { type: Date, default: Date.now },
    dischargedAt: { type: Date },
    admittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

admissionSchema.index({ ward: 1, bedNo: 1, status: 1 });

module.exports = mongoose.model('Admission', admissionSchema);
