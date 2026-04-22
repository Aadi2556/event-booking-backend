const express        = require('express');
const router         = express.Router();
const multer         = require('multer');
const path           = require('path');
const protect        = require('../middleware/authMiddleware');
const userProtect    = require('../middleware/userAuthMiddleware');
const sponsorProtect = require('../middleware/sponsorAuthMiddleware');
const {
  createEvent, getAllEvents, getEventById, updateEvent, deleteEvent,
  assignVendors, removeVendor,
} = require('../controllers/eventController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const fileFilter = (req, file, cb) => {
  if (/jpeg|jpg|png|webp/.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
  else cb(new Error('Only image files allowed'));
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// User browse (must be before /:id)
router.get('/user/browse', userProtect, getAllEvents);

// Admin CRUD
router.post('/',      protect, upload.single('image'), createEvent);
router.get('/',       protect, getAllEvents);
router.get('/:id',    protect, getEventById);
router.put('/:id',    protect, upload.single('image'), updateEvent);
router.delete('/:id', protect, deleteEvent);

// Admin: vendor assignment on an event
router.put('/:id/vendors',                    protect, assignVendors);
router.delete('/:id/vendors/:vendorId',       protect, removeVendor);

// Sponsor routes
router.get('/sponsor/browse', sponsorProtect, async (req, res) => {
  try {
    const Event = require('../models/Event');
    const events = await Event.find({ status: 'Active' }).sort({ createdAt: -1 });
    res.json(events);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});
router.post('/:id/sponsor', sponsorProtect, async (req, res) => {
  try {
    const Event = require('../models/Event');
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.sponsors?.includes(req.sponsor.id))
      return res.status(400).json({ message: 'Already sponsoring this event' });
    await Event.findByIdAndUpdate(req.params.id, { $push: { sponsors: req.sponsor.id } });
    res.json({ message: 'Event sponsored successfully' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});
router.get('/sponsor/my', sponsorProtect, async (req, res) => {
  try {
    const Event = require('../models/Event');
    const events = await Event.find({ sponsors: req.sponsor.id }).sort({ createdAt: -1 });
    res.json(events);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});

module.exports = router;
