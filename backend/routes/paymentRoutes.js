const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

const userProtect  = require('../middleware/userAuthMiddleware');
const adminProtect = require('../middleware/authMiddleware');

const {
  getMyPayments,
  submitPayment,
  editPayment,
  deletePayment,
  getAllPayments,
  approvePayment,
  rejectPayment,
} = require('../controllers/paymentController');

// ── Multer setup ─────────────────────────────────────────────────────────────
const slipsDir = path.join(__dirname, '..', 'uploads', 'slips');
if (!fs.existsSync(slipsDir)) fs.mkdirSync(slipsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, slipsDir),
  filename:    (_req, file, cb) => {
    const unique = `slip_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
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
router.get('/my',           userProtect,  getMyPayments);
router.post('/submit',      userProtect,  upload.single('slip'), submitPayment);
router.put('/:id/edit',     userProtect,  upload.single('slip'), editPayment);
router.delete('/:id',       userProtect,  deletePayment);

// ── Admin routes ─────────────────────────────────────────────────────────────
router.get('/',             adminProtect, getAllPayments);
router.put('/:id/approve',  adminProtect, approvePayment);
router.put('/:id/reject',   adminProtect, rejectPayment);

module.exports = router;