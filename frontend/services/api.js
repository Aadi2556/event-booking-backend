import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const API = axios.create({
  baseURL: 'http://192.168.8.100:5000/api',
  timeout: 10000,
});

const USER_API = axios.create({
  baseURL: 'http://192.168.8.100:5000/api',
  timeout: 15000,
});

const SPONSOR_API = axios.create({
  baseURL: 'http://192.168.8.100:5000/api',
  timeout: 15000,
});

// ── Request Interceptors ─────────────────────────────────────────────
API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

USER_API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('userToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

SPONSOR_API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('sponsorToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Sponsor: Auth ─────────────────────────────────────────────────────
export const sponsorRegister = (formData) =>
  API.post('/sponsor/auth/register', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const sponsorLogin = (data) => API.post('/sponsor/auth/login', data);

// ── Sponsor: Profile ──────────────────────────────────────────────────
export const getSponsorProfile = () => SPONSOR_API.get('/sponsor/auth/profile');

export const updateSponsorProfile = (formData) =>
  SPONSOR_API.put('/sponsor/auth/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteSponsorProfile = () => SPONSOR_API.delete('/sponsor/auth/profile');

// ── Sponsor: Events ───────────────────────────────────────────────────
export const getSponsorEvents = () => SPONSOR_API.get('/events/sponsor/browse');
export const sponsorSupportEvent = (eventId) => SPONSOR_API.post(`/events/${eventId}/sponsor`);
export const getSponsoredEvents = () => SPONSOR_API.get('/events/sponsor/my');

// ── User: Events ──────────────────────────────────────────────────────
export const getUserEvents = () => USER_API.get('/events/user/browse');

// ── User: Enrollments ─────────────────────────────────────────────────
export const enrollEvent = (data) => USER_API.post('/enrollments', data);
export const getMyEnrollments = () => USER_API.get('/enrollments/my');
export const cancelEnrollment = (id) => USER_API.put(`/enrollments/${id}/cancel`);
export const updateEnrollmentTickets = (id, tickets) =>
  USER_API.put(`/enrollments/${id}/tickets`, { tickets });
export const updateEnrollmentDetails = (id, data) =>
  USER_API.put(`/enrollments/${id}/details`, data);

// ── User: Halls & Vendors ─────────────────────────────────────────────
export const getUserHalls = () => USER_API.get('/halls/user/browse');
export const getUserVendors = () => USER_API.get('/vendors/user/browse');

// ── User: Hall Bookings ───────────────────────────────────────────────
export const createHallBooking = (data) => USER_API.post('/hall-bookings', data);
export const getMyHallBookings = () => USER_API.get('/hall-bookings/my');
export const cancelHallBooking = (id) => USER_API.put(`/hall-bookings/${id}/cancel`);

// ── User: Payments ────────────────────────────────────────────────────
export const getMyPayments = () => USER_API.get('/payments/my');

export const submitPaymentSlip = (formData) =>
  USER_API.post('/payments/submit', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// ── User: Hall Booking Payments ───────────────────────────────────────
export const getMyHallPayments = () => USER_API.get('/hall-booking-payments/my');

export const submitHallPaymentSlip = (formData) =>
  USER_API.post('/hall-booking-payments/submit', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// ── User: Event Payment (Edit & Delete) ───────────────────────────────
export const editPaymentSlip = (id, formData) =>
  USER_API.put(`/payments/${id}/edit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deletePayment = (id) => USER_API.delete(`/payments/${id}`);

// ── User: Hall Payment (Edit & Delete) ────────────────────────────────
export const editHallPaymentSlip = (id, formData) =>
  USER_API.put(`/hall-booking-payments/${id}/edit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteHallPayment = (id) => USER_API.delete(`/hall-booking-payments/${id}`);

// ── User: Feedbacks ───────────────────────────────────────────────────
export const getMyFeedbacks = () => USER_API.get('/feedbacks/my');
export const createFeedback = (data) => USER_API.post('/feedbacks', data);
export const updateFeedback = (id, data) => USER_API.put(`/feedbacks/${id}`, data);
export const deleteFeedback = (id) => USER_API.delete(`/feedbacks/${id}`);

// ── Admin: Feedbacks ──────────────────────────────────────────────────
export const getAllFeedbacksAdmin = () => API.get('/feedbacks');
export const getFeedbacksByEventAdmin = (eventId) => API.get(`/feedbacks/event/${eventId}`);
export const getFeedbacksByHallAdmin = (hallId) => API.get(`/feedbacks/hall/${hallId}`);
export const updateFeedbackAdmin = (id, data) => API.put(`/feedbacks/admin/${id}`, data);
export const deleteFeedbackAdmin = (id) => API.delete(`/feedbacks/admin/${id}`);

// ── Admin: Auth ───────────────────────────────────────────────────────
export const registerAdmin = (data) => API.post('/auth/register', data);
export const loginAdmin = (data) => API.post('/auth/login', data);

// ── Admin: Events ─────────────────────────────────────────────────────
export const createEvent = (data) =>
  API.post('/events', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const getAllEvents = () => API.get('/events');
export const getEventById = (id) => API.get(`/events/${id}`);
export const updateEvent = (id, data) =>
  API.put(`/events/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteEvent = (id) => API.delete(`/events/${id}`);

// ── Admin: Vendors ────────────────────────────────────────────────────
export const createVendor = (data) =>
  API.post('/vendors', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const getAllVendors = () => API.get('/vendors');
export const getVendorById = (id) => API.get(`/vendors/${id}`);
export const updateVendor = (id, data) =>
  API.put(`/vendors/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteVendor = (id) => API.delete(`/vendors/${id}`);

// ── Admin: Sponsors ───────────────────────────────────────────────────
export const createSponsor = (data) =>
  API.post('/sponsors', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const getAllSponsors = () => API.get('/sponsors');
export const getSponsorById = (id) => API.get(`/sponsors/${id}`);
export const updateSponsor = (id, data) =>
  API.put(`/sponsors/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteSponsor = (id) => API.delete(`/sponsors/${id}`);

// ── Admin: Halls ──────────────────────────────────────────────────────
export const createHall = (data) =>
  API.post('/halls', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export const getAllHalls = () => API.get('/halls');
export const getHallById = (id) => API.get(`/halls/${id}`);
export const updateHall = (id, data) =>
  API.put(`/halls/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteHall = (id) => API.delete(`/halls/${id}`);

// ── Admin: Payments ───────────────────────────────────────────────────
export const getAllPaymentsAdmin = () => API.get('/payments');
export const approvePaymentAdmin = (id, note) =>
  API.put(`/payments/${id}/approve`, { adminNote: note });
export const rejectPaymentAdmin = (id, note) =>
  API.put(`/payments/${id}/reject`, { adminNote: note });

// ── Admin: Hall Booking Payments ──────────────────────────────────────
export const getAllHallPaymentsAdmin = () => API.get('/hall-booking-payments');
export const approveHallPaymentAdmin = (id, note) =>
  API.put(`/hall-booking-payments/${id}/approve`, { adminNote: note });
export const rejectHallPaymentAdmin = (id, note) =>
  API.put(`/hall-booking-payments/${id}/reject`, { adminNote: note });

// ── Admin: Enrollments & Hall Bookings ────────────────────────────────
export const getAllEnrollmentsAdmin = () => API.get('/enrollments');
export const getAllHallBookingsAdmin = () => API.get('/hall-bookings/all');

// ── User: Auth ────────────────────────────────────────────────────────
export const registerUser = (data) => API.post('/user/auth/register', data);
export const loginUser = (data) => API.post('/user/auth/login', data);

// ── Admin: Event Vendor Assignment ────────────────────────────────────
export const assignEventVendors = (eventId, vendorIds) =>
  API.put(`/events/${eventId}/vendors`, { vendorIds });

export const removeEventVendor = (eventId, vendorId) =>
  API.delete(`/events/${eventId}/vendors/${vendorId}`);