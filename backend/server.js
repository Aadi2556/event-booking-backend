const express   = require('express');
const dotenv    = require('dotenv');
const cors      = require('cors');
const path      = require('path');
const connectDB = require('./config/db');
const hallBookingRoutes        = require('./routes/hallBookingRoutes');
const hallBookingPaymentRoutes = require('./routes/hallBookingPaymentRoutes');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Serve all uploaded files (event images, payment slips, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',                  require('./routes/authRoutes'));
app.use('/api/events',                require('./routes/eventRoutes'));
app.use('/api/vendors',               require('./routes/vendorRoutes'));
app.use('/api/sponsors',              require('./routes/sponsorRoutes'));
app.use('/api/halls',                 require('./routes/hallRoutes'));
app.use('/api/user/auth',             require('./routes/userAuthRoutes'));
app.use('/api/enrollments',           require('./routes/enrollmentRoutes'));
app.use('/api/payments',              require('./routes/paymentRoutes'));
app.use('/api/hall-bookings',         hallBookingRoutes);
app.use('/api/hall-booking-payments', hallBookingPaymentRoutes);
app.use('/api/sponsor/auth',          require('./routes/sponsorAuthRoutes'));
app.use('/api/feedbacks',             require('./routes/feedbackRoutes')); // ✅ NEW

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));