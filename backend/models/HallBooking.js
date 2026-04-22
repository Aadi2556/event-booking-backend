const mongoose = require('mongoose');

const hallBookingSchema = new mongoose.Schema({
  hall:         { type: mongoose.Schema.Types.ObjectId, ref: 'Hall',   required: true },
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
  vendors:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }], // optional, multi-select
  eventName:    { type: String,  required: true },
  eventDate:    { type: Date,    required: true },
  endDate:      { type: Date,    required: true },
  guestCount:   { type: Number,  required: true },
  contactPhone: { type: String,  required: true },
  contactEmail: { type: String,  required: true },
  specialNotes: { type: String,  default: '' },
  totalPrice:   { type: Number,  required: true },
  status: {
    type: String,
    default: 'Pending',
    enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed']
  },
  paymentStatus: {                           // ← NEW
    type: String,
    default: 'Unpaid',
    enum: ['Unpaid', 'PaymentPending', 'Verified']
  },
}, { timestamps: true });

module.exports = mongoose.model('HallBooking', hallBookingSchema);