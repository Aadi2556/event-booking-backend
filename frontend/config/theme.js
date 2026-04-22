// Reusable theme styles and common patterns

import { StyleSheet } from 'react-native';
import { Colors, Shadows, Spacing, BorderRadius, Typography } from './constants';

export const commonStyles = StyleSheet.create({
  // ──────────────────────────────────────────────────────────────────────────────
  // LAYOUT & CONTAINERS
  // ──────────────────────────────────────────────────────────────────────────────

  flex: {
    flex: 1,
  },

  flexCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  rowAround: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // BACKGROUNDS
  // ──────────────────────────────────────────────────────────────────────────────

  lightBg: {
    backgroundColor: Colors.lightBg,
  },

  darkBg: {
    backgroundColor: Colors.dark,
  },

  grayBg: {
    backgroundColor: Colors.lightGray,
  },

  whiteBg: {
    backgroundColor: Colors.white,
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // CARDS & CONTAINERS
  // ──────────────────────────────────────────────────────────────────────────────

  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.small,
  },

  cardMd: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.medium,
  },

  cardLg: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    ...Shadows.large,
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // TEXT STYLES
  // ──────────────────────────────────────────────────────────────────────────────

  textDark: {
    color: Colors.textDark,
  },

  textMid: {
    color: Colors.textMid,
  },

  textLight: {
    color: Colors.textLight,
  },

  textWhite: {
    color: Colors.white,
  },

  // Titles
  title: {
    fontSize: Typography.h2.fontSize,
    fontWeight: Typography.h2.fontWeight,
    color: Colors.textDark,
    letterSpacing: Typography.h2.letterSpacing,
  },

  subtitle: {
    fontSize: Typography.h4.fontSize,
    fontWeight: Typography.h4.fontWeight,
    color: Colors.textDark,
    letterSpacing: Typography.h4.letterSpacing,
  },

  caption: {
    fontSize: Typography.caption.fontSize,
    fontWeight: Typography.caption.fontWeight,
    color: Colors.textMid,
  },

  label: {
    fontSize: Typography.label.fontSize,
    fontWeight: Typography.label.fontWeight,
    color: Typography.label.color,
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // BUTTONS
  // ──────────────────────────────────────────────────────────────────────────────

  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.medium,
  },

  primaryBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },

  secondaryBtn: {
    backgroundColor: Colors.lightGray,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryBtnText: {
    color: Colors.textDark,
    fontSize: 16,
    fontWeight: '700',
  },

  ghostBtn: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  ghostBtnText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },

  circleBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    ...Shadows.small,
  },

  circleBtnText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // INPUTS
  // ──────────────────────────────────────────────────────────────────────────────

  input: {
    backgroundColor: Colors.lightBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    color: Colors.textDark,
    marginBottom: Spacing.lg,
  },

  inputDark: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    color: Colors.textDark,
  },

  textArea: {
    height: 84,
    textAlignVertical: 'top',
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // BADGES & TAGS
  // ──────────────────────────────────────────────────────────────────────────────

  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    fontSize: Typography.badge.fontSize,
    fontWeight: Typography.badge.fontWeight,
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // DIVIDERS
  // ──────────────────────────────────────────────────────────────────────────────

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },

  dividerSmall: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // HEADERS (Dark sticky header pattern)
  // ──────────────────────────────────────────────────────────────────────────────

  stickyHeader: {
    backgroundColor: Colors.dark,
    paddingTop: 52, // SafeAreaInsets top
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: Typography.h3.fontSize,
    fontWeight: Typography.h3.fontWeight,
    color: Colors.white,
    flex: 1,
    textAlign: 'center',
  },

  headerLeft: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  headerLeftText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },

  headerRight: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },

  headerRightText: {
    color: Colors.white,
    fontSize: 18,
  },

  // ──────────────────────────────────────────────────────────────────────────────
  // SPACING HELPERS
  // ──────────────────────────────────────────────────────────────────────────────

  gapXs: { gap: Spacing.xs },
  gapSm: { gap: Spacing.sm },
  gapMd: { gap: Spacing.md },
  gapLg: { gap: Spacing.lg },
  gapXl: { gap: Spacing.xl },

  marginTopSm: { marginTop: Spacing.sm },
  marginTopMd: { marginTop: Spacing.md },
  marginTopLg: { marginTop: Spacing.lg },
  marginTopXl: { marginTop: Spacing.xl },

  marginBottomSm: { marginBottom: Spacing.sm },
  marginBottomMd: { marginBottom: Spacing.md },
  marginBottomLg: { marginBottom: Spacing.lg },
  marginBottomXl: { marginBottom: Spacing.xl },

  paddingXs: { padding: Spacing.xs },
  paddingSm: { padding: Spacing.sm },
  paddingMd: { padding: Spacing.md },
  paddingLg: { padding: Spacing.lg },
  paddingXl: { padding: Spacing.xl },

  // ──────────────────────────────────────────────────────────────────────────────
  // SHADOWS
  // ──────────────────────────────────────────────────────────────────────────────

  shadowSmall: Shadows.small,
  shadowMedium: Shadows.medium,
  shadowLarge: Shadows.large,
  shadowXLarge: Shadows.xLarge,
});

// Helper function to get status color
export const getStatusColor = (status) => {
  return Colors.status[status] || Colors.textMid;
};

// Helper function to get event category color
export const getEventCategoryColor = (category) => {
  return Colors.eventCategory[category] || Colors.primary;
};

// Helper function to get vendor category color
export const getVendorCategoryColor = (category) => {
  return Colors.vendorCategory[category] || Colors.textMid;
};

// Helper function to get payment status color
export const getPaymentStatusColor = (status) => {
  return Colors.paymentStatus[status] || Colors.textMid;
};

// Helper to create colored badge style
export const createBadgeStyle = (backgroundColor, opacity = 0.15) => ({
  backgroundColor: backgroundColor + Math.round(opacity * 255).toString(16).padStart(2, '0'),
  borderRadius: BorderRadius.pill,
  paddingHorizontal: Spacing.md,
  paddingVertical: Spacing.sm,
});

// Helper to create colored text badge
export const createTextBadgeStyle = (color) => ({
  color: color,
  fontSize: Typography.badge.fontSize,
  fontWeight: Typography.badge.fontWeight,
});
