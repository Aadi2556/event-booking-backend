const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

const userProtect  = require('../middleware/userAuthMiddleware');
const adminProtect = require('../middleware/authMiddleware');

const {
  getMyHallPayments,
  submitHallPayment,
  editHallPayment,
  deleteHallPayment,
  getAllHallPayments,
  approveHallPayment,
  rejectHallPayment,
} = require('../controllers/hallBookingPaymentController');

// ── Multer setup ─────────────────────────────────────────────────────────────
const slipsDir = path.join(__dirname, '..', 'uploads', 'slips');
if (!fs.existsSync(slipsDir)) fs.mkdirSync(slipsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, slipsDir),
  filename:    (_req, file, cb) => {
    const unique = `hallslip_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, unique + path.extname(file.originalname));
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|pdf/;
  if (allowed.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
  else cb(new Error('Only JPG, PNG, or PDF files are allowed'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── User routes ──────────────────────────────────────────────────────────────
router.get('/my',           userProtect,  getMyHallPayments);
router.post('/submit',      userProtect,  upload.single('slip'), submitHallPayment);
router.put('/:id/edit',     userProtect,  upload.single('slip'), editHallPayment);
router.delete('/:id',       userProtect,  deleteHallPayment);

// ── Admin routes ─────────────────────────────────────────────────────────────
router.get('/',             adminProtect, getAllHallPayments);
router.put('/:id/approve',  adminProtect, approveHallPayment);
router.put('/:id/reject',   adminProtect, rejectHallPayment);

module.exports = router;