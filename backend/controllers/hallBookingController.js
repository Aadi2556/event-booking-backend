const HallBooking = require('../models/HallBooking');
const Hall        = require('../models/Hall');

// POST /api/hall-bookings  — user creates a booking
exports.createBooking = async (req, res) => {
  try {
    const {
      hallId, vendorIds, eventName, eventDate, endDate,
      guestCount, contactPhone, contactEmail, specialNotes
    } = req.body;

    if (!hallId || !eventName || !eventDate || !endDate || !guestCount || !contactPhone || !contactEmail) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const hall = await Hall.findById(hallId);
    if (!hall) return res.status(404).json({ message: 'Hall not found' });
    if (hall.status !== 'Available') {
      return res.status(400).json({ message: 'This hall is not available for booking' });
    }

    // Calculate total price (number of days × pricePerDay)
    const start   = new Date(eventDate);
    const end     = new Date(endDate);
    const days    = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    const totalPrice = days * hall.pricePerDay;

    const booking = await HallBooking.create({
      hall:      hallId,
      user:      req.user.id,
      vendors:   Array.isArray(vendorIds) ? vendorIds : [],
      eventName, eventDate, endDate,
      guestCount, contactPhone, contactEmail,
      specialNotes: specialNotes || '',
      totalPrice,
    });

    // Mark hall as Booked
    await Hall.findByIdAndUpdate(hallId, { status: 'Booked' });

    const populated = await booking.populate(['hall', 'vendors']);
    res.status(201).json({ message: 'Hall booked successfully', booking: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/hall-bookings/my  — user's own bookings
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await HallBooking.find({ user: req.user.id })
      .populate('hall', 'name location image pricePerDay')
      .populate('vendors', 'name category phone image')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// Add this to hallBookingController.js

// GET /api/hall-bookings/all  — admin gets all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await HallBooking.find()
      .populate('hall', 'name location image pricePerDay')
      .populate('user', 'name email')
      .populate('vendors', 'name category phone email address status image')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// DELETE /api/hall-bookings/:id/cancel  — user cancels
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await HallBooking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'Cancelled') {
      return res.status(400).json({ message: 'Already cancelled' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    // Free up the hall again
    await Hall.findByIdAndUpdate(booking.hall, { status: 'Available' });

    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};