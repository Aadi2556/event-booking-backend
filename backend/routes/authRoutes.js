const express    = require('express');
const router     = express.Router();
const { register, login } = require('../controllers/authController');
const protect    = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login',    login);
router.get('/dashboard', protect, (req, res) => {
  res.json({ message: `Welcome Admin ${req.admin.id}` });
});

module.exports = router;