import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, RefreshControl, Modal, TextInput, StatusBar, SafeAreaView, ScrollView
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMyEnrollments, cancelEnrollment, updateEnrollmentDetails, updateEnrollmentTickets } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

export default function MyEnrollmentsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [enrollments, setEnrollments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  const [modalVisible,    setModalVisible]    = useState(false);
  const [selected,        setSelected]        = useState(null);
  const [contactEmail,    setContactEmail]    = useState('');
  const [contactPhone,    setContactPhone]    = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [ticketInput,     setTicketInput]     = useState('');
  const [updating,        setUpdating]        = useState(false);

  const fetchEnrollments = async () => {
    try {
      const res = await getMyEnrollments();
      setEnrollments(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load enrollments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchEnrollments(); }, []));

  const openEditModal = (item) => {
    if (!item) return;
    setSelected(item);
    setContactEmail(item?.contactEmail || '');
    setContactPhone(item?.contactPhone || '');
    setSpecialRequests(item?.specialRequests || '');
    setTicketInput((item?.tickets || 1).toString());
    setModalVisible(true);
  };

  const handleUpdate = async () => {
    if (!selected) return;
    if (!contactEmail.trim()) { Alert.alert('Error', 'Contact email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(contactEmail)) { Alert.alert('Error', 'Please enter a valid email'); return; }
    const tickets = parseInt(ticketInput);
    if (!tickets || tickets < 1) { Alert.alert('Error', 'Please enter a valid ticket count'); return; }

    try {
      setUpdating(true);
      if (tickets !== (selected?.tickets || 0)) await updateEnrollmentTickets(selected._id, tickets);
      await updateEnrollmentDetails(selected._id, {
        contactEmail:    contactEmail.trim(),
        contactPhone:    contactPhone.trim(),
        specialRequests: specialRequests.trim(),
      });
      setEnrollments(prev => prev.map(e =>
        e._id === selected._id
          ? { ...e, tickets, totalAmount: (selected?.event?.ticketPrice || 0) * tickets,
              contactEmail: contactEmail.trim(), contactPhone: contactPhone.trim(), specialRequests: specialRequests.trim() }
          : e
      ));
      setModalVisible(false);
      Alert.alert('Success', 'Enrollment updated!');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = (id) => {
    Alert.alert('Cancel Enrollment', 'Are you sure you want to cancel?', [
      { text: 'No',  style: 'cancel' },
      {
        text: 'Yes', style: 'destructive', onPress: async () => {
          try {
            await cancelEnrollment(id);
            setEnrollments(prev => prev.map(e => e._id === id ? { ...e, status: 'Cancelled' } : e));
          } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to cancel');
          }
        }
      }
    ]);
  };

  const statusColor = (s) =>
    s === 'Confirmed' ? Colors.success : s === 'Cancelled' ? Colors.error : Colors.warning;

  const paymentBadge = (s) => {
    if (s === 'Verified')       return { color: Colors.success, label: '✅ Verified' };
    if (s === 'PaymentPending') return { color: Colors.warning, label: '⏳ Payment Pending' };
    return                             { color: Colors.error, label: '💳 Unpaid' };
  };

  const canEdit = (item) => item.status !== 'Cancelled' && item.paymentStatus !== 'Verified';

  const renderItem = ({ item }) => {
    const pb = paymentBadge(item.paymentStatus);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.eventTitle}>{item.event?.title || 'Event'}</Text>
          <View style={[styles.badge, { backgroundColor: statusColor(item.status) + '22' }]}>
            <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.cardSub}>📅 {item.event ? new Date(item.event.date).toDateString() : ''}</Text>
        <Text style={styles.cardSub}>📍 {item.event?.location}</Text>
        <Text style={styles.cardSub}>🎟 {item.tickets} ticket(s)  •  LKR {item.totalAmount?.toLocaleString()}</Text>
        {item.contactEmail  ? <Text style={styles.cardSub}>✉️ {item.contactEmail}</Text>  : null}
        {item.contactPhone  ? <Text style={styles.cardSub}>📞 {item.contactPhone}</Text>  : null}
        {item.specialRequests ? <Text style={styles.cardSub}>📝 {item.specialRequests}</Text> : null}

        <View style={styles.paymentRow}>
          <Text style={styles.paymentLabel}>Payment:</Text>
          <View style={[styles.badge, { backgroundColor: pb.color + '22' }]}>
            <Text style={[styles.badgeText, { color: pb.color }]}>{pb.label}</Text>
          </View>
        </View>

        {/* Go to Payments button if Unpaid */}
        {item.paymentStatus === 'Unpaid' && item.status !== 'Cancelled' && (
          <TouchableOpacity
            style={styles.payNowBtn}
            onPress={() => navigation.navigate('UserPayments')}
          >
            <Text style={styles.payNowText}>💳 Pay Now</Text>
          </TouchableOpacity>
        )}

        {canEdit(item) && (
          <View style={styles.actions}>
            <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
              <Text style={styles.editBtnText}>✏️ Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item._id)}>
              <Text style={styles.cancelBtnText}>✕ Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (loading) return (
    <View style={styles.center}><ActivityIndicator size="large" color={Colors.success} /></View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Enrollments</Text>
        <Text style={styles.enrollmentCount}>{enrollments.length} enrollment{enrollments.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={enrollments}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.xxxl, gap: Spacing.lg }}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        refreshControl={
          <RefreshControl refreshing={refreshing} colors={[Colors.primary]} onRefresh={() => { setRefreshing(true); fetchEnrollments(); }} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>You haven't enrolled in any events yet.</Text>
            <Text style={styles.emptySubtext}>Browse events to start enrolling</Text>
            <TouchableOpacity style={styles.browseBtn} onPress={() => navigation.navigate('UserEventList')}>
              <Text style={styles.browseBtnText}>Browse Events</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <SafeAreaView style={[styles.modalOverlay, { paddingTop: insets.top, justifyContent: 'flex-end' }]}>
          <ScrollView>
            <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Edit Enrollment</Text>
            <Text style={styles.modalEvent}>{selected?.event?.title}</Text>

            <Text style={styles.modalLabel}>Number of Tickets</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity style={styles.counterBtn} onPress={() => setTicketInput(t => String(Math.max(1, parseInt(t || 1) - 1)))}>
                <Text style={styles.counterBtnText}>−</Text>
              </TouchableOpacity>
              <TextInput style={styles.counterInput} value={ticketInput} onChangeText={setTicketInput} keyboardType="numeric" textAlign="center" />
              <TouchableOpacity style={styles.counterBtn} onPress={() => setTicketInput(t => String(parseInt(t || 0) + 1))}>
                <Text style={styles.counterBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.modalTotal}>
              Total: LKR {(parseInt(ticketInput || 0) * (selected?.event?.ticketPrice || 0)).toLocaleString()}
            </Text>

            <Text style={styles.modalLabel}>Contact Email <Text style={styles.required}>*</Text></Text>
            <TextInput style={styles.modalInput} value={contactEmail} onChangeText={setContactEmail} placeholder="your@email.com" placeholderTextColor={Colors.placeholder} keyboardType="email-address" autoCapitalize="none" />

            <Text style={styles.modalLabel}>Contact Phone</Text>
            <TextInput style={styles.modalInput} value={contactPhone} onChangeText={setContactPhone} placeholder="07X XXX XXXX" placeholderTextColor={Colors.placeholder} keyboardType="phone-pad" />

            <Text style={styles.modalLabel}>Special Requests</Text>
            <TextInput style={[styles.modalInput, styles.textArea]} value={specialRequests} onChangeText={setSpecialRequests} placeholder="Any special requirements..." placeholderTextColor={Colors.placeholder} multiline numberOfLines={3} />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setModalVisible(false)} disabled={updating}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleUpdate} disabled={updating}>
                {updating ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalSaveText}>Save</Text>}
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
  container:      { flex: 1, backgroundColor: Colors.lightBg },
  center:         { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  header:         { backgroundColor: Colors.dark, paddingTop: 52, paddingBottom: 14, paddingHorizontal: Spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn:        { paddingVertical: 4, paddingRight: 12 },
  backText:       { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '500' },
  headerTitle:    { color: Colors.white, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  enrollmentCount:{ color: 'rgba(255,255,255,0.5)', fontSize: 12 },
  card:           { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing.lg, overflow: 'hidden', elevation: 4, shadowColor: Colors.primary, shadowOpacity: 0.10, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  cardHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  eventTitle:     { fontSize: 16, fontWeight: '700', color: Colors.textDark, flex: 1, marginRight: Spacing.md },
  cardSub:        { fontSize: 14, color: Colors.textMid, marginTop: Spacing.sm },
  paymentRow:     { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, gap: Spacing.md },
  paymentLabel:   { fontSize: 14, color: Colors.textMid, fontWeight: '600' },
  badge:          { paddingHorizontal: 10, paddingVertical: 6, borderRadius: BorderRadius.pill },
  badgeText:      { fontSize: 12, fontWeight: '700' },
  payNowBtn:      { marginTop: Spacing.md, backgroundColor: Colors.success + '15', borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.success + '33', minHeight: 44, justifyContent: 'center' },
  payNowText:     { color: Colors.success, fontWeight: '700', fontSize: 14 },
  actions:        { flexDirection: 'row', marginTop: Spacing.lg, gap: Spacing.md },
  editBtn:        { flex: 1, backgroundColor: Colors.success + '22', borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  editBtnText:    { color: Colors.success, fontWeight: '700', fontSize: 14 },
  cancelBtn:      { flex: 1, backgroundColor: Colors.error + '22', borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  cancelBtnText:  { color: Colors.error, fontWeight: '700', fontSize: 14 },
  emptyIcon:      { fontSize: 48, marginBottom: Spacing.lg },
  emptyText:      { color: Colors.textDark, textAlign: 'center', fontSize: 16, fontWeight: '700', marginBottom: Spacing.sm },
  emptySubtext:   { color: Colors.textMid, textAlign: 'center', fontSize: 14, marginBottom: Spacing.lg },
  browseBtn:      { backgroundColor: Colors.success, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.lg, minHeight: 44, justifyContent: 'center' },
  browseBtnText:  { color: Colors.white, fontWeight: '700', fontSize: 14 },
  modalOverlay:   { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalBox:       { backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xxl, paddingBottom: 40 },
  modalTitle:     { fontSize: 18, fontWeight: '700', color: Colors.textDark, marginBottom: Spacing.sm },
  modalEvent:     { fontSize: 14, color: Colors.textMid, marginBottom: Spacing.lg },
  modalLabel:     { fontSize: 13, fontWeight: '600', color: Colors.textMid, marginBottom: Spacing.sm },
  required:       { color: Colors.error },
  modalInput:     { backgroundColor: Colors.lightGray, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: 14, borderWidth: 1, borderColor: Colors.border, color: Colors.textDark, marginBottom: Spacing.lg },
  textArea:       { height: 80, textAlignVertical: 'top' },
  counterRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.lg, marginBottom: Spacing.md },
  counterBtn:     { backgroundColor: Colors.success, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', minHeight: 44 },
  counterBtnText: { color: Colors.white, fontSize: 20, fontWeight: '700', lineHeight: 24 },
  counterInput:   { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, width: 70, height: 44, fontSize: 18, fontWeight: '700', color: Colors.textDark },
  modalTotal:     { textAlign: 'center', fontSize: 14, fontWeight: '600', color: Colors.textDark, marginBottom: Spacing.lg },
  modalActions:   { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  modalCancelBtn: { flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  modalCancelText:{ color: Colors.textMid, fontWeight: '600' },
  modalSaveBtn:   { flex: 1, backgroundColor: Colors.success, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', minHeight: 44, justifyContent: 'center', ...Shadows.medium },
  modalSaveText:  { color: Colors.white, fontWeight: '700', fontSize: 14 },
});