import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Modal, SafeAreaView, ScrollView, Alert, Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getAllHalls, getAllHallBookingsAdmin } from '../services/api';
import { BASE_URL, Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

export default function AdminHallDetailsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [halls,    setHalls]    = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filter
  const [filter, setFilter] = useState('All'); // 'All' | 'Pending' | 'Confirmed' | 'Cancelled'

  // Detail modal
  const [modalVisible,  setModalVisible]  = useState(false);
  const [selectedHall,  setSelectedHall]  = useState(null);

  // Booking detail modal
  const [bookingModal,    setBookingModal]    = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // ── Fetch ─────────────────────────────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      const [hallRes, bookRes] = await Promise.all([
        getAllHalls(),
        getAllHallBookingsAdmin(),
      ]);
      setHalls(hallRes.data);
      setBookings(bookRes.data);
    } catch {
      Alert.alert('Error', 'Failed to load hall data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchAll(); }, []));

  // ── Helpers ───────────────────────────────────────────────────────────────────
  const getHallBookings = (hallId) =>
    bookings.filter(b => (b.hall?._id || b.hall) === hallId || b.hall?._id?.toString() === hallId?.toString());

  const statusCfg = {
    Pending:   { color: Colors.warning, bg: Colors.warning + '22', icon: '⏳' },
    Confirmed: { color: Colors.success, bg: Colors.success + '22', icon: '✅' },
    Cancelled: { color: Colors.error, bg: Colors.error + '22', icon: '❌' },
    Completed: { color: Colors.primary, bg: Colors.primary + '22', icon: '🏁' },
  };

  const hallStatusColor = (status) => {
    if (status === 'Available')   return Colors.success;
    if (status === 'Booked')      return Colors.vendorCategory.Catering;
    if (status === 'Maintenance') return Colors.warning;
    return Colors.textMid;
  };

  // Summary
  const totalBookings  = bookings.length;
  const confirmedCount = bookings.filter(b => b.status === 'Confirmed').length;
  const pendingCount   = bookings.filter(b => b.status === 'Pending').length;
  const totalRevenue   = bookings
    .filter(b => b.paymentStatus === 'Verified')
    .reduce((s, b) => s + (b.totalPrice || 0), 0);

  // ── Render hall card ──────────────────────────────────────────────────────────
  const renderHallCard = ({ item }) => {
    const hallBookings = getHallBookings(item._id);
    const activeBookings = hallBookings.filter(b => b.status !== 'Cancelled');
    const vendorSet = new Map();
    activeBookings.forEach(b => {
      (b.vendors || []).forEach(v => {
        if (v?._id) vendorSet.set(v._id.toString(), v);
      });
    });
    const uniqueVendors = Array.from(vendorSet.values());

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => { setSelectedHall(item); setModalVisible(true); }}
        activeOpacity={0.85}
      >
        {/* Hall image */}
        {item.image ? (
          <Image source={{ uri: `${BASE_URL}${item.image}` }} style={styles.hallImage} resizeMode="cover" />
        ) : (
          <View style={styles.hallImagePlaceholder}>
            <Text style={{ fontSize: 32 }}>🏛️</Text>
          </View>
        )}

        <View style={styles.cardBody}>
          {/* Title row */}
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardMeta}>📍 {item.location}</Text>
              <Text style={styles.cardMeta}>👥 Capacity: {item.capacity}  •  LKR {item.pricePerDay?.toLocaleString()}/day</Text>
              <Text style={styles.cardMeta}>🏷 {item.hallType}</Text>
            </View>
            <View style={[styles.statusPill, { backgroundColor: hallStatusColor(item.status) + '22' }]}>
              <Text style={[styles.statusPillText, { color: hallStatusColor(item.status) }]}>{item.status}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: Colors.primary }]}>{hallBookings.length}</Text>
              <Text style={styles.statLabel}>Total Bookings</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: Colors.success }]}>{activeBookings.length}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: Colors.vendorCategory.Catering }]}>{uniqueVendors.length}</Text>
              <Text style={styles.statLabel}>Vendors</Text>
            </View>
          </View>

          {/* Vendor chips */}
          {uniqueVendors.length > 0 && (
            <View style={styles.vendorChipRow}>
              {uniqueVendors.slice(0, 4).map(v => (
                <View key={v._id} style={styles.vendorChip}>
                  <Text style={styles.vendorChipText}>🏪 {v.name}</Text>
                </View>
              ))}
              {uniqueVendors.length > 4 && (
                <View style={styles.vendorChip}>
                  <Text style={styles.vendorChipText}>+{uniqueVendors.length - 4} more</Text>
                </View>
              )}
            </View>
          )}

          <Text style={styles.tapHint}>Tap to view all bookings →</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) return (
    <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
  );

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hall Details</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Summary strip */}
      <View style={styles.summaryStrip}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.primary }]}>{totalBookings}</Text>
          <Text style={styles.summaryLabel}>Total Bookings</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.success }]}>{confirmedCount}</Text>
          <Text style={styles.summaryLabel}>Confirmed</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.warning }]}>{pendingCount}</Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { color: Colors.vendorCategory.Catering, fontSize: 14 }]}>
            {totalRevenue > 0 ? 'LKR ' + (totalRevenue / 1000).toFixed(1) + 'k' : 'LKR 0'}
          </Text>
          <Text style={styles.summaryLabel}>Revenue</Text>
        </View>
      </View>

      {/* Halls list */}
      <FlatList
        data={halls}
        keyExtractor={item => item._id}
        renderItem={renderHallCard}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.xxxl }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAll(); }} />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🏛️</Text>
            <Text style={styles.emptyText}>No halls found</Text>
          </View>
        }
      />

      {/* ── Hall booking list modal ───────────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <SafeAreaView style={[styles.modalOverlay, { paddingTop: insets.top, justifyContent: 'flex-end' }]}>
          <View style={styles.modalBox}>

            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>🏛️ {selectedHall?.name}</Text>
                <Text style={styles.modalSubtitle}>📍 {selectedHall?.location}</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Filter tabs in modal */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 46 }} contentContainerStyle={styles.modalFilterRow}>
              {['All', 'Pending', 'Confirmed', 'Cancelled'].map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterTab, filter === f && styles.filterTabActive]}
                  onPress={() => setFilter(f)}
                >
                  <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {selectedHall && (() => {
              const hallBookings = getHallBookings(selectedHall._id);
              const shown = filter === 'All' ? hallBookings : hallBookings.filter(b => b.status === filter);
              return (
                <ScrollView style={styles.bookingScroll} showsVerticalScrollIndicator={false}>
                  {shown.length === 0 ? (
                    <Text style={styles.noBookings}>No {filter !== 'All' ? filter.toLowerCase() : ''} bookings for this hall.</Text>
                  ) : (
                    shown.map(b => {
                      const cfg = statusCfg[b.status] || statusCfg.Pending;
                      const payBg  = b.paymentStatus === 'Verified' ? Colors.success + '22' : b.paymentStatus === 'PaymentPending' ? Colors.warning + '22' : Colors.error + '22';
                      const payClr = b.paymentStatus === 'Verified' ? Colors.success : b.paymentStatus === 'PaymentPending' ? Colors.warning : Colors.error;
                      return (
                        <TouchableOpacity
                          key={b._id}
                          style={styles.bookingCard}
                          onPress={() => { setSelectedBooking(b); setBookingModal(true); }}
                          activeOpacity={0.85}
                        >
                          <View style={styles.bookingCardTop}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.bookingEventName}>{b.eventName}</Text>
                              <Text style={styles.bookingMeta}>
                                📅 {new Date(b.eventDate).toDateString()} → {new Date(b.endDate).toDateString()}
                              </Text>
                              <Text style={styles.bookingMeta}>👤 {b.user?.name}  •  👥 {b.guestCount} guests</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end', gap: Spacing.xs }}>
                              <View style={[styles.statusPill, { backgroundColor: cfg.bg }]}>
                                <Text style={[styles.statusPillText, { color: cfg.color }]}>{cfg.icon} {b.status}</Text>
                              </View>
                              <View style={[styles.statusPill, { backgroundColor: payBg }]}>
                                <Text style={[styles.statusPillText, { color: payClr }]}>
                                  {b.paymentStatus === 'Verified' ? '✅ Paid' : b.paymentStatus === 'PaymentPending' ? '⏳ Pending' : '❌ Unpaid'}
                                </Text>
                              </View>
                            </View>
                          </View>

                          {/* Vendors for this booking */}
                          {b.vendors?.length > 0 && (
                            <View style={styles.bookingVendorRow}>
                              {b.vendors.map(v => (
                                <View key={v._id || v} style={styles.vendorChip}>
                                  <Text style={styles.vendorChipText}>🏪 {v.name || 'Vendor'}</Text>
                                  {v.category && <Text style={styles.vendorChipSub}>{v.category}</Text>}
                                </View>
                              ))}
                            </View>
                          )}

                          <Text style={styles.bookingAmount}>LKR {b.totalPrice?.toLocaleString()}</Text>
                          <Text style={styles.tapHint}>Tap for full details →</Text>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </ScrollView>
              );
            })()}
          </View>
        </SafeAreaView>
      </Modal>

      {/* ── Full booking detail modal ─────────────────────────────────────── */}
      <Modal visible={bookingModal} transparent animationType="slide">
        <SafeAreaView style={[styles.modalOverlay, { paddingTop: insets.top, justifyContent: 'flex-end' }]}>
          <ScrollView>
            <View style={[styles.modalBox, { paddingBottom: 48 }]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>🎉 Booking Details</Text>
                <TouchableOpacity onPress={() => setBookingModal(false)}>
                  <Text style={styles.modalClose}>✕</Text>
                </TouchableOpacity>
              </View>

              {selectedBooking && (() => {
                const b   = selectedBooking;
                const cfg = statusCfg[b.status] || statusCfg.Pending;
                const payBg  = b.paymentStatus === 'Verified' ? Colors.success + '22' : b.paymentStatus === 'PaymentPending' ? Colors.warning + '22' : Colors.error + '22';
                const payClr = b.paymentStatus === 'Verified' ? Colors.success : b.paymentStatus === 'PaymentPending' ? Colors.warning : Colors.error;
                return (
                  <>
                    {/* Status badges */}
                    <View style={styles.badgeRow}>
                      <View style={[styles.bigBadge, { backgroundColor: cfg.bg }]}>
                        <Text style={[styles.bigBadgeText, { color: cfg.color }]}>{cfg.icon} {b.status}</Text>
                      </View>
                      <View style={[styles.bigBadge, { backgroundColor: payBg }]}>
                        <Text style={[styles.bigBadgeText, { color: payClr }]}>
                          {b.paymentStatus === 'Verified' ? '✅ Payment Verified' : b.paymentStatus === 'PaymentPending' ? '⏳ Payment Pending' : '❌ Unpaid'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.detailBox}>
                      <Text style={styles.detailSectionTitle}>📋 Event Info</Text>
                      <Text style={styles.detailLine}>🎉 <Text style={styles.detailBold}>{b.eventName}</Text></Text>
                      <Text style={styles.detailLine}>📅 {new Date(b.eventDate).toDateString()} → {new Date(b.endDate).toDateString()}</Text>
                      <Text style={styles.detailLine}>👥 {b.guestCount} guests</Text>
                      {b.specialNotes ? <Text style={styles.detailLine}>📝 {b.specialNotes}</Text> : null}
                    </View>

                    <View style={styles.detailBox}>
                      <Text style={styles.detailSectionTitle}>👤 Customer</Text>
                      <Text style={styles.detailLine}>👤 {b.user?.name}</Text>
                      <Text style={styles.detailLine}>✉️ {b.contactEmail}</Text>
                      <Text style={styles.detailLine}>📞 {b.contactPhone}</Text>
                    </View>

                    <View style={styles.detailBox}>
                      <Text style={styles.detailSectionTitle}>💰 Payment</Text>
                      <Text style={styles.detailLine}>
                        Total: <Text style={[styles.detailBold, { color: Colors.primary, fontSize: 16 }]}>LKR {b.totalPrice?.toLocaleString()}</Text>
                      </Text>
                    </View>

                    {/* Vendor details */}
                    {b.vendors?.length > 0 && (
                      <View style={styles.detailBox}>
                        <Text style={styles.detailSectionTitle}>🏪 Assigned Vendors ({b.vendors.length})</Text>
                        {b.vendors.map(v => (
                          <View key={v._id || v} style={styles.vendorDetailRow}>
                            <View style={styles.vendorDetailAvatar}>
                              <Text style={{ fontSize: 18 }}>🏪</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.vendorDetailName}>{v.name || 'Vendor'}</Text>
                              {v.category && <Text style={styles.vendorDetailMeta}>📂 {v.category}</Text>}
                              {v.phone    && <Text style={styles.vendorDetailMeta}>📞 {v.phone}</Text>}
                              {v.email    && <Text style={styles.vendorDetailMeta}>✉️ {v.email}</Text>}
                              {v.address  && <Text style={styles.vendorDetailMeta}>📍 {v.address}</Text>}
                            </View>
                            <View style={[styles.vendorStatusPill, {
                              backgroundColor: v.status === 'Active' ? Colors.success + '22' : Colors.error + '22'
                            }]}>
                              <Text style={[styles.vendorStatusText, {
                                color: v.status === 'Active' ? Colors.success : Colors.error
                              }]}>{v.status || 'Active'}</Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                    {(!b.vendors || b.vendors.length === 0) && (
                      <View style={styles.detailBox}>
                        <Text style={styles.detailSectionTitle}>🏪 Vendors</Text>
                        <Text style={styles.noVendors}>No vendors assigned for this booking.</Text>
                      </View>
                    )}
                  </>
                );
              })()}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.lightGray },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header:      { backgroundColor: Colors.dark, padding: Spacing.lg, paddingTop: 50, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back:        { color: Colors.white, fontSize: 16 },
  headerTitle: { color: Colors.white, fontSize: 20, fontWeight: 'bold' },

  summaryStrip:   { backgroundColor: Colors.white, flexDirection: 'row', paddingVertical: Spacing.md, elevation: 2 },
  summaryItem:    { flex: 1, alignItems: 'center' },
  summaryNum:     { fontSize: 18, fontWeight: '800' },
  summaryLabel:   { fontSize: 9, color: Colors.textLight, marginTop: Spacing.xs, fontWeight: '600' },
  summaryDivider: { width: 1, backgroundColor: Colors.border },

  card:    { backgroundColor: Colors.white, borderRadius: BorderRadius.md, marginBottom: Spacing.lg, elevation: 3, overflow: 'hidden' },
  hallImage:            { width: '100%', height: 150 },
  hallImagePlaceholder: { width: '100%', height: 150, backgroundColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  cardBody:  { padding: Spacing.md },
  cardTop:   { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.textDark, marginBottom: Spacing.xs },
  cardMeta:  { fontSize: 12, color: Colors.textMid, marginTop: Spacing.xs },
  statusPill:     { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.pill },
  statusPillText: { fontSize: 10, fontWeight: '700' },
  divider:   { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.lg },

  statsRow:  { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.lg },
  statBox:   { alignItems: 'center' },
  statNum:   { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 10, color: Colors.textLight, fontWeight: '600', marginTop: Spacing.xs },

  vendorChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  vendorChip:    { backgroundColor: Colors.primary + '22', borderRadius: BorderRadius.pill, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs },
  vendorChipText:{ fontSize: 11, color: Colors.primary, fontWeight: '600' },
  vendorChipSub: { fontSize: 9, color: Colors.primary },
  tapHint:       { fontSize: 11, color: Colors.primary, fontWeight: '600', textAlign: 'right' },

  emptyBox:  { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.lg },
  emptyText: { fontSize: 14, color: Colors.textLight, fontWeight: '600' },

  modalOverlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalBox:      { backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg, maxHeight: '90%' },
  modalHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  modalTitle:    { fontSize: 16, fontWeight: '800', color: Colors.textDark, flex: 1 },
  modalSubtitle: { fontSize: 12, color: Colors.textMid, marginTop: Spacing.xs },
  modalClose:    { fontSize: 18, color: Colors.textMid, fontWeight: '700' },

  modalFilterRow: { flexDirection: 'row', gap: Spacing.sm, paddingBottom: Spacing.md },
  filterTab:          { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.lightGray, borderWidth: 1, borderColor: Colors.border, minHeight: 36, justifyContent: 'center', alignItems: 'center' },
  filterTabActive:    { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterTabText:      { fontSize: 12, fontWeight: '600', color: Colors.textMid, flexWrap: 'nowrap' },
  filterTabTextActive:{ color: Colors.white },

  bookingScroll: { maxHeight: 480 },
  noBookings:    { textAlign: 'center', color: Colors.textLight, fontSize: 13, marginTop: Spacing.lg, paddingVertical: Spacing.lg },

  bookingCard:    { backgroundColor: Colors.lightGray, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm },
  bookingCardTop: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start', marginBottom: Spacing.sm },
  bookingEventName: { fontSize: 14, fontWeight: '700', color: Colors.textDark, marginBottom: Spacing.xs },
  bookingMeta:      { fontSize: 12, color: Colors.textMid, marginTop: Spacing.xs },
  bookingVendorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  bookingAmount:    { fontSize: 14, fontWeight: '800', color: Colors.primary, marginTop: Spacing.xs },

  // Detail modal
  badgeRow:    { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg, flexWrap: 'wrap' },
  bigBadge:    { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill },
  bigBadgeText:{ fontSize: 13, fontWeight: '700' },

  detailBox:          { backgroundColor: Colors.lightGray, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md },
  detailSectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textDark, marginBottom: Spacing.md },
  detailLine:         { fontSize: 13, color: Colors.textMid, marginBottom: Spacing.xs, lineHeight: 20 },
  detailBold:         { fontWeight: '700', color: Colors.textDark },

  vendorDetailRow:    { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  vendorDetailAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary + '22', justifyContent: 'center', alignItems: 'center' },
  vendorDetailName:   { fontSize: 13, fontWeight: '700', color: Colors.textDark, marginBottom: Spacing.xs },
  vendorDetailMeta:   { fontSize: 11, color: Colors.textMid, marginTop: Spacing.xs },
  vendorStatusPill:   { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  vendorStatusText:   { fontSize: 10, fontWeight: '700' },
  noVendors:          { fontSize: 13, color: Colors.textLight, textAlign: 'center', paddingVertical: Spacing.md },
});