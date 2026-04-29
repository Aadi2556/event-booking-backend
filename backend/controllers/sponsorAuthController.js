const Sponsor = require('../models/Sponsor');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const fs      = require('fs');
const path    = require('path');

// POST /api/sponsor/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, company, sponsorType, description, website, username, password } = req.body;

    if (!name || !email || !phone || !company || !sponsorType || !description || !username || !password) {
      if (req.file) fs.unlinkSync(req.file.path); // clean up uploaded file if validation fails
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingEmail = await Sponsor.findOne({ email });
    if (existingEmail) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingUsername = await Sponsor.findOne({ username });
    if (existingUsername) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Username already taken' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const image  = req.file ? `/uploads/${req.file.filename}` : '';

    const sponsor = await Sponsor.create({
      name, email, phone, company, sponsorType,
      description, website: website || '',
      username, password: hashed,
      image,
      isRegistered: true,
    });

    res.status(201).json({ message: 'Sponsor registered successfully', sponsor });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/sponsor/auth/login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const sponsor = await Sponsor.findOne({ username });
    if (!sponsor)          return res.status(404).json({ message: 'Sponsor not found' });
    if (!sponsor.password) return res.status(400).json({ message: 'Account not activated' });

    const match = await bcrypt.compare(password, sponsor.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: sponsor._id, role: 'sponsor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      sponsor: {
        id:          sponsor._id,
        name:        sponsor.name,
        email:       sponsor.email,
        phone:       sponsor.phone,
        company:     sponsor.company,
        sponsorType: sponsor.sponsorType,
        description: sponsor.description,
        website:     sponsor.website,
        username:    sponsor.username,
        image:       sponsor.image,
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/sponsor/auth/profile  (requires sponsorAuthMiddleware)
exports.getProfile = async (req, res) => {
  try {
    const sponsor = await Sponsor.findById(req.sponsor.id).select('-password');
    if (!sponsor) return res.status(404).json({ message: 'Sponsor not found' });
    res.json(sponsor);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/sponsor/auth/profile  (requires sponsorAuthMiddleware)
exports.updateProfile = async (req, res) => {
  try {
    const sponsor = await Sponsor.findById(req.sponsor.id);
    if (!sponsor) return res.status(404).json({ message: 'Sponsor not found' });

    const { name, email, phone, company, sponsorType, description, website, username, password } = req.body;

    // If a new image was uploaded, delete the old one
    if (req.file && sponsor.image) {
      const oldPath = path.join(__dirname, '..', sponsor.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const image = req.file ? `/uploads/${req.file.filename}` : sponsor.image;

    // Check email/username uniqueness (exclude current sponsor)
    if (email && email !== sponsor.email) {
      const taken = await Sponsor.findOne({ email });
      if (taken) return res.status(400).json({ message: 'Email already in use' });
    }
    if (username && username !== sponsor.username) {
      const taken = await Sponsor.findOne({ username });
      if (taken) return res.status(400).json({ message: 'Username already taken' });
    }

    const updateData = {
      name:        name        || sponsor.name,
      email:       email       || sponsor.email,
      phone:       phone       || sponsor.phone,
      company:     company     || sponsor.company,
      sponsorType: sponsorType || sponsor.sponsorType,
      description: description || sponsor.description,
      website:     website     !== undefined ? website : sponsor.website,
      username:    username    || sponsor.username,
      image,
    };

    // Only update password if a new one is provided
    if (password && password.length >= 6) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updated = await Sponsor.findByIdAndUpdate(req.sponsor.id, updateData, { new: true }).select('-password');
    res.json({ message: 'Profile updated successfully', sponsor: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/sponsor/auth/profile  (requires sponsorAuthMiddleware)
exports.deleteProfile = async (req, res) => {
  try {
    const sponsor = await Sponsor.findById(req.sponsor.id);
    if (!sponsor) return res.status(404).json({ message: 'Sponsor not found' });

    // Delete profile image file if it exists
    if (sponsor.image) {
      const imgPath = path.join(__dirname, '..', sponsor.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Sponsor.findByIdAndDelete(req.sponsor.id);
    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};