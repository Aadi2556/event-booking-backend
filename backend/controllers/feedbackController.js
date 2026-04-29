const Feedback    = require('../models/Feedback');
const Enrollment  = require('../models/Enrollment');
const HallBooking = require('../models/HallBooking');

// ── User: Submit feedback ─────────────────────────────────────────────────────
exports.createFeedback = async (req, res) => {
  try {
    const { type, enrollmentId, hallBookingId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!['Event', 'Hall'].includes(type)) {
      return res.status(400).json({ message: 'Invalid feedback type' });
    }
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment is required' });
    }

    let eventId      = null;
    let hallBookingRef = null;
    let enrollmentRef  = null;

    if (type === 'Event') {
      if (!enrollmentId) return res.status(400).json({ message: 'Enrollment ID is required for event feedback' });

      const enrollment = await Enrollment.findById(enrollmentId);
      if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });
      if (enrollment.user.toString() !== userId) return res.status(403).json({ message: 'Not authorized' });
      if (enrollment.status === 'Cancelled') return res.status(400).json({ message: 'Cannot give feedback for a cancelled enrollment' });

      eventId      = enrollment.event;
      enrollmentRef = enrollment._id;

      // Prevent duplicate
      const exists = await Feedback.findOne({ user: userId, enrollment: enrollmentRef });
      if (exists) return res.status(400).json({ message: 'You have already submitted feedback for this event' });

    } else {
      if (!hallBookingId) return res.status(400).json({ message: 'Hall Booking ID is required for hall feedback' });

      const booking = await HallBooking.findById(hallBookingId);
      if (!booking) return res.status(404).json({ message: 'Hall booking not found' });
      if (booking.user.toString() !== userId) return res.status(403).json({ message: 'Not authorized' });
      if (booking.status === 'Cancelled') return res.status(400).json({ message: 'Cannot give feedback for a cancelled booking' });

      hallBookingRef = booking._id;

      // Prevent duplicate
      const exists = await Feedback.findOne({ user: userId, hallBooking: hallBookingRef });
      if (exists) return res.status(400).json({ message: 'You have already submitted feedback for this hall booking' });
    }

    const feedback = await Feedback.create({
      user:        userId,
      type,
      event:       eventId,
      hallBooking: hallBookingRef,
      enrollment:  enrollmentRef,
      rating:      Number(rating),
      comment:     comment.trim(),
    });

    const populated = await Feedback.findById(feedback._id)
      .populate('event',       'title date location image')
      .populate('hallBooking', 'eventName eventDate hall')
      .populate('user',        'name email');

    res.status(201).json({ message: 'Feedback submitted successfully', feedback: populated });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You have already submitted feedback for this item' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── User: Get my feedbacks ────────────────────────────────────────────────────
exports.getMyFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ user: req.user.id })
      .populate('event',       'title date location image')
      .populate('hallBooking', 'eventName eventDate hall')
      .populate({ path: 'hallBooking', populate: { path: 'hall', select: 'name location image' } })
      .sort({ createdAt: -1 });

    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── User: Edit feedback ───────────────────────────────────────────────────────
exports.updateFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    if (feedback.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    const { rating, comment } = req.body;
    if (rating && (rating < 1 || rating > 5)) return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    if (comment !== undefined && !comment.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });

    if (rating)  feedback.rating  = Number(rating);
    if (comment) feedback.comment = comment.trim();
    await feedback.save();

    const populated = await Feedback.findById(feedback._id)
      .populate('event',       'title date location image')
      .populate('hallBooking', 'eventName eventDate hall')
      .populate({ path: 'hallBooking', populate: { path: 'hall', select: 'name location image' } });

    res.json({ message: 'Feedback updated successfully', feedback: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── User: Delete feedback ─────────────────────────────────────────────────────
exports.deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    if (feedback.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    await feedback.deleteOne();
    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Admin: Get all feedbacks ──────────────────────────────────────────────────
exports.getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('user',        'name email')
      .populate('event',       'title date location')
      .populate('hallBooking', 'eventName eventDate hall')
      .populate({ path: 'hallBooking', populate: { path: 'hall', select: 'name location' } })
      .sort({ createdAt: -1 });

    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Admin: Get feedbacks for a specific event ─────────────────────────────────
exports.getFeedbacksByEvent = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ event: req.params.eventId, type: 'Event' })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Admin: Get feedbacks for a specific hall ──────────────────────────────────
exports.getFeedbacksByHall = async (req, res) => {
  try {
    // Find all hall bookings for this hall, then get feedback for those bookings
    const feedbacks = await Feedback.find({ type: 'Hall' })
      .populate({ path: 'hallBooking', populate: { path: 'hall', select: 'name location' } })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    // Filter by hallId
    const filtered = feedbacks.filter(f => f.hallBooking?.hall?._id?.toString() === req.params.hallId);
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// ── Admin: Update any feedback ────────────────────────────────────────────────
exports.adminUpdateFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    const { rating, comment } = req.body;
    if (rating && (rating < 1 || rating > 5))
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    if (comment !== undefined && !comment.trim())
      return res.status(400).json({ message: 'Comment cannot be empty' });

    if (rating)  feedback.rating  = Number(rating);
    if (comment) feedback.comment = comment.trim();
    await feedback.save();

    const populated = await Feedback.findById(feedback._id)
      .populate('user',        'name email')
      .populate('event',       'title date location')
      .populate('hallBooking', 'eventName eventDate hall')
      .populate({ path: 'hallBooking', populate: { path: 'hall', select: 'name location' } });

    res.json({ message: 'Feedback updated successfully', feedback: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Admin: Delete any feedback ────────────────────────────────────────────────
exports.adminDeleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    await feedback.deleteOne();
    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};