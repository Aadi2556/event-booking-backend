const express   = require('express');
const router    = express.Router();
const protect        = require('../middleware/userAuthMiddleware'); // user token
const adminProtect   = require('../middleware/authMiddleware');     // admin token ← add this
const {
  createBooking, getMyBookings, cancelBooking, getAllBookings  // ← add getAllBookings
} = require('../controllers/hallBookingController');

router.post('/',          protect,      createBooking);
router.get('/my',         protect,      getMyBookings);
router.put('/:id/cancel', protect,      cancelBooking);
router.get('/all',        adminProtect, getAllBookings);  // ← add this line

module.exports = router;