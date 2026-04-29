const express     = require('express');
const router      = express.Router();
const multer      = require('multer');
const path        = require('path');
const protect     = require('../middleware/authMiddleware');
const userProtect = require('../middleware/userAuthMiddleware');
const Vendor      = require('../models/Vendor');
const {
  createVendor, getAllVendors, getVendorById, updateVendor, deleteVendor,
} = require('../controllers/vendorController');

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

// User-facing: active vendors (must be before /:id)
router.get('/user/browse', userProtect, async (req, res) => {
  try {
    const vendors = await Vendor.find({ status: 'Active' }).sort({ name: 1 });
    res.json(vendors);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});

// Admin CRUD
router.post('/',      protect, upload.single('image'), createVendor);
router.get('/',       protect, getAllVendors);
router.get('/:id',   protect, getVendorById);
router.put('/:id',   protect, upload.single('image'), updateVendor);
router.delete('/:id',protect, deleteVendor);

module.exports = router;
