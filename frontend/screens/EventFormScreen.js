import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator, Image, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { createEvent, updateEvent, getAllVendors, assignEventVendors } from '../services/api';
import { Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

const CATEGORIES = ['Music', 'Sports', 'Tech', 'Food', 'Art', 'Other'];
const STATUSES   = ['Active', 'Cancelled', 'Completed'];

const CAT_ICONS = {
  Catering: '🍽️',
  Photography: '📷',
  Decoration: '🎨',
  Sound: '🔊',
  Transport: '🚌',
  Beverages: '🍷',
  Videography: '🎥',
  Florist: '🌸',
  Entertainment: '🎤',
  Lighting: '💡',
  Makeup: '💄',
  Venue: '🏛️',
  Invitations: '📬',
  Catering_Bar: '🍾',
  Other: '🛠️',
};

export default function EventFormScreen({ route, navigation }) {
  const existing = route.params?.event;

  // Parse existing date for Date object
  const existingDateObj = existing
    ? new Date(existing.date)
    : new Date();

  const [title,           setTitle]           = useState(existing?.title        || '');
  const [description,     setDescription]     = useState(existing?.description  || '');
  const [dateObj,         setDateObj]         = useState(existingDateObj);
  const [time,            setTime]            = useState(existing?.time         || '09:00 AM');
  const [location,        setLocation]        = useState(existing?.location     || '');
  const [category,        setCategory]        = useState(existing?.category     || 'Music');
  const [ticketPrice,     setTicketPrice]     = useState(existing?.ticketPrice?.toString() || '');
  const [totalSeats,      setTotalSeats]      = useState(existing?.totalSeats?.toString()  || '');
  const [status,          setStatus]          = useState(existing?.status       || 'Active');
  const [image,           setImage]           = useState(null);
  const [loading,         setLoading]         = useState(false);

  // Date/time picker states
  const [showDatePicker,  setShowDatePicker]  = useState(false);
  const [showTimePicker,  setShowTimePicker]  = useState(false);

  const [allVendors,      setAllVendors]      = useState([]);
  const [selectedVendors, setSelectedVendors] = useState(
    existing?.vendors?.map(v => (typeof v === 'object' ? v._id : v)) || []
  );
  const [vendorsLoading,  setVendorsLoading]  = useState(true);

  useEffect(() => {
    getAllVendors()
      .then(res => setAllVendors(res.data.filter(v => v.status === 'Active')))
      .catch(() => Alert.alert('Warning', 'Could not load vendors list'))
      .finally(() => setVendorsLoading(false));
  }, []);

  const toggleVendor = (id) =>
    setSelectedVendors(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission required', 'Please allow photo library access'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: [16, 9], quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!title || !description || !dateObj || !time || !location || !ticketPrice || !totalSeats) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('title',       title);
      formData.append('description', description);
      // Format date as YYYY-MM-DD for backend
      formData.append('date',        dateObj.toISOString().split('T')[0]);
      formData.append('time',        time);
      formData.append('location',    location);
      formData.append('category',    category);
      formData.append('ticketPrice', ticketPrice);
      formData.append('totalSeats',  totalSeats);
      formData.append('status',      status);
      if (image) {
        formData.append('image', { uri: image.uri, type: 'image/jpeg', name: 'event-image.jpg' });
      }

      let savedEvent;
      if (existing) {
        const res = await updateEvent(existing._id, formData);
        savedEvent = res.data.event;
      } else {
        const res = await createEvent(formData);
        savedEvent = res.data.event;
      }

      // Always sync vendor selection (empty array clears all)
      await assignEventVendors(savedEvent._id, selectedVendors);

      Alert.alert('Success', existing ? 'Event updated!' : 'Event created!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const SelectorRow = ({ label, options, selected, onSelect }) => (
    <View style={{ marginBottom: Spacing.lg }}>
      <Text style={s.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {options.map(opt => (
          <TouchableOpacity
            key={opt}
            style={[s.chip, selected === opt && s.chipSelected]}
            onPress={() => onSelect(opt)}
          >
            <Text style={[s.chipText, selected === opt && s.chipTextSelected]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const vendorsByCategory = allVendors.reduce((acc, v) => {
    if (!acc[v.category]) acc[v.category] = [];
    acc[v.category].push(v);
    return acc;
  }, {});

  return (
    <View style={s.wrapper}>
      <ScrollView style={s.container} contentContainerStyle={{ padding: Spacing.xl }}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={s.back}>← Back</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>{existing ? 'Edit Event' : 'Add Event'}</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* Core fields */}
        <Text style={s.label}>Event Title *</Text>
        <TextInput style={s.input} value={title} onChangeText={setTitle}
          placeholder="e.g. Tech Conference 2026" placeholderTextColor={Colors.placeholder} />

        <Text style={s.label}>Description *</Text>
        <TextInput style={[s.input, s.textarea]} value={description} onChangeText={setDescription}
          placeholder="Describe the event..." placeholderTextColor={Colors.placeholder} multiline numberOfLines={4} />

        <Text style={s.label}>Date *</Text>
        <TouchableOpacity style={s.datePickerBtn} onPress={() => setShowDatePicker(true)}>
          <Text style={s.datePickerBtnText}>📅 {dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</Text>
        </TouchableOpacity>

        <Text style={s.label}>Time *</Text>
        <TouchableOpacity style={s.datePickerBtn} onPress={() => setShowTimePicker(true)}>
          <Text style={s.datePickerBtnText}>🕐 {time}</Text>
        </TouchableOpacity>

      <Text style={s.label}>Location *</Text>
      <TextInput style={s.input} value={location} onChangeText={setLocation}
        placeholder="e.g. Colombo, Sri Lanka" placeholderTextColor={Colors.placeholder} />

      <Text style={s.label}>Ticket Price (LKR) *</Text>
      <TextInput style={s.input} value={ticketPrice} onChangeText={setTicketPrice}
        placeholder="e.g. 1500" placeholderTextColor={Colors.placeholder} keyboardType="numeric" />

      <Text style={s.label}>Total Seats *</Text>
      <TextInput style={s.input} value={totalSeats} onChangeText={setTotalSeats}
        placeholder="e.g. 200" placeholderTextColor={Colors.placeholder} keyboardType="numeric" />

      <SelectorRow label="Category" options={CATEGORIES} selected={category} onSelect={setCategory} />
      {existing && <SelectorRow label="Status" options={STATUSES} selected={status} onSelect={setStatus} />}

      <Text style={s.label}>Event Image</Text>
      <TouchableOpacity style={s.imagePicker} onPress={pickImage}>
        {image
          ? <Image source={{ uri: image.uri }} style={s.preview} />
          : <Text style={s.imagePickerText}>{existing?.image ? 'Change Image' : 'Tap to select image'}</Text>
        }
      </TouchableOpacity>

      {/* ── Vendor Picker ─────────────────────────────────────────────────── */}
      <View style={s.vendorBox}>
        <View style={s.vendorBoxHeader}>
          <Text style={s.vendorBoxTitle}>🤝 Assign Vendors</Text>
          {selectedVendors.length > 0 && (
            <View style={s.selectedBadge}>
              <Text style={s.selectedBadgeText}>{selectedVendors.length} selected</Text>
            </View>
          )}
        </View>
        <Text style={s.vendorBoxSub}>
          Attach active vendors as service providers for this event. They will be shown on the event page.
        </Text>

        {vendorsLoading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: Spacing.lg }} />
        ) : allVendors.length === 0 ? (
          <Text style={s.emptyVendors}>No active vendors found. Add vendors first.</Text>
        ) : (
          Object.entries(vendorsByCategory).map(([cat, vendors]) => (
            <View key={cat} style={s.vendorGroup}>
              <Text style={s.groupLabel}>{CAT_ICONS[cat] || '🛠️'}  {cat}</Text>
              {vendors.map(v => {
                const selected = selectedVendors.includes(v._id);
                return (
                  <TouchableOpacity
                    key={v._id}
                    style={[s.vendorRow, selected && s.vendorRowOn]}
                    onPress={() => toggleVendor(v._id)}
                    activeOpacity={0.8}
                  >
                    <View style={[s.checkbox, selected && s.checkboxOn]}>
                      {selected && <Text style={s.checkmark}>✓</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.vendorName}>{v.name}</Text>
                      <Text style={s.vendorMeta}>{v.phone}  ·  {v.email}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
        )}

        {selectedVendors.length > 0 && (
          <TouchableOpacity style={s.clearBtn} onPress={() => setSelectedVendors([])}>
            <Text style={s.clearBtnText}>✕  Clear all vendors</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={s.submitBtn} onPress={handleSubmit} disabled={loading}>
        {loading
          ? <ActivityIndicator color={Colors.white} />
          : <Text style={s.submitBtnText}>{existing ? 'Update Event' : 'Create Event'}</Text>
        }
      </TouchableOpacity>
    </ScrollView>

    {/* Date/Time Pickers - Outside ScrollView for proper display */}
    {showDatePicker && (
      <View style={s.pickerOverlay}>
        <View style={s.pickerModalContent}>
          <View style={s.pickerHeader}>
            <TouchableOpacity style={s.pickerHeaderBtnContainer} onPress={() => setShowDatePicker(false)}>
              <Text style={[s.pickerHeaderBtn, { color: Colors.error }]}>Cancel</Text>
            </TouchableOpacity>
            <View style={s.pickerPreviewContainer}>
              <Text style={s.pickerPreviewLabel}>Selected Date</Text>
              <Text style={s.pickerPreviewValue}>
                {dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
            </View>
            <TouchableOpacity style={s.pickerHeaderBtnContainer} onPress={() => setShowDatePicker(false)}>
              <Text style={[s.pickerHeaderBtn, { color: Colors.success, fontWeight: '700' }]}>Done</Text>
            </TouchableOpacity>
          </View>
          <View style={s.pickerContentWrapper}>
            <DateTimePicker
              value={dateObj}
              mode="date"
              minimumDate={new Date()}
              onChange={(e, d) => {
                if (d) setDateObj(d);
              }}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              textColor={Colors.dark}
            />
          </View>
        </View>
      </View>
    )}

    {showTimePicker && (
      <View style={s.pickerOverlay}>
        <View style={s.pickerModalContent}>
          <View style={s.pickerHeader}>
            <TouchableOpacity style={s.pickerHeaderBtnContainer} onPress={() => setShowTimePicker(false)}>
              <Text style={[s.pickerHeaderBtn, { color: Colors.error }]}>Cancel</Text>
            </TouchableOpacity>
            <View style={s.pickerPreviewContainer}>
              <Text style={s.pickerPreviewLabel}>Selected Time</Text>
              <Text style={s.pickerPreviewValue}>{time}</Text>
            </View>
            <TouchableOpacity style={s.pickerHeaderBtnContainer} onPress={() => setShowTimePicker(false)}>
              <Text style={[s.pickerHeaderBtn, { color: Colors.success, fontWeight: '700' }]}>Done</Text>
            </TouchableOpacity>
          </View>
          <View style={s.pickerContentWrapper}>
            <DateTimePicker
              value={new Date(`1970-01-01 ${time}`)}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(e, d) => {
                if (d) {
                  const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
                  setTime(timeStr);
                }
              }}
              textColor={Colors.dark}
            />
          </View>
        </View>
      </View>
    )}
  </View>
);
}

const s = StyleSheet.create({
  wrapper:          { flex: 1 },
  container:        { flex: 1, backgroundColor: Colors.lightGray },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xxl, marginTop: Spacing.sm },
  back:             { color: Colors.primary, fontSize: 16 },
  headerTitle:      { fontSize: 18, fontWeight: '700', color: Colors.dark },
  label:            { fontSize: 13, fontWeight: '600', color: Colors.textMid, marginBottom: Spacing.xs, marginTop: Spacing.xs },
  input:            { backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.lg, fontSize: 15, marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border, color: Colors.dark },
  textarea:         { height: 100, textAlignVertical: 'top' },
  datePickerBtn:    { backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  datePickerBtnText:{ fontSize: 15, color: Colors.dark, fontWeight: '500' },
  pickerOverlay:    { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'flex-end', zIndex: 1000 },
  pickerModalContent: { backgroundColor: Colors.white, paddingBottom: 0, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, paddingHorizontal: 0, ...Shadows.large },
  pickerContentWrapper: { maxHeight: 280, justifyContent: 'center' },
  pickerHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  pickerHeaderBtnContainer: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm },
  pickerHeaderBtn:  { fontSize: 15, fontWeight: '600', color: Colors.primary },
  pickerPreviewContainer: { alignItems: 'center', gap: 4 },
  pickerPreviewLabel: { fontSize: 12, color: Colors.textMid, fontWeight: '500' },
  pickerPreviewValue: { fontSize: 16, fontWeight: '700', color: Colors.dark },
  chip:             { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm },
  chipSelected:     { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText:         { color: Colors.textMid, fontSize: 13 },
  chipTextSelected: { color: Colors.white, fontWeight: '600' },
  imagePicker:      { backgroundColor: Colors.white, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed', height: 150, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xl },
  imagePickerText:  { color: Colors.placeholder, fontSize: 14 },
  preview:          { width: '100%', height: '100%', borderRadius: BorderRadius.md },
  submitBtn:        { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.lg, alignItems: 'center', marginBottom: Spacing.xxxl },
  submitBtnText:    { color: Colors.white, fontSize: 16, fontWeight: '700' },

  // Vendor box
  vendorBox:        { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.xl, borderWidth: 1, borderColor: Colors.border },
  vendorBoxHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.xs },
  vendorBoxTitle:   { fontSize: 15, fontWeight: '700', color: Colors.dark },
  vendorBoxSub:     { fontSize: 12, color: Colors.textMid, lineHeight: 18, marginBottom: Spacing.lg },
  selectedBadge:    { backgroundColor: Colors.primary + '20', borderRadius: BorderRadius.md, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs },
  selectedBadgeText:{ color: Colors.primary, fontSize: 11, fontWeight: '700' },
  emptyVendors:     { color: Colors.placeholder, fontSize: 13, textAlign: 'center', paddingVertical: Spacing.lg },

  vendorGroup:      { marginBottom: Spacing.lg },
  groupLabel:       { fontSize: 11, fontWeight: '700', color: Colors.textMid, marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.6 },
  vendorRow:        { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs, backgroundColor: Colors.lightGray },
  vendorRowOn:      { borderColor: Colors.primary, backgroundColor: Colors.primary + '10' },
  checkbox:         { width: 22, height: 22, borderRadius: BorderRadius.sm, borderWidth: 2, borderColor: Colors.border, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
  checkboxOn:       { borderColor: Colors.primary, backgroundColor: Colors.primary },
  checkmark:        { color: Colors.white, fontSize: 13, fontWeight: '700' },
  vendorName:       { fontSize: 14, fontWeight: '600', color: Colors.dark },
  vendorMeta:       { fontSize: 11, color: Colors.textMid, marginTop: Spacing.xs },
  clearBtn:         { marginTop: Spacing.xs, alignItems: 'center', paddingVertical: Spacing.sm },
  clearBtnText:     { color: Colors.error, fontSize: 13, fontWeight: '600' },
});
