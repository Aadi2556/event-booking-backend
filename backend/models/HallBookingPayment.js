const mongoose = require('mongoose');

const hallBookingPaymentSchema = new mongoose.Schema({
  hallBooking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HallBooking',
    required: true,
    unique: true, // one payment record per hall booking
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  hall: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hall',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  slipImage: {
    type: String, // filename stored in /uploads/slips/
    default: null,
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending',
  },
  adminNote: {
    type: String,
    default: '',
  },
  submittedAt: {
    type: Date,
    default: null,
  },
  reviewedAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

module.exports = mongoose.model('HallBookingPayment', hallBookingPaymentSchema);