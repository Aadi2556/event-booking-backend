import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, Image, Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getUserVendors, createHallBooking } from '../services/api';
import { BASE_URL } from '../config/constants';

export default function UserHallBookingScreen({ route, navigation }) {
  const { hall } = route.params;

  // Form state
  const [eventName,    setEventName]    = useState('');
  const [startDate,    setStartDate]    = useState(new Date());
  const [endDate,      setEndDate]      = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker,   setShowEndPicker]   = useState(false);
  const [guestCount,   setGuestCount]   = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');

  // Vendor state
  const [vendors,         setVendors]         = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [vendorLoading,   setVendorLoading]   = useState(true);
  const [showVendors,     setShowVendors]     = useState(false);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getUserVendors();
        setVendors(res.data);
      } catch {
        // vendors section will just be empty — not critical
      } finally {
        setVendorLoading(false);
      }
    };
    fetch();
  }, []);

  // ── Derived ────────────────────────────────────────────────────────────────
  const days = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)));
  const totalPrice = days * hall.pricePerDay;

  const toggleVendor = (id) => {
    setSelectedVendors(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  };

  const categoryColor = (cat) => {
    const map = {
      Catering: '#e17055',
      Photography: '#6c5ce7',
      Decoration: '#fd79a8',
      Sound: '#0984e3',
      Transport: '#00b894',
      Beverages: '#f39c12',
      Videography: '#9b59b6',
      Florist: '#e84393',
      Entertainment: '#1abc9c',
      Lighting: '#f1c40f',
      Makeup: '#e74c3c',
      Venue: '#34495e',
      Invitations: '#3498db',
      Catering_Bar: '#c0392b',
      Other: '#636e72',
    };
    return map[cat] || '#636e72';
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleBook = async () => {
    if (!eventName.trim())    return Alert.alert('Error', 'Please enter the event name');
    if (endDate < startDate)  return Alert.alert('Error', 'End date must be after start date');
    if (!guestCount || isNaN(guestCount) || Number(guestCount) < 1)
                              return Alert.alert('Error', 'Please enter a valid guest count');
    if (!contactEmail.trim()) return Alert.alert('Error', 'Contact email is required');
    if (!/\S+@\S+\.\S+/.test(contactEmail))
                              return Alert.alert('Error', 'Enter a valid email address');
    if (!contactPhone.trim()) return Alert.alert('Error', 'Contact phone is required');

    const vendorNames = selectedVendors.length > 0
      ? vendors.filter(v => selectedVendors.includes(v._id)).map(v => v.name).join(', ')
      : 'None';

    Alert.alert(
      'Confirm Booking',
      `Hall: ${hall.name}\nDates: ${startDate.toDateString()} → ${endDate.toDateString()}\nDays: ${days}\nVendors: ${vendorNames}\nTotal: LKR ${totalPrice.toLocaleString()}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Book',
          onPress: async () => {
            try {
              setSubmitting(true);
              await createHallBooking({
                hallId:       hall._id,
                vendorIds:    selectedVendors,
                eventName:    eventName.trim(),
                eventDate:    startDate.toISOString(),
                endDate:      endDate.toISOString(),
                guestCount:   Number(guestCount),
                contactEmail: contactEmail.trim(),
                contactPhone: contactPhone.trim(),
                specialNotes: specialNotes.trim(),
              });
              Alert.alert(
                '🎉 Hall Booked!',
                `${hall.name} has been booked successfully for "${eventName}".\n\nTotal: LKR ${totalPrice.toLocaleString()}`,
                [
                  { text: 'My Bookings', onPress: () => navigation.navigate('MyHallBookings') },
                  { text: 'Done',        onPress: () => navigation.navigate('UserDashboard') },
                ]
              );
            } catch (err) {
              Alert.alert('Booking Failed', err.response?.data?.message || 'Something went wrong');
            } finally {
              setSubmitting(false);
            }
          }
        }
      ]
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Hall Hero */}
      {hall.image ? (
        <Image source={{ uri: `${BASE_URL}${hall.image}` }} style={styles.heroImage} resizeMode="cover" />
      ) : (
        <View style={styles.heroPlaceholder}><Text style={{ fontSize: 48 }}>🏛️</Text></View>
      )}

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.content}>

        {/* Hall Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryName}>{hall.name}</Text>
          <Text style={styles.summarySub}>📍 {hall.location}  •  👥 Up to {hall.capacity} guests</Text>
          <Text style={styles.summaryPrice}>LKR {hall.pricePerDay.toLocaleString()} / day</Text>
          {hall.facilities ? <Text style={styles.summaryFacilities}>✅ {hall.facilities}</Text> : null}
        </View>

        {/* ── Booking Form ── */}
        <Text style={styles.sectionTitle}>📋 Booking Details</Text>

        {/* Event Name */}
        <Text style={styles.label}>Event Name <Text style={styles.req}>*</Text></Text>
        <TextInput
          style={styles.input}
          value={eventName}
          onChangeText={setEventName}
          placeholder="e.g. Birthday Party, Wedding Reception"
          placeholderTextColor="#b2bec3"
        />

        {/* Date pickers */}
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Text style={styles.label}>Start Date <Text style={styles.req}>*</Text></Text>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowStartPicker(true)}>
              <Text style={styles.dateBtnText}>📅 {startDate.toDateString()}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.dateField}>
            <Text style={styles.label}>End Date <Text style={styles.req}>*</Text></Text>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowEndPicker(true)}>
              <Text style={styles.dateBtnText}>📅 {endDate.toDateString()}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showStartPicker && (
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerModalContent}>
              <View style={styles.pickerHeader}>
                <TouchableOpacity style={styles.pickerHeaderBtnContainer} onPress={() => setShowStartPicker(false)}>
                  <Text style={[styles.pickerHeaderBtn, { color: '#d63031' }]}>Cancel</Text>
                </TouchableOpacity>
                <View style={styles.pickerPreviewContainer}>
                  <Text style={styles.pickerPreviewLabel}>Start Date</Text>
                  <Text style={styles.pickerPreviewValue}>
                    {startDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>
                <TouchableOpacity style={styles.pickerHeaderBtnContainer} onPress={() => setShowStartPicker(false)}>
                  <Text style={[styles.pickerHeaderBtn, { color: '#00b894', fontWeight: '700' }]}>Done</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.pickerContentWrapper}>
                <DateTimePicker
                  value={startDate}
                  mode="date"
                  minimumDate={new Date()}
                  onChange={(e, d) => {
                    if (d) setStartDate(d);
                    if (Platform.OS !== 'ios') setShowStartPicker(false);
                  }}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                />
              </View>
            </View>
          </View>
        )}
        {showEndPicker && (
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerModalContent}>
              <View style={styles.pickerHeader}>
                <TouchableOpacity style={styles.pickerHeaderBtnContainer} onPress={() => setShowEndPicker(false)}>
                  <Text style={[styles.pickerHeaderBtn, { color: '#d63031' }]}>Cancel</Text>
                </TouchableOpacity>
                <View style={styles.pickerPreviewContainer}>
                  <Text style={styles.pickerPreviewLabel}>End Date</Text>
                  <Text style={styles.pickerPreviewValue}>
                    {endDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>
                <TouchableOpacity style={styles.pickerHeaderBtnContainer} onPress={() => setShowEndPicker(false)}>
                  <Text style={[styles.pickerHeaderBtn, { color: '#00b894', fontWeight: '700' }]}>Done</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.pickerContentWrapper}>
                <DateTimePicker
                  value={endDate}
                  mode="date"
                  minimumDate={startDate}
                  onChange={(e, d) => {
                    if (d) setEndDate(d);
                    if (Platform.OS !== 'ios') setShowEndPicker(false);
                  }}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                />
              </View>
            </View>
          </View>
        )}

        {/* Price preview */}
        <View style={styles.pricePreview}>
          <Text style={styles.pricePreviewText}>
            {days} day{days !== 1 ? 's' : ''} × LKR {hall.pricePerDay.toLocaleString()} =
          </Text>
          <Text style={styles.pricePreviewTotal}>LKR {totalPrice.toLocaleString()}</Text>
        </View>

        {/* Guest Count */}
        <Text style={styles.label}>Number of Guests <Text style={styles.req}>*</Text></Text>
        <TextInput
          style={styles.input}
          value={guestCount}
          onChangeText={setGuestCount}
          placeholder={`Max ${hall.capacity}`}
          placeholderTextColor="#b2bec3"
          keyboardType="numeric"
        />

        {/* Contact Email */}
        <Text style={styles.label}>Contact Email <Text style={styles.req}>*</Text></Text>
        <TextInput
          style={styles.input}
          value={contactEmail}
          onChangeText={setContactEmail}
          placeholder="your@email.com"
          placeholderTextColor="#b2bec3"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Contact Phone */}
        <Text style={styles.label}>Contact Phone <Text style={styles.req}>*</Text></Text>
        <TextInput
          style={styles.input}
          value={contactPhone}
          onChangeText={setContactPhone}
          placeholder="07X XXX XXXX"
          placeholderTextColor="#b2bec3"
          keyboardType="phone-pad"
        />

        {/* Special Notes */}
        <Text style={styles.label}>Special Notes <Text style={styles.opt}>(optional)</Text></Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={specialNotes}
          onChangeText={setSpecialNotes}
          placeholder="Any special requirements..."
          placeholderTextColor="#b2bec3"
          multiline
          numberOfLines={3}
        />

        {/* ── Vendor Selection ── */}
        <View style={styles.vendorSection}>
          <TouchableOpacity
            style={styles.vendorToggle}
            onPress={() => setShowVendors(v => !v)}
          >
            <View>
              <Text style={styles.vendorToggleTitle}>
                🏪 Add Vendors  <Text style={styles.opt}>(optional)</Text>
              </Text>
              <Text style={styles.vendorToggleSub}>
                {selectedVendors.length > 0
                  ? `${selectedVendors.length} vendor${selectedVendors.length > 1 ? 's' : ''} selected`
                  : 'Tap to browse & select vendors'}
              </Text>
            </View>
            <Text style={styles.chevron}>{showVendors ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {showVendors && (
            <View style={styles.vendorList}>
              {vendorLoading ? (
                <ActivityIndicator color="#00b894" style={{ marginVertical: 16 }} />
              ) : vendors.length === 0 ? (
                <Text style={styles.noVendors}>No vendors available at the moment.</Text>
              ) : (
                vendors.map(vendor => {
                  const selected = selectedVendors.includes(vendor._id);
                  return (
                    <TouchableOpacity
                      key={vendor._id}
                      style={[styles.vendorCard, selected && styles.vendorCardSelected]}
                      onPress={() => toggleVendor(vendor._id)}
                    >
                      {vendor.image ? (
                        <Image source={{ uri: `${BASE_URL}${vendor.image}` }} style={styles.vendorImg} />
                      ) : (
                        <View style={[styles.vendorImgPlaceholder, { backgroundColor: categoryColor(vendor.category) + '22' }]}>
                          <Text style={{ fontSize: 22 }}>🏪</Text>
                        </View>
                      )}
                      <View style={styles.vendorInfo}>
                        <Text style={styles.vendorName}>{vendor.name}</Text>
                        <View style={[styles.catBadge, { backgroundColor: categoryColor(vendor.category) + '22' }]}>
                          <Text style={[styles.catBadgeText, { color: categoryColor(vendor.category) }]}>{vendor.category}</Text>
                        </View>
                        <Text style={styles.vendorPhone}>📞 {vendor.phone}</Text>
                      </View>
                      <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                        {selected && <Text style={styles.checkmark}>✓</Text>}
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          )}
        </View>

        {/* ── Total & Submit ── */}
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Total Booking Cost</Text>
          <Text style={styles.totalValue}>LKR {totalPrice.toLocaleString()}</Text>
          <Text style={styles.totalNote}>
            {days} day{days !== 1 ? 's' : ''} × LKR {hall.pricePerDay.toLocaleString()}/day
            {selectedVendors.length > 0 ? `  •  ${selectedVendors.length} vendor${selectedVendors.length > 1 ? 's' : ''} added` : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          onPress={handleBook}
          disabled={submitting}
        >
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitBtnText}>🏛️ Confirm Booking</Text>
          }
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#f5f6fa' },
  heroImage:          { width: '100%', height: 220 },
  heroPlaceholder:    { width: '100%', height: 220, backgroundColor: '#dfe6e9', justifyContent: 'center', alignItems: 'center' },
  backBtn:            { position: 'absolute', top: 50, left: 16, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  backBtnText:        { color: '#fff', fontWeight: '600' },
  content:            { padding: 18 },

  summaryCard:        { backgroundColor: '#00b89415', borderRadius: 12, padding: 16, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#00b894' },
  summaryName:        { fontSize: 18, fontWeight: '700', color: '#2d3436', marginBottom: 4 },
  summarySub:         { fontSize: 13, color: '#636e72', marginBottom: 4 },
  summaryPrice:       { fontSize: 15, fontWeight: '700', color: '#00b894', marginBottom: 4 },
  summaryFacilities:  { fontSize: 12, color: '#00b894' },

  sectionTitle:       { fontSize: 16, fontWeight: '700', color: '#2d3436', marginBottom: 14 },
  label:              { fontSize: 13, fontWeight: '600', color: '#636e72', marginBottom: 6 },
  req:                { color: '#d63031' },
  opt:                { color: '#b2bec3', fontWeight: '400' },
  input:              { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 14, borderWidth: 1, borderColor: '#dfe6e9', color: '#2d3436', marginBottom: 14, elevation: 1 },
  textArea:           { height: 90, textAlignVertical: 'top' },

  dateRow:            { flexDirection: 'row', gap: 10 },
  dateField:          { flex: 1 },
  dateBtn:            { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#dfe6e9', marginBottom: 14, elevation: 1 },
  dateBtnText:        { fontSize: 12, color: '#2d3436', fontWeight: '500' },

  pricePreview:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#6c5ce722', borderRadius: 10, padding: 12, marginBottom: 14 },
  pricePreviewText:   { fontSize: 13, color: '#6c5ce7' },
  pricePreviewTotal:  { fontSize: 15, fontWeight: '700', color: '#6c5ce7' },

  vendorSection:      { backgroundColor: '#fff', borderRadius: 12, marginBottom: 16, elevation: 2, overflow: 'hidden' },
  vendorToggle:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  vendorToggleTitle:  { fontSize: 14, fontWeight: '700', color: '#2d3436', marginBottom: 2 },
  vendorToggleSub:    { fontSize: 12, color: '#636e72' },
  chevron:            { fontSize: 13, color: '#636e72' },
  vendorList:         { borderTopWidth: 1, borderTopColor: '#f0f0f0', padding: 12 },
  noVendors:          { textAlign: 'center', color: '#b2bec3', padding: 16 },

  vendorCard:         { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 10, marginBottom: 8, borderWidth: 1.5, borderColor: '#f0f0f0', backgroundColor: '#fafafa' },
  vendorCardSelected: { borderColor: '#00b894', backgroundColor: '#00b89408' },
  vendorImg:          { width: 52, height: 52, borderRadius: 10, marginRight: 12 },
  vendorImgPlaceholder: { width: 52, height: 52, borderRadius: 10, marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  vendorInfo:         { flex: 1 },
  vendorName:         { fontSize: 14, fontWeight: '600', color: '#2d3436', marginBottom: 4 },
  catBadge:           { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginBottom: 4 },
  catBadgeText:       { fontSize: 10, fontWeight: '600' },
  vendorPhone:        { fontSize: 11, color: '#636e72' },
  checkbox:           { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#dfe6e9', justifyContent: 'center', alignItems: 'center' },
  checkboxSelected:   { borderColor: '#00b894', backgroundColor: '#00b894' },
  checkmark:          { color: '#fff', fontSize: 13, fontWeight: 'bold' },

  totalBox:           { backgroundColor: '#2d3436', borderRadius: 12, padding: 18, marginBottom: 16, alignItems: 'center' },
  totalLabel:         { color: '#b2bec3', fontSize: 13, marginBottom: 4 },
  totalValue:         { color: '#00b894', fontSize: 26, fontWeight: '700', marginBottom: 4 },
  totalNote:          { color: '#636e72', fontSize: 12 },

  submitBtn:          { backgroundColor: '#00b894', borderRadius: 12, padding: 16, alignItems: 'center', elevation: 3 },
  submitBtnText:      { color: '#fff', fontSize: 16, fontWeight: '700' },

  pickerOverlay:      { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'flex-end', zIndex: 1000 },
  pickerModalContent: { backgroundColor: '#fff', paddingBottom: 0, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingHorizontal: 0, elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
  pickerContentWrapper: { maxHeight: 280, justifyContent: 'center' },
  pickerHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#dfe6e9' },
  pickerHeaderBtnContainer: { paddingVertical: 8, paddingHorizontal: 8 },
  pickerHeaderBtn:    { fontSize: 15, fontWeight: '600', color: '#6c5ce7' },
  pickerPreviewContainer: { alignItems: 'center', gap: 4 },
  pickerPreviewLabel: { fontSize: 12, color: '#636e72', fontWeight: '500' },
  pickerPreviewValue: { fontSize: 16, fontWeight: '700', color: '#2d3436' },
});