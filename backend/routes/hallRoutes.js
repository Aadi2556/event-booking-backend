const express     = require('express');
const router      = express.Router();
const multer      = require('multer');
const path        = require('path');
const protect     = require('../middleware/authMiddleware');
const userProtect = require('../middleware/userAuthMiddleware');
const Hall        = require('../models/Hall');
const {
  createHall, getAllHalls,
  getHallById, updateHall, deleteHall
} = require('../controllers/hallController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  if (allowed.test(path.extname(file.originalname).toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Only image files allowed'));
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── User-facing route (must come before /:id) ─────────────────────────────────
router.get('/user/browse', userProtect, async (req, res) => {
  try {
    const halls = await Hall.find({ status: 'Available' }).sort({ createdAt: -1 });
    res.json(halls);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── Admin routes ──────────────────────────────────────────────────────────────
router.post('/',      protect, upload.single('image'), createHall);
router.get('/',       protect, getAllHalls);
router.get('/:id',    protect, getHallById);
router.put('/:id',    protect, upload.single('image'), updateHall);
router.delete('/:id', protect, deleteHall);

module.exports = router;