const mongoose = require('mongoose');

const sponsorSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true },
  phone:        { type: String, required: true },
  company:      { type: String, required: true },
  sponsorType:  { type: String, required: true, enum: ['Gold', 'Silver', 'Bronze', 'Platinum', 'Other'] },
  description:  { type: String, required: true },
  website:      { type: String, default: '' },
  status:       { type: String, default: 'Active', enum: ['Active', 'Inactive'] },
  image:        { type: String, default: '' },
  // ── New auth fields ──
  username:     { type: String, unique: true, sparse: true },
  password:     { type: String },
  role:         { type: String, default: 'sponsor' },
  isRegistered: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Sponsor', sponsorSchema);