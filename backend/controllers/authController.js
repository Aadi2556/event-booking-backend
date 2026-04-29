const Admin    = require('../models/Admin');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await Admin.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Admin already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const admin  = await Admin.create({ name, email, password: hashed });

    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt for:', email);

    const admin = await Admin.findOne({ email });
    console.log('Admin found:', admin ? 'yes' : 'no');
    
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const match = await bcrypt.compare(password, admin.password);
    console.log('Password match:', match);
    
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ 
      token, 
      admin: { id: admin._id, name: admin.name, email: admin.email } 
    });
  } catch (err) {
    console.log('Login server error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
