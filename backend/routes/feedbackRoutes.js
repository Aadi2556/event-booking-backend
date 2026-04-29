const express  = require('express');
const router   = express.Router();
const userAuth = require('../middleware/userAuthMiddleware');
const adminAuth = require('../middleware/authMiddleware'); // ← uncomment this line

const {
  createFeedback,
  getMyFeedbacks,
  updateFeedback,
  deleteFeedback,
  getAllFeedbacks,
  getFeedbacksByEvent,
  getFeedbacksByHall,
  adminUpdateFeedback,   // ← add
  adminDeleteFeedback,   // ← add
} = require('../controllers/feedbackController');

// ── User routes ───────────────────────────────────────────────────────────────
router.post('/',      userAuth, createFeedback);
router.get('/my',     userAuth, getMyFeedbacks);
router.put('/:id',    userAuth, updateFeedback);
router.delete('/:id', userAuth, deleteFeedback);

// ── Admin routes ──────────────────────────────────────────────────────────────
router.get('/',                       getAllFeedbacks);
router.get('/event/:eventId',         getFeedbacksByEvent);
router.get('/hall/:hallId',           getFeedbacksByHall);
router.put('/admin/:id',    adminAuth, adminUpdateFeedback);   // ← changed
router.delete('/admin/:id', adminAuth, adminDeleteFeedback);   // ← changed

module.exports = router;