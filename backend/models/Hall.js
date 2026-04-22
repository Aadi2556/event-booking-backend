const mongoose = require('mongoose');

const hallSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  location:    { type: String, required: true },
  capacity:    { type: Number, required: true },
  pricePerDay: { type: Number, required: true },
  description: { type: String, required: true },
  facilities:  { type: String, default: '' }, // e.g. "AC, Parking, WiFi"
  hallType:    { type: String, required: true, enum: ['Indoor', 'Outdoor', 'Rooftop', 'Banquet', 'Conference', 'Other'] },
  status:      { type: String, default: 'Available', enum: ['Available', 'Booked', 'Maintenance'] },
  image:       { type: String, default: '' },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
}, { timestamps: true });

module.exports = mongoose.model('Hall', hallSchema);