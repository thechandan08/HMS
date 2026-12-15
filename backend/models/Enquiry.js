const mongoose = require('mongoose');

// Demo / contact requests sent from the public website.
const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 120 },
    organisation: { type: String, trim: true, maxlength: 120 },
    type: { type: String, enum: ['Hospital', 'Clinic', 'Clinic chain', 'Other'], default: 'Hospital' },
    message: { type: String, trim: true, maxlength: 600 },
    status: { type: String, enum: ['New', 'Contacted', 'Closed'], default: 'New' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
