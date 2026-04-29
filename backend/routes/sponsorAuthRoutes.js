const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const path     = require('path');
const sponsorAuth = require('../middleware/sponsorAuthMiddleware');
const {
  register, login, getProfile, updateProfile, deleteProfile
} = require('../controllers/sponsorAuthController');

// ── Multer setup (same pattern as sponsorRoutes.js) ──────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  allowed.test(path.extname(file.originalname).toLowerCase())
    ? cb(null, true)
    : cb(new Error('Only image files allowed'));
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── Public routes ─────────────────────────────────────────────────────────────
router.post('/register', upload.single('image'), register);
router.post('/login',    login);

// ── Protected routes (sponsor must be logged in) ──────────────────────────────
router.get('/profile',    sponsorAuth, getProfile);
router.put('/profile',    sponsorAuth, upload.single('image'), updateProfile);
router.delete('/profile', sponsorAuth, deleteProfile);

module.exports = router;