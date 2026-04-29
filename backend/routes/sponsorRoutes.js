const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const path     = require('path');
const protect  = require('../middleware/authMiddleware');
const {
  createSponsor, getAllSponsors,
  getSponsorById, updateSponsor, deleteSponsor
} = require('../controllers/sponsorController');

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

router.post('/',      protect, upload.single('image'), createSponsor);
router.get('/',       protect, getAllSponsors);
router.get('/:id',    protect, getSponsorById);
router.put('/:id',    protect, upload.single('image'), updateSponsor);
router.delete('/:id', protect, deleteSponsor);

module.exports = router;