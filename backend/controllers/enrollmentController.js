const Enrollment = require('../models/Enrollment');
const Event      = require('../models/Event');

// User enrolls for an event — tickets default to 1, managed later in My Tickets
exports.createEnrollment = async (req, res) => {
  try {
    const { eventId, contactEmail, contactPhone, specialRequests } = req.body;
    const tickets = 1; // User sets ticket count in My Tickets screen

    if (!eventId) {
      return res.status(400).json({ message: 'Event is required' });
    }
    if (!contactEmail) {
      return res.status(400).json({ message: 'Contact email is required' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.status !== 'Active') {
      return res.status(400).json({ message: 'Event is not available for enrollment' });
    }

    // Block if already has an active (non-cancelled) enrollment
    const existing = await Enrollment.findOne({
      event:  eventId,
      user:   req.user.id,
      status: { $ne: 'Cancelled' }
    });
    if (existing) {
      return res.status(400).json({ message: 'You are already enrolled for this event' });
    }

    // Check at least 1 seat is available
    const enrolledCount = await Enrollment.aggregate([
      { $match: { event: event._id, status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$tickets' } } }
    ]);
    const bookedSeats = enrolledCount[0]?.total || 0;
    const available   = event.totalSeats - bookedSeats;

    if (available < 1) {
      return res.status(400).json({ message: 'No seats available for this event' });
    }

    const totalAmount = event.ticketPrice * tickets;

    const enrollment = await Enrollment.create({
      event:           eventId,
      user:            req.user.id,
      tickets,
      totalAmount,
      contactEmail,
      contactPhone:    contactPhone    || '',
      specialRequests: specialRequests || '',
    });

    const populated = await Enrollment.findById(enrollment._id)
      .populate('event', 'title date time location ticketPrice image')
      .populate('user',  'name email');

    res.status(201).json({ message: 'Enrolled successfully', enrollment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all enrollments for logged-in user
exports.getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user.id })
      .populate('event', 'title date time location ticketPrice image status category')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Cancel enrollment
exports.cancelEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (enrollment.paymentStatus === 'Verified') {
      return res.status(400).json({ message: 'Cannot cancel a verified enrollment' });
    }

    enrollment.status = 'Cancelled';
    await enrollment.save();
    res.json({ message: 'Enrollment cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Admin: get all enrollments
exports.getAllEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('event', 'title date location')
      .populate('user',  'name email phone')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update ticket count — called from My Tickets screen
exports.updateEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id).populate('event');
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });
    if (enrollment.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    if (enrollment.status === 'Cancelled')
      return res.status(400).json({ message: 'Cannot update a cancelled enrollment' });
    if (enrollment.paymentStatus === 'Verified')
      return res.status(400).json({ message: 'Cannot update a verified enrollment' });

    const { tickets } = req.body;
    if (!tickets || tickets < 1)
      return res.status(400).json({ message: 'Ticket count must be at least 1' });

    // Check seat availability excluding current enrollment
    const enrolledCount = await Enrollment.aggregate([
      { $match: {
          event:  enrollment.event._id,
          status: { $ne: 'Cancelled' },
          _id:    { $ne: enrollment._id }
      }},
      { $group: { _id: null, total: { $sum: '$tickets' } } }
    ]);
    const bookedSeats = enrolledCount[0]?.total || 0;
    const available   = enrollment.event.totalSeats - bookedSeats;

    if (tickets > available)
      return res.status(400).json({ message: `Only ${available} seats available` });

    enrollment.tickets     = tickets;
    enrollment.totalAmount = enrollment.event.ticketPrice * tickets;
    await enrollment.save();

    res.json({ message: 'Ticket count updated successfully', enrollment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update enrollment contact details — called from My Tickets screen
exports.updateEnrollmentDetails = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });
    if (enrollment.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    if (enrollment.status === 'Cancelled')
      return res.status(400).json({ message: 'Cannot update a cancelled enrollment' });
    if (enrollment.paymentStatus === 'Verified')
      return res.status(400).json({ message: 'Cannot update a verified enrollment' });

    const { contactEmail, contactPhone, specialRequests } = req.body;
    if (!contactEmail) return res.status(400).json({ message: 'Contact email is required' });

    enrollment.contactEmail    = contactEmail;
    enrollment.contactPhone    = contactPhone    || enrollment.contactPhone;
    enrollment.specialRequests = specialRequests !== undefined ? specialRequests : enrollment.specialRequests;
    await enrollment.save();

    res.json({ message: 'Details updated successfully', enrollment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};