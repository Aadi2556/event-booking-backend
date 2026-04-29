const Vendor = require('../models/Vendor');
const fs     = require('fs');
const path   = require('path');

exports.createVendor = async (req, res) => {
  try {
    const { name, email, phone, category, description, address } = req.body;
    if (!name || !email || !phone || !category || !description || !address)
      return res.status(400).json({ message: 'All fields are required' });

    const existing = await Vendor.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Vendor with this email already exists' });

    const image  = req.file ? `/uploads/${req.file.filename}` : '';
    const vendor = await Vendor.create({ name, email, phone, category, description, address, image });
    res.status(201).json({ message: 'Vendor created successfully', vendor });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ createdAt: -1 });
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const { name, email, phone, category, description, address, status } = req.body;
    if (req.file && vendor.image) {
      const oldPath = path.join(__dirname, '..', vendor.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    const image   = req.file ? `/uploads/${req.file.filename}` : vendor.image;
    const updated = await Vendor.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, category, description, address, status, image },
      { new: true }
    );
    res.json({ message: 'Vendor updated successfully', vendor: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    if (vendor.image) {
      const imgPath = path.join(__dirname, '..', vendor.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await Vendor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vendor deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
