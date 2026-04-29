const Sponsor = require('../models/Sponsor');
const fs      = require('fs');
const path    = require('path');
const bcrypt = require('bcryptjs'); 

// Create sponsor (admin-created, isRegistered stays false)
exports.createSponsor = async (req, res) => {
  try {
    const { name, email, phone, company, sponsorType, 
            description, website, username, password } = req.body;

    if (!name || !email || !phone || !company || !sponsorType || !description) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await Sponsor.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Sponsor with this email already exists' });

    const image = req.file ? `/uploads/${req.file.filename}` : '';

    // Hash password if provided
    let hashedPassword;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const sponsor = await Sponsor.create({
      name, email, phone, company, sponsorType,
      description, website, image,
      username: username || undefined,
      password: hashedPassword || undefined,
    });

    res.status(201).json({ message: 'Sponsor created successfully', sponsor });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// Get all sponsors — only self-registered sponsors (isRegistered: true)
exports.getAllSponsors = async (req, res) => {
  try {
    const sponsors = await Sponsor.find({ isRegistered: true }).sort({ createdAt: -1 });
    res.json(sponsors);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get single sponsor
exports.getSponsorById = async (req, res) => {
  try {
    const sponsor = await Sponsor.findById(req.params.id);
    if (!sponsor) return res.status(404).json({ message: 'Sponsor not found' });
    res.json(sponsor);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update sponsor
exports.updateSponsor = async (req, res) => {
  try {
    const sponsor = await Sponsor.findById(req.params.id);
    if (!sponsor) return res.status(404).json({ message: 'Sponsor not found' });

    const { name, email, phone, company, sponsorType,
            description, website, status, username, password } = req.body;

    if (req.file && sponsor.image) {
      const oldPath = path.join(__dirname, '..', sponsor.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const image = req.file ? `/uploads/${req.file.filename}` : sponsor.image;

    // Only hash and update password if a new one was provided
    const updateData = {
      name, email, phone, company, sponsorType,
      description, website, status, image,
      username: username || sponsor.username,
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updated = await Sponsor.findByIdAndUpdate(
      req.params.id, updateData, { new: true }
    );

    res.json({ message: 'Sponsor updated successfully', sponsor: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete sponsor
exports.deleteSponsor = async (req, res) => {
  try {
    const sponsor = await Sponsor.findById(req.params.id);
    if (!sponsor) return res.status(404).json({ message: 'Sponsor not found' });

    if (sponsor.image) {
      const imgPath = path.join(__dirname, '..', sponsor.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Sponsor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Sponsor deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};