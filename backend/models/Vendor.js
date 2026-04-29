const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true },
  phone:       { type: String, required: true },
  category:    {
    type: String,
    required: true,
    enum: [
      'Catering',
      'Photography',
      'Decoration',
      'Sound',
      'Transport',
      'Beverages',
      'Videography',
      'Florist',
      'Entertainment',
      'Lighting',
      'Makeup',
      'Venue',
      'Invitations',
      'Catering_Bar',
      'Other'
    ]
  },
  description: { type: String, required: true },
  address:     { type: String, required: true },
  status:      { type: String, default: 'Active', enum: ['Active', 'Inactive'] },
  image:       { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);
