const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  event:           { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User',  required: true },
  tickets:         { type: Number, required: true, min: 1 },
  totalAmount:     { type: Number, required: true },
  status:          { type: String, default: 'Pending',  enum: ['Pending', 'Confirmed', 'Cancelled'] },

  // Unpaid → PaymentPending (slip submitted) → Verified (admin approved)
  paymentStatus:   { type: String, default: 'Unpaid', enum: ['Unpaid', 'PaymentPending', 'Verified'] },

  contactEmail:    { type: String, default: '' },
  contactPhone:    { type: String, default: '' },
  specialRequests: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);