const Event  = require('../models/Event');
const Vendor = require('../models/Vendor');
const fs     = require('fs');
const path   = require('path');

// ── helpers ────────────────────────────────────────────────────────────────────
const populateVendors = (query) => query.populate('vendors', 'name email phone category description address image status');

// Create event
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, category, ticketPrice, totalSeats } = req.body;
    if (!title || !description || !date || !time || !location || !category || !ticketPrice || !totalSeats)
      return res.status(400).json({ message: 'All fields are required' });

    const image = req.file ? `/uploads/${req.file.filename}` : '';
    const event = await Event.create({
      title, description, date, time, location, category, ticketPrice, totalSeats,
      image, createdBy: req.admin.id,
    });
    res.status(201).json({ message: 'Event created successfully', event });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await populateVendors(Event.find().sort({ createdAt: -1 }));
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get single event
exports.getEventById = async (req, res) => {
  try {
    const event = await populateVendors(Event.findById(req.params.id));
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const { title, description, date, time, location, category, ticketPrice, totalSeats, status } = req.body;

    if (req.file && event.image) {
      const oldPath = path.join(__dirname, '..', event.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    const image   = req.file ? `/uploads/${req.file.filename}` : event.image;
    const updated = await populateVendors(Event.findByIdAndUpdate(
      req.params.id,
      { title, description, date, time, location, category, ticketPrice, totalSeats, status, image },
      { new: true }
    ));
    res.json({ message: 'Event updated successfully', event: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.image) {
      const imgPath = path.join(__dirname, '..', event.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Admin: assign vendors to event ────────────────────────────────────────────
exports.assignVendors = async (req, res) => {
  try {
    const { vendorIds } = req.body;          // array of vendor ObjectId strings
    if (!Array.isArray(vendorIds))
      return res.status(400).json({ message: 'vendorIds must be an array' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Validate all vendor IDs exist and are Active
    const vendors = await Vendor.find({ _id: { $in: vendorIds }, status: 'Active' });
    if (vendors.length !== vendorIds.length)
      return res.status(400).json({ message: 'One or more vendors not found or inactive' });

    const updated = await populateVendors(Event.findByIdAndUpdate(
      req.params.id,
      { vendors: vendorIds },
      { new: true }
    ));
    res.json({ message: 'Vendors assigned successfully', event: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Admin: remove a single vendor from event ──────────────────────────────────
exports.removeVendor = async (req, res) => {
  try {
    const updated = await populateVendors(Event.findByIdAndUpdate(
      req.params.id,
      { $pull: { vendors: req.params.vendorId } },
      { new: true }
    ));
    if (!updated) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Vendor removed', event: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
