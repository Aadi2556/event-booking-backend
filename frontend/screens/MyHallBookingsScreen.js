import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
  Alert, Image, Modal, SafeAreaView, ScrollView, Platform, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  getMyHallBookings, cancelHallBooking,
  submitHallPaymentSlip, editHallPaymentSlip, deleteHallPayment,
  getMyHallPayments,
} from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL, Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

export default function MyHallBookingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [bookings,     setBookings]     = useState([]);
  const [hallPayments, setHallPayments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);

  // Payment modal
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode,    setModalMode]    = useState('submit'); // 'submit' | 'edit'
  const [selected,     setSelected]     = useState(null);
  const [slipFile,     setSlipFile]     = useState(null);
  const [uploading,    setUploading]    = useState(false);

  // ── Fetch both bookings and payments together ───────────────────────────────
  const fetchAll = async () => {
    try {
      const [bookRes, payRes] = await Promise.all([
        getMyHallBookings(),
        getMyHallPayments(),
      ]);
      setBookings(bookRes.data);
      setHallPayments(payRes.data);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not load bookings');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchAll(); }, []));

  // Helper: find the payment record for a given booking
  const getPaymentForBooking = (bookingId) =>
    hallPayments.find(p => p.hallBooking?._id === bookingId || p.hallBooking === bookingId);

  // ── Cancel booking ──────────────────────────────────────────────────────────
  const handleCancel = (id) => {
    Alert.alert('Cancel Booking', 'Are you sure? The hall will be freed up.', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel', style: 'destructive',
        onPress: async () => {
          try {
            await cancelHallBooking(id);
            setBookings(prev =>
              prev.map(b => b._id === id ? { ...b, status: 'Cancelled' } : b)
            );
          } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Could not cancel');
          }
        }
      }
    ]);
  };

  // ── Open modals ─────────────────────────────────────────────────────────────
  const openSubmitModal = (booking) => {
    setSelected(booking);
    setModalMode('submit');
    setSlipFile(null);
    setModalVisible(true);
  };

  const openEditModal = (payment, booking) => {
    setSelected({ ...payment, _bookingRef: booking });
    setModalMode('edit');
    setSlipFile(null);
    setModalVisible(true);
  };

  // ── Pick image ──────────────────────────────────────────────────────────────
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.length) {
      const asset = result.assets[0];
      setSlipFile({
        uri:  asset.uri,
        name: asset.fileName || `slip_${Date.now()}.jpg`,
        type: asset.mimeType || 'image/jpeg',
      });
    }
  };

  // ── Pick PDF ────────────────────────────────────────────────────────────────
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (result.assets?.length) {
        const asset = result.assets[0];
        setSlipFile({ uri: asset.uri, name: asset.name, type: 'application/pdf' });
      }
    } catch {
      Alert.alert('Error', 'Could not pick document');
    }
  };

  // ── Submit / Edit slip ──────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!slipFile) {
      Alert.alert('Required', 'Please select your payment slip or bank receipt.');
      return;
    }
    try {
      setUploading(true);
      const formData = new FormData();
      const filePayload = {
        uri:  Platform.OS === 'ios' ? slipFile.uri.replace('file://', '') : slipFile.uri,
        name: slipFile.name,
        type: slipFile.type,
      };

      if (modalMode === 'submit') {
        formData.append('hallBookingId', selected._id);
        formData.append('slip', filePayload);
        await submitHallPaymentSlip(formData);
      } else {
        formData.append('slip', filePayload);
        await editHallPaymentSlip(selected._id, formData);
      }

      setModalVisible(false);
      Alert.alert(
        '✅ Slip Submitted!',
        modalMode === 'edit'
          ? 'Your payment slip has been updated. Admin will re-review it shortly.'
          : 'Your payment slip has been submitted. Admin will review and approve it shortly.'
      );
      fetchAll();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit slip');
    } finally {
      setUploading(false);
    }
  };

  // ── Withdraw pending payment ─────────────────────────────────────────────────
  const handleWithdraw = (payment) => {
    Alert.alert(
      '🗑 Withdraw Payment',
      'Are you sure you want to withdraw this payment slip? You can upload a new one afterwards.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw', style: 'destructive',
          onPress: async () => {
            try {
              await deleteHallPayment(payment._id);
              Alert.alert('Withdrawn', 'Your payment slip has been withdrawn.');
              fetchAll();
            } catch (err) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to withdraw');
            }
          }
        }
      ]
    );
  };

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const statusColor = (s) => ({
    Pending:   '#fdcb6e',
    Confirmed: '#00b894',
    Cancelled: '#d63031',
    Completed: '#6c5ce7',
  }[s] || '#636e72');

  // ── Render card ─────────────────────────────────────────────────────────────
  const renderItem = ({ item }) => {
    const payment          = getPaymentForBooking(item._id);
    const isBookingPending = item.status === 'Pending';
    const needsPayment     = isBookingPending && item.paymentStatus === 'Unpaid';
    const awaitingReview   = isBookingPending && item.paymentStatus === 'PaymentPending';
    const paymentApproved  = item.paymentStatus === 'Verified';

    return (
      <View style={styles.card}>
        {item.hall?.image ? (
          <Image source={{ uri: `${BASE_URL}${item.hall.image}` }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={styles.cardImagePlaceholder}><Text style={{ fontSize: 30 }}>🏛️</Text></View>
        )}

        <View style={[styles.statusBadge, { backgroundColor: statusColor(item.status) }]}>
          <Text style={styles.statusBadgeText}>{item.status}</Text>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{item.eventName}</Text>
          <Text style={styles.cardHall}>🏛️ {item.hall?.name}</Text>
          <Text style={styles.cardSub}>📍 {item.hall?.location}</Text>
          <Text style={styles.cardSub}>
            📅 {new Date(item.eventDate).toDateString()} → {new Date(item.endDate).toDateString()}
          </Text>
          <Text style={styles.cardSub}>👥 {item.guestCount} guests</Text>

          {item.vendors?.length > 0 && (
            <View style={styles.vendorsRow}>
              <Text style={styles.vendorsLabel}>Vendors: </Text>
              <Text style={styles.vendorsValue}>{item.vendors.map(v => v.name).join(', ')}</Text>
            </View>
          )}

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Total</Text>
            <Text style={styles.priceValue}>LKR {item.totalPrice?.toLocaleString()}</Text>
          </View>

          {/* Payment approved badge */}
          {paymentApproved && (
            <View style={styles.approvedBadge}>
              <Text style={styles.approvedBadgeText}>✅ Payment Verified</Text>
            </View>
          )}

          {/* Upload slip button */}
          {needsPayment && (
            <TouchableOpacity style={styles.payBtn} onPress={() => openSubmitModal(item)}>
              <Text style={styles.payBtnText}>💳 Upload Payment Slip</Text>
            </TouchableOpacity>
          )}

          {/* Awaiting review: Edit + Withdraw */}
          {awaitingReview && payment && (
            <>
              <View style={styles.awaitingBox}>
                <Text style={styles.awaitingText}>⏳ Slip submitted — awaiting admin review</Text>
              </View>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.editSlipBtn}
                  onPress={() => openEditModal(payment, item)}
                >
                  <Text style={styles.editSlipBtnText}>✏️ Edit Slip</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.withdrawBtn}
                  onPress={() => handleWithdraw(payment)}
                >
                  <Text style={styles.withdrawBtnText}>🗑 Withdraw</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Cancel — only when no payment submitted yet */}
          {needsPayment && (
            <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item._id)}>
              <Text style={styles.cancelBtnText}>Cancel Booking</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) return (
    <View style={styles.center}><ActivityIndicator size="large" color="#00b894" /></View>
  );

  // Modal display info
  const modalBooking = modalMode === 'submit' ? selected : selected?._bookingRef;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Hall Bookings</Text>
        <Text style={styles.bookingCount}>{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg }}
        refreshControl={
          <RefreshControl refreshing={refreshing} colors={[Colors.primary]} onRefresh={() => { setRefreshing(true); fetchAll(); }} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={{ fontSize: 50, marginBottom: 12 }}>📭</Text>
            <Text style={styles.emptyText}>No hall bookings yet.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('UserHallList')}>
              <Text style={styles.browseLink}>Browse available halls →</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* ── Upload / Edit Slip Modal ───────────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <SafeAreaView style={[styles.modalOverlay, { paddingTop: insets.top, justifyContent: 'flex-end' }]}>
          <ScrollView>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>
                {modalMode === 'edit' ? '✏️ Edit Payment Slip' : '💳 Upload Payment Slip'}
              </Text>

              {modalBooking && (
                <View style={styles.modalInfoCard}>
                  <Text style={styles.modalHallName}>🏛️ {modalBooking.hall?.name}</Text>
                  <Text style={styles.modalInfoLine}>
                    📅 {new Date(modalBooking.eventDate).toDateString()} → {new Date(modalBooking.endDate).toDateString()}
                  </Text>
                  <Text style={styles.modalInfoLine}>🎉 {modalBooking.eventName}</Text>
                  {modalMode === 'edit' && (
                    <View style={styles.editWarningBox}>
                      <Text style={styles.editWarningText}>
                        ⚠️ Uploading a new slip will replace your current one and reset the review.
                      </Text>
                    </View>
                  )}
                  <View style={styles.modalAmountRow}>
                    <Text style={styles.modalAmountLabel}>Amount to Pay</Text>
                    <Text style={styles.modalAmount}>LKR {modalBooking.totalPrice?.toLocaleString()}</Text>
                  </View>
                </View>
              )}

              <Text style={styles.modalSectionTitle}>Bank / Online Transfer Details</Text>
              <View style={styles.bankInfoBox}>
                <Text style={styles.bankInfoLine}>🏦 Bank: People's Bank</Text>
                <Text style={styles.bankInfoLine}>👤 Account Name: Event Booking Ltd</Text>
                <Text style={styles.bankInfoLine}>🔢 Account No: 123-4567-8901</Text>
                <Text style={styles.bankInfoLine}>🏛 Branch: Colombo Main</Text>
              </View>

              <Text style={styles.modalSectionTitle}>
                {modalMode === 'edit' ? 'Upload New Slip' : 'Upload Your Slip'}
              </Text>
              <Text style={styles.modalHint}>
                Upload a photo of your bank deposit slip or online transfer screenshot. (JPG, PNG, or PDF — max 5 MB)
              </Text>

              <View style={styles.uploadBtnRow}>
                <TouchableOpacity style={styles.uploadOptionBtn} onPress={pickImage}>
                  <Text style={styles.uploadOptionIcon}>🖼</Text>
                  <Text style={styles.uploadOptionText}>Photo / Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.uploadOptionBtn} onPress={pickDocument}>
                  <Text style={styles.uploadOptionIcon}>📄</Text>
                  <Text style={styles.uploadOptionText}>PDF Document</Text>
                </TouchableOpacity>
              </View>

              {slipFile && (
                <View style={styles.previewBox}>
                  {slipFile.type === 'application/pdf' ? (
                    <View style={styles.pdfPreview}>
                      <Text style={{ fontSize: 32 }}>📄</Text>
                      <Text style={styles.pdfPreviewName} numberOfLines={1}>{slipFile.name}</Text>
                    </View>
                  ) : (
                    <Image source={{ uri: slipFile.uri }} style={styles.previewImage} resizeMode="contain" />
                  )}
                  <TouchableOpacity style={styles.removeSlipBtn} onPress={() => setSlipFile(null)}>
                    <Text style={styles.removeSlipText}>✕ Remove</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setModalVisible(false)}
                  disabled={uploading}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalSubmitBtn, !slipFile && styles.modalSubmitBtnDisabled]}
                  onPress={handleSubmit}
                  disabled={uploading || !slipFile}
                >
                  {uploading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.modalSubmitText}>
                        {modalMode === 'edit' ? 'Update Slip →' : 'Submit Slip →'}
                      </Text>
                  }
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: Colors.lightBg },
  center:               { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  header:               { backgroundColor: Colors.dark, paddingTop: 52, paddingBottom: 14, paddingHorizontal: Spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn:              { paddingVertical: 4, paddingRight: 12 },
  backBtnText:          { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '500' },
  headerTitle:          { color: Colors.white, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  bookingCount:         { color: 'rgba(255,255,255,0.5)', fontSize: 12 },
  card:                 { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, overflow: 'hidden', elevation: 4, shadowColor: Colors.primary, shadowOpacity: 0.10, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  cardImage:            { width: '100%', height: 130 },
  cardImagePlaceholder: { width: '100%', height: 130, backgroundColor: '#dfe6e9', justifyContent: 'center', alignItems: 'center' },
  statusBadge:          { position: 'absolute', top: 10, right: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusBadgeText:      { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardBody:             { padding: 16 },
  cardTitle:            { fontSize: 16, fontWeight: '700', color: '#2d3436', marginBottom: 4 },
  cardHall:             { fontSize: 14, fontWeight: '600', color: '#00b894', marginBottom: 2 },
  cardSub:              { fontSize: 12, color: '#636e72', marginTop: 2 },
  vendorsRow:           { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  vendorsLabel:         { fontSize: 12, color: '#636e72', fontWeight: '600' },
  vendorsValue:         { fontSize: 12, color: '#6c5ce7', flex: 1 },
  priceRow:             { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  priceLabel:           { fontSize: 13, color: '#636e72', fontWeight: '600' },
  priceValue:           { fontSize: 16, fontWeight: '700', color: '#2d3436' },
  approvedBadge:        { marginTop: 10, backgroundColor: '#e8f8f5', borderRadius: 8, padding: 10, alignItems: 'center' },
  approvedBadgeText:    { color: '#00b894', fontWeight: '700', fontSize: 13 },
  payBtn:               { marginTop: 12, backgroundColor: '#00b894', borderRadius: 10, padding: 13, alignItems: 'center' },
  payBtnText:           { color: '#fff', fontWeight: '700', fontSize: 14 },
  awaitingBox:          { marginTop: 12, backgroundColor: '#fef9e7', borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#f39c1233' },
  awaitingText:         { color: '#f39c12', fontWeight: '600', fontSize: 13 },

  // ── NEW ───────────────────────────────────────────────────────────────────
  actionRow:       { flexDirection: 'row', gap: 10, marginTop: 10 },
  editSlipBtn:     { flex: 1, backgroundColor: '#0984e322', borderRadius: 10, padding: 11, alignItems: 'center', borderWidth: 1, borderColor: '#0984e355' },
  editSlipBtnText: { color: '#0984e3', fontWeight: '700', fontSize: 13 },
  withdrawBtn:     { flex: 1, backgroundColor: '#d6303122', borderRadius: 10, padding: 11, alignItems: 'center', borderWidth: 1, borderColor: '#d6303155' },
  withdrawBtnText: { color: '#d63031', fontWeight: '700', fontSize: 13 },

  cancelBtn:            { marginTop: 10, borderWidth: 1.5, borderColor: '#d63031', borderRadius: 8, padding: 10, alignItems: 'center' },
  cancelBtnText:        { color: '#d63031', fontWeight: '600', fontSize: 13 },
  emptyText:            { fontSize: 16, fontWeight: '600', color: '#636e72', marginBottom: 10 },
  browseLink:           { fontSize: 14, color: '#00b894', fontWeight: '600' },
  modalOverlay:         { flex: 1, backgroundColor: '#00000088' },
  modalBox:             { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 48 },
  modalTitle:           { fontSize: 20, fontWeight: '800', color: '#2d3436', marginBottom: 16 },
  modalInfoCard:        { backgroundColor: '#00b89410', borderRadius: 12, padding: 14, marginBottom: 16 },
  modalHallName:        { fontSize: 15, fontWeight: '700', color: '#2d3436', marginBottom: 6 },
  modalInfoLine:        { fontSize: 13, color: '#636e72', marginBottom: 4 },
  editWarningBox:       { marginTop: 8, backgroundColor: '#fdcb6e33', borderRadius: 8, padding: 10, marginBottom: 4 },
  editWarningText:      { fontSize: 12, color: '#e17055', fontWeight: '600', lineHeight: 18 },
  modalAmountRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  modalAmountLabel:     { fontSize: 13, color: '#636e72', fontWeight: '600' },
  modalAmount:          { fontSize: 20, fontWeight: '800', color: '#00b894' },
  modalSectionTitle:    { fontSize: 14, fontWeight: '700', color: '#2d3436', marginBottom: 10, marginTop: 4 },
  bankInfoBox:          { backgroundColor: '#f5f6fa', borderRadius: 12, padding: 14, marginBottom: 16 },
  bankInfoLine:         { fontSize: 13, color: '#2d3436', marginBottom: 6, lineHeight: 20 },
  modalHint:            { fontSize: 12, color: '#b2bec3', marginBottom: 14, lineHeight: 18 },
  uploadBtnRow:         { flexDirection: 'row', gap: 12, marginBottom: 16 },
  uploadOptionBtn:      { flex: 1, borderWidth: 2, borderColor: '#00b894', borderRadius: 12, borderStyle: 'dashed', paddingVertical: 18, alignItems: 'center' },
  uploadOptionIcon:     { fontSize: 28, marginBottom: 6 },
  uploadOptionText:     { fontSize: 12, color: '#00b894', fontWeight: '600' },
  previewBox:           { borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#dfe6e9', marginBottom: 16 },
  previewImage:         { width: '100%', height: 200 },
  pdfPreview:           { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, backgroundColor: '#f5f6fa' },
  pdfPreviewName:       { flex: 1, fontSize: 13, color: '#2d3436', fontWeight: '600' },
  removeSlipBtn:        { padding: 10, alignItems: 'center', backgroundColor: '#fdecea' },
  removeSlipText:       { color: '#d63031', fontSize: 13, fontWeight: '600' },
  modalActions:         { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalCancelBtn:       { flex: 1, borderWidth: 1, borderColor: '#dfe6e9', borderRadius: 12, padding: 15, alignItems: 'center' },
  modalCancelText:      { color: '#636e72', fontWeight: '600' },
  modalSubmitBtn:       { flex: 2, backgroundColor: '#00b894', borderRadius: 12, padding: 15, alignItems: 'center' },
  modalSubmitBtnDisabled:{ flex: 2, backgroundColor: '#b2bec3', borderRadius: 12, padding: 15, alignItems: 'center' },
  modalSubmitText:      { color: '#fff', fontWeight: '700', fontSize: 15 },
});