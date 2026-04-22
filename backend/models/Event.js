const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, required: true },
  date:        { type: Date,   required: true },
  time:        { type: String, required: true },
  location:    { type: String, required: true },
  category:    { type: String, required: true, enum: ['Music', 'Sports', 'Tech', 'Food', 'Art', 'Other'] },
  ticketPrice: { type: Number, required: true },
  totalSeats:  { type: Number, required: true },
  image:       { type: String, default: '' },
  status:      { type: String, default: 'Active', enum: ['Active', 'Cancelled', 'Completed'] },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  sponsors:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sponsor' }],
  vendors:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }],
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
