const Payment    = require('../models/Payment');
const Enrollment = require('../models/Enrollment');

// ─── USER: Get all payments for logged-in user ───────────────────────────────
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id })
      .populate({
        path: 'enrollment',
        populate: { path: 'event', select: 'title date time location ticketPrice image' },
      })
      .populate('event', 'title date time location ticketPrice image')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── USER: Submit / re-submit a payment slip ─────────────────────────────────
exports.submitPayment = async (req, res) => {
  try {
    const { enrollmentId } = req.body;

    if (!enrollmentId) {
      return res.status(400).json({ message: 'Enrollment ID is required' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Payment slip image is required' });
    }

    // Verify enrollment belongs to user
    const enrollment = await Enrollment.findById(enrollmentId).populate('event');
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    if (enrollment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (enrollment.status === 'Cancelled') {
      return res.status(400).json({ message: 'Cannot pay for a cancelled enrollment' });
    }
    if (enrollment.paymentStatus === 'Verified') {
      return res.status(400).json({ message: 'Payment already verified' });
    }

    const slipFilename = req.file.filename;

    // Upsert: create or update payment record
    let payment = await Payment.findOne({ enrollment: enrollmentId });

    if (payment) {
      // Re-submission (e.g. after rejection)
      payment.slipImage   = slipFilename;
      payment.status      = 'Pending';
      payment.adminNote   = '';
      payment.submittedAt = new Date();
      payment.reviewedAt  = null;
      await payment.save();
    } else {
      payment = await Payment.create({
        enrollment:  enrollmentId,
        user:        req.user.id,
        event:       enrollment.event._id,
        amount:      enrollment.totalAmount,
        slipImage:   slipFilename,
        status:      'Pending',
        submittedAt: new Date(),
      });
    }

    // Update enrollment paymentStatus → PaymentPending
    enrollment.paymentStatus = 'PaymentPending';
    await enrollment.save();

    const populated = await Payment.findById(payment._id)
      .populate({
        path: 'enrollment',
        populate: { path: 'event', select: 'title date time location ticketPrice image' },
      })
      .populate('event', 'title date time location ticketPrice image');

    res.status(201).json({ message: 'Payment slip submitted successfully', payment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── ADMIN: Get all payments ──────────────────────────────────────────────────
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('user',  'name email phone')
      .populate('event', 'title date location ticketPrice')
      .populate({
        path: 'enrollment',
        select: 'tickets totalAmount contactEmail contactPhone',
      })
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── ADMIN: Approve a payment ─────────────────────────────────────────────────
exports.approvePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status     = 'Approved';
    payment.adminNote  = req.body.adminNote || '';
    payment.reviewedAt = new Date();
    await payment.save();

    // Update enrollment paymentStatus → Verified  +  status → Confirmed
    await Enrollment.findByIdAndUpdate(payment.enrollment, {
      paymentStatus: 'Verified',
      status:        'Confirmed',
    });

    res.json({ message: 'Payment approved successfully', payment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── ADMIN: Reject a payment ──────────────────────────────────────────────────
exports.rejectPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status     = 'Rejected';
    payment.adminNote  = req.body.adminNote || 'Payment rejected by admin';
    payment.reviewedAt = new Date();
    await payment.save();

    // Reset enrollment paymentStatus → Unpaid so user can re-submit
    await Enrollment.findByIdAndUpdate(payment.enrollment, {
      paymentStatus: 'Unpaid',
    });

    res.json({ message: 'Payment rejected', payment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
// ─── USER: Edit (re-upload) a pending payment slip ────────────────────────────
exports.editPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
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

    const populated = await Payment.findById(payment._id)
      .populate({
        path: 'enrollment',
        populate: { path: 'event', select: 'title date time location ticketPrice image' },
      })
      .populate('event', 'title date time location ticketPrice image');

    res.json({ message: 'Payment slip updated successfully', payment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── USER: Delete (withdraw) a pending payment slip ───────────────────────────
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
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

    await Payment.findByIdAndDelete(req.params.id);

    // Reset enrollment paymentStatus → Unpaid so user can re-submit fresh
    const Enrollment = require('../models/Enrollment');
    await Enrollment.findByIdAndUpdate(payment.enrollment, {
      paymentStatus: 'Unpaid',
    });

    res.json({ message: 'Payment slip withdrawn successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};