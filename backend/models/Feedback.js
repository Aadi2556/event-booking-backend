const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // One of these must be set — event feedback OR hall feedback
  event:       { type: mongoose.Schema.Types.ObjectId, ref: 'Event',       default: null },
  hallBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'HallBooking', default: null },

  // Which enrollment / booking this feedback relates to (for validation)
  enrollment:  { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment',  default: null },

  type:        { type: String, required: true, enum: ['Event', 'Hall'] },
  rating:      { type: Number, required: true, min: 1, max: 5 },
  comment:     { type: String, required: true, trim: true },
}, { timestamps: true });

// A user can only leave ONE feedback per event enrollment / hall booking
feedbackSchema.index({ user: 1, enrollment:  1 }, { unique: true, sparse: true });
feedbackSchema.index({ user: 1, hallBooking: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Feedback', feedbackSchema);