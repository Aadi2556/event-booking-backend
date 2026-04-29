const HallBookingPayment = require('../models/HallBookingPayment');
const HallBooking        = require('../models/HallBooking');

// ─── USER: Get all hall booking payments for logged-in user ──────────────────
exports.getMyHallPayments = async (req, res) => {
  try {
    const payments = await HallBookingPayment.find({ user: req.user.id })
      .populate({
        path: 'hallBooking',
        populate: { path: 'hall', select: 'name location image pricePerDay' },
      })
      .populate('hall', 'name location image pricePerDay')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── USER: Submit / re-submit a payment slip ──────────────────────────────────
exports.submitHallPayment = async (req, res) => {
  try {
    const { hallBookingId } = req.body;

    if (!hallBookingId) {
      return res.status(400).json({ message: 'Hall Booking ID is required' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Payment slip image is required' });
    }

    // Verify booking belongs to user
    const booking = await HallBooking.findById(hallBookingId).populate('hall');
    if (!booking) {
      return res.status(404).json({ message: 'Hall booking not found' });
    }
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (booking.status === 'Cancelled') {
      return res.status(400).json({ message: 'Cannot pay for a cancelled booking' });
    }

    const slipFilename = req.file.filename;

    // Upsert: create or update payment record
    let payment = await HallBookingPayment.findOne({ hallBooking: hallBookingId });

    if (payment) {
      // Re-submission after rejection
      payment.slipImage   = slipFilename;
      payment.status      = 'Pending';
      payment.adminNote   = '';
      payment.submittedAt = new Date();
      payment.reviewedAt  = null;
      await payment.save();
    } else {
      payment = await HallBookingPayment.create({
        hallBooking: hallBookingId,
        user:        req.user.id,
        hall:        booking.hall._id,
        amount:      booking.totalPrice,
        slipImage:   slipFilename,
        status:      'Pending',
        submittedAt: new Date(),
      });
    }

    // Update booking paymentStatus → PaymentPending
    booking.paymentStatus = 'PaymentPending';
    await booking.save();

    const populated = await HallBookingPayment.findById(payment._id)
      .populate({
        path: 'hallBooking',
        populate: { path: 'hall', select: 'name location image pricePerDay' },
      })
      .populate('hall', 'name location image pricePerDay');

    res.status(201).json({ message: 'Payment slip submitted successfully', payment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── ADMIN: Get all hall booking payments ────────────────────────────────────
exports.getAllHallPayments = async (req, res) => {
  try {
    const payments = await HallBookingPayment.find()
      .populate('user',  'name email phone')
      .populate('hall',  'name location')
      .populate({
        path: 'hallBooking',
        select: 'eventName eventDate endDate guestCount totalPrice contactEmail contactPhone vendors',
        populate: { path: 'vendors', select: 'name category' },
      })
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── ADMIN: Approve a hall booking payment ───────────────────────────────────
exports.approveHallPayment = async (req, res) => {
  try {
    const payment = await HallBookingPayment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status     = 'Approved';
    payment.adminNote  = req.body.adminNote || '';
    payment.reviewedAt = new Date();
    await payment.save();

    // Update booking → Confirmed
    await HallBooking.findByIdAndUpdate(payment.hallBooking, {
      status:        'Confirmed',
      paymentStatus: 'Verified',
    });

    res.json({ message: 'Payment approved successfully', payment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── ADMIN: Reject a hall booking payment ────────────────────────────────────
exports.rejectHallPayment = async (req, res) => {
  try {
    const payment = await HallBookingPayment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status     = 'Rejected';
    payment.adminNote  = req.body.adminNote || 'Payment rejected by admin';
    payment.reviewedAt = new Date();
    await payment.save();

    // Reset booking paymentStatus so user can re-submit
    await HallBooking.findByIdAndUpdate(payment.hallBooking, {
      paymentStatus: 'Unpaid',
    });

    res.json({ message: 'Payment rejected', payment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// ─── USER: Edit (re-upload) a pending hall payment slip ───────────────────────
exports.editHallPayment = async (req, res) => {
  try {
    const payment = await HallBookingPayment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    if (payment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (payment.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending payments can be edited' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'New payment slip is required' });
    }

    // Delete old slip file from disk
    const fs   = require('fs');
    const path = require('path');
    if (payment.slipImage) {
      const oldPath = path.join(__dirname, '..', 'uploads', 'slips', payment.slipImage);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    payment.slipImage   = req.file.filename;
    payment.submittedAt = new Date();
    payment.adminNote   = '';
    await payment.save();

    const populated = await HallBookingPayment.findById(payment._id)
      .populate({
        path: 'hallBooking',
        populate: { path: 'hall', select: 'name location image pricePerDay' },
      })
      .populate('hall', 'name location image pricePerDay');

    res.json({ message: 'Payment slip updated successfully', payment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── USER: Delete (withdraw) a pending hall payment slip ──────────────────────
exports.deleteHallPayment = async (req, res) => {
  try {
    const payment = await HallBookingPayment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    if (payment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (payment.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending payments can be withdrawn' });
    }

    // Delete slip file from disk
    const fs   = require('fs');
    const path = require('path');
    if (payment.slipImage) {
      const oldPath = path.join(__dirname, '..', 'uploads', 'slips', payment.slipImage);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    await HallBookingPayment.findByIdAndDelete(req.params.id);

    // Reset booking paymentStatus → Unpaid so user can re-submit fresh
    await HallBooking.findByIdAndUpdate(payment.hallBooking, {
      paymentStatus: 'Unpaid',
    });

    res.json({ message: 'Payment slip withdrawn successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};