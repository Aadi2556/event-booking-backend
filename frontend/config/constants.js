// Centralized configuration for the event booking app

export const BASE_URL = 'http://192.168.8.100:5000';
export const API_BASE_URL = 'http://192.168.8.100:5000/api';

// ────────────────────────────────────────────────────────────────────────────────
// COLORS & THEME
// ────────────────────────────────────────────────────────────────────────────────

export const Colors = {
  // Primary & Neutrals
  primary:    '#6C63FF',      // Button, accents
  dark:       '#1A1040',      // Headers, dark text
  lightBg:    '#F4F3FF',      // Page background
  lightGray:  '#F5F6FA',      // Secondary background
  white:      '#FFFFFF',      // Cards, white elements

  // Text Colors
  textDark:   '#1A1040',      // Primary text
  textMid:    '#7B7490',      // Secondary text
  textLight:  '#B0AAC8',      // Tertiary text

  // UI Elements
  border:     '#E0DEFF',      // Borders, dividers
  placeholder: '#b2bec3',     // Placeholder text

  // Semantic Colors
  error:      '#E91E8C',      // Required, errors
  success:    '#00b894',      // Confirmed, success
  warning:    '#f39c12',      // Pending, warning
  info:       '#0984e3',      // Info messages

  // Event Category Colors
  eventCategory: {
    Music:      '#E91E8C',    // Pink
    Tech:       '#00BCD4',    // Cyan
    Sports:     '#FF5722',    // Orange-red
    Arts:       '#9C27B0',    // Purple
    Food:       '#FF9800',    // Orange
    Business:   '#4CAF50',    // Green
    Wellness:   '#00ACC1',    // Teal
    Other:      '#6C63FF',    // Primary purple
  },

  // Vendor Category Colors
  vendorCategory: {
    Catering:      '#e17055',   // Coral - Food & Beverage
    Photography:   '#6c5ce7',   // Purple - Photography & Videography
    Decoration:    '#fd79a8',   // Pink - Venue Decoration & Styling
    Sound:         '#0984e3',   // Blue - Sound & Music
    Transport:     '#00b894',   // Green - Transportation & Logistics
    Beverages:     '#f39c12',   // Orange - Drinks & Bar Service
    Videography:   '#9b59b6',   // Dark Purple - Video Recording
    Florist:       '#e84393',   // Red-Pink - Flowers & Arrangements
    Entertainment: '#1abc9c',   // Turquoise - Entertainment & DJ
    Lighting:      '#f1c40f',   // Yellow - Lighting & Special Effects
    Makeup:        '#e74c3c',   // Red - Makeup & Hair
    Venue:         '#34495e',   // Dark Blue-Gray - Venue & Hall
    Invitations:   '#3498db',   // Blue - Invitations & Stationery
    Catering_Bar:  '#c0392b',   // Dark Red - Bar & Beverage Service
    Other:         '#636e72',   // Gray - Other Services
  },

  // Status Colors
  status: {
    Active:       '#00b894',
    Inactive:     '#B0AAC8',
    Pending:      '#f39c12',
    Confirmed:    '#00b894',
    Cancelled:    '#d63031',
    Completed:    '#6c5ce7',
    Available:    '#00b894',
    Booked:       '#e17055',
    Maintenance:  '#fdcb6e',
    Verified:     '#00b894',
  },

  // Payment Status
  paymentStatus: {
    Pending:      '#f39c12',
    Verified:     '#00b894',
    Failed:       '#d63031',
    Cancelled:    '#636e72',
  },
};

// ────────────────────────────────────────────────────────────────────────────────
// SHADOWS & ELEVATION
// ────────────────────────────────────────────────────────────────────────────────

export const Shadows = {
  small: {
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  medium: {
    elevation: 3,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  large: {
    elevation: 5,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  xLarge: {
    elevation: 8,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.15,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
};

// ────────────────────────────────────────────────────────────────────────────────
// SPACING & LAYOUT
// ────────────────────────────────────────────────────────────────────────────────

export const Spacing = {
  xs:     4,
  sm:     8,
  md:     12,
  lg:     16,
  xl:     20,
  xxl:    24,
  xxxl:   32,
};

// ────────────────────────────────────────────────────────────────────────────────
// BORDER RADIUS
// ────────────────────────────────────────────────────────────────────────────────

export const BorderRadius = {
  sm:     8,
  md:     12,
  lg:     16,
  xl:     20,
  pill:   24,
  circle: 9999,
};

// ────────────────────────────────────────────────────────────────────────────────
// TYPOGRAPHY
// ────────────────────────────────────────────────────────────────────────────────

export const Typography = {
  // Large Titles
  h1: {
    fontSize: 27,
    fontWeight: '800',
    lineHeight: 33,
    letterSpacing: -0.4,
  },

  // Section Titles
  h2: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 31,
    letterSpacing: -0.4,
  },

  // Subsection Titles
  h3: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
    letterSpacing: -0.2,
  },

  // Regular Titles
  h4: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 21,
    letterSpacing: -0.2,
  },

  // Body Text
  body: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 22,
  },

  // Small Text
  small: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 19,
  },

  // Caption
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },

  // Label
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A4063',
  },

  // Badge
  badge: {
    fontSize: 11,
    fontWeight: '700',
  },
};
