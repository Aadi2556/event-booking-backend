const Hall = require('../models/Hall');
const fs   = require('fs');
const path = require('path');

// Create hall
exports.createHall = async (req, res) => {
  try {
    const { name, location, capacity, pricePerDay, description, facilities, hallType } = req.body;

    if (!name || !location || !capacity || !pricePerDay || !description || !hallType) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const hall = await Hall.create({
      name, location, capacity, pricePerDay,
      description, facilities, hallType, image,
      createdBy: req.admin.id,
    });

    res.status(201).json({ message: 'Hall created successfully', hall });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all halls
exports.getAllHalls = async (req, res) => {
  try {
    const halls = await Hall.find().sort({ createdAt: -1 });
    res.json(halls);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get single hall
exports.getHallById = async (req, res) => {
  try {
    const hall = await Hall.findById(req.params.id);
    if (!hall) return res.status(404).json({ message: 'Hall not found' });
    res.json(hall);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update hall
exports.updateHall = async (req, res) => {
  try {
    const hall = await Hall.findById(req.params.id);
    if (!hall) return res.status(404).json({ message: 'Hall not found' });

    const { name, location, capacity, pricePerDay, description, facilities, hallType, status } = req.body;

    if (req.file && hall.image) {
      const oldPath = path.join(__dirname, '..', hall.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const image = req.file ? `/uploads/${req.file.filename}` : hall.image;

    const updated = await Hall.findByIdAndUpdate(
      req.params.id,
      { name, location, capacity, pricePerDay, description, facilities, hallType, status, image },
      { new: true }
    );

    res.json({ message: 'Hall updated successfully', hall: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete hall
exports.deleteHall = async (req, res) => {
  try {
    const hall = await Hall.findById(req.params.id);
    if (!hall) return res.status(404).json({ message: 'Hall not found' });

    if (hall.image) {
      const imgPath = path.join(__dirname, '..', hall.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Hall.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hall deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};