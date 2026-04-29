const express = require('express');
const router  = express.Router();
const protect = require('../middleware/userAuthMiddleware');

const controller = require('../controllers/enrollmentController');

// Debug: print all exported keys so we can see what's actually exported
console.log('enrollmentController exports:', Object.keys(controller));

const {
  createEnrollment,
  getMyEnrollments,
  cancelEnrollment,
  getAllEnrollments,
  updateEnrollment,
  updateEnrollmentDetails,
} = controller;

console.log('updateEnrollmentDetails:', typeof updateEnrollmentDetails);

// User routes
router.post('/',             protect, createEnrollment);
router.get('/my',            protect, getMyEnrollments);
router.put('/:id/cancel',    protect, cancelEnrollment);
router.put('/:id/tickets',   protect, updateEnrollment);
router.put('/:id/details',   protect, updateEnrollmentDetails);

// Admin route
router.get('/', getAllEnrollments);

module.exports = router;