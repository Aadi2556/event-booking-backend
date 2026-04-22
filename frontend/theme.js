// theme.js — Single source of truth for all colors and shared styles
// Place this file in: frontend/services/theme.js (or frontend/theme.js)
// Import in any screen: import { colors, shared } from '../theme';

export const colors = {
  // ── Primary brand color (used for all buttons, headers, accents)
  primary:        '#6c5ce7',
  primaryLight:   '#6c5ce722',
  primaryMuted:   '#6c5ce799',

  // ── Role accent colors (used only for role badges / small indicators)
  userAccent:     '#00b894',   // green  — User
  adminAccent:    '#6c5ce7',   // purple — Admin  (same as primary)
  sponsorAccent:  '#0984e3',   // blue   — Sponsor

  // ── Backgrounds
  pageBg:         '#f5f6fa',
  cardBg:         '#ffffff',

  // ── Text
  textDark:       '#2d3436',
  textMid:        '#636e72',
  textLight:      '#b2bec3',
  textFaded:      '#dfe6e9',

  // ── Borders & inputs
  borderColor:    '#dfe6e9',

  // ── Semantic
  danger:         '#d63031',
  dangerLight:    '#fff5f5',
  dangerBorder:   '#fab1a0',
  success:        '#00b894',
};

export const shared = {
  // ── Page container
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 28,
    backgroundColor: colors.pageBg,
  },

  // ── Scrollable page (no centering)
  scrollContainer: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },

  // ── Header bar (top of dashboard screens)
  header: {
    backgroundColor: colors.primary,
    padding: 28,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  // ── Hero block (for login / sponsor portal screens)
  hero: {
    backgroundColor: colors.primary,
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
  },

  // ── Top badge (e.g. "🎟 EventBook")
  topBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'center',
    marginBottom: 28,
  },
  topBadgeText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },

  // ── Title / subtitle
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMid,
    marginBottom: 36,
    textAlign: 'center',
  },

  // ── Text input
  input: {
    backgroundColor: colors.cardBg,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.borderColor,
    color: colors.textDark,
  },

  // ── Primary button
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // ── Logout button (inside header)
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },

  // ── Link texts
  link: {
    textAlign: 'center',
    color: colors.textMid,
    fontSize: 14,
  },
  linkBold: {
    color: colors.primary,
    fontWeight: '600',
  },

  // ── Section label (e.g. "PERSONAL INFORMATION")
  sectionLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 12,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // ── Field label
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMid,
    marginBottom: 6,
  },

  // ── Dashboard card (module grid item)
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 20,
    margin: 8,
    width: '44%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },

  // ── Header text
  greeting: { color: '#dfe6e9', fontSize: 14 },
  name:     { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 2 },
  email:    { color: '#b2bec3', fontSize: 12, marginTop: 2 },
};