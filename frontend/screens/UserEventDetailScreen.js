import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Image, TextInput, StatusBar,
} from 'react-native';
import { enrollEvent } from '../services/api';
import { BASE_URL } from '../config/constants';

const CATEGORY_COLOR = {
  Music: '#E91E8C', Tech: '#00BCD4', Sports: '#FF5722',
  Arts: '#9C27B0', Food: '#FF9800', Business: '#4CAF50',
  Wellness: '#00ACC1', Other: '#6C63FF',
};

const VENDOR_CAT_CONFIG = {
  Catering:      { icon: '🍽️', color: '#FF9800' },
  Photography:   { icon: '📷', color: '#E91E8C' },
  Decoration:    { icon: '🎨', color: '#9C27B0' },
  Sound:         { icon: '🔊', color: '#00BCD4' },
  Transport:     { icon: '🚌', color: '#4CAF50' },
  Beverages:     { icon: '🍷', color: '#F39C12' },
  Videography:   { icon: '🎥', color: '#9B59B6' },
  Florist:       { icon: '🌸', color: '#E84393' },
  Entertainment: { icon: '🎤', color: '#1ABC9C' },
  Lighting:      { icon: '💡', color: '#F1C40F' },
  Makeup:        { icon: '💄', color: '#E74C3C' },
  Venue:         { icon: '🏛️', color: '#34495E' },
  Invitations:   { icon: '📬', color: '#3498DB' },
  Catering_Bar:  { icon: '🍾', color: '#C0392B' },
  Other:         { icon: '🛠️', color: '#6C63FF' },
};

export default function UserEventDetailScreen({ route, navigation }) {
  if (!route?.params?.event) {
    return (
      <View style={s.errorContainer}>
        <Text style={s.errorText}>Event not found</Text>
      </View>
    );
  }
  
  const { event } = route.params;
  const cc = CATEGORY_COLOR[event?.category] || '#6C63FF';

  const [loading,         setLoading]         = useState(false);
  const [ticketCount,     setTicketCount]     = useState(1);
  const [contactEmail,    setContactEmail]    = useState('');
  const [contactPhone,    setContactPhone]    = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const MAX_TICKETS = Math.min(10, event?.totalSeats || 10);
  const total       = ticketCount * (event?.ticketPrice || 0);

  const handleEnroll = async () => {
    if (!contactEmail.trim()) { Alert.alert('Required', 'Please enter your contact email'); return; }
    if (!/\S+@\S+\.\S+/.test(contactEmail)) { Alert.alert('Invalid Email', 'Please enter a valid email address'); return; }

    Alert.alert(
      'Confirm Enrollment',
      `Enroll for "${event?.title || 'Event'}"?\n\n${ticketCount} ticket(s)  ×  LKR ${event?.ticketPrice || 0}\n` +
      `─────────────────\nTotal  LKR ${total.toLocaleString()}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Enroll',
          onPress: async () => {
            try {
              setLoading(true);
              await enrollEvent({
                eventId:         event?._id || '',
                tickets:         ticketCount,
                contactEmail:    contactEmail.trim(),
                contactPhone:    contactPhone.trim(),
                specialRequests: specialRequests.trim(),
              });
              Alert.alert(
                '🎉 Enrolled!',
                `You're registered for "${event?.title || 'Event'}".\n${ticketCount} ticket(s)  ·  LKR ${total.toLocaleString()}`,
                [
                  { text: 'My Tickets', onPress: () => navigation.navigate('MyTickets') },
                  { text: 'Done',       onPress: () => navigation.goBack() },
                ]
              );
            } catch (err) {
              Alert.alert('Enrollment Failed', err.response?.data?.message || 'Something went wrong');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  // Group vendors by category
  const vendors = event.vendors || [];
  const vendorsByCategory = vendors.reduce((acc, v) => {
    const cat = v.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(v);
    return acc;
  }, {});

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero ── */}
        <View style={s.heroWrap}>
          {event.image ? (
            <Image source={{ uri: `${BASE_URL}${event.image}` }} style={s.heroImg} resizeMode="cover" />
          ) : (
            <View style={[s.heroPlaceholder, { backgroundColor: cc + '33' }]}>
              <Text style={{ fontSize: 60 }}>🎪</Text>
            </View>
          )}
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backBtnText}>←</Text>
          </TouchableOpacity>
          <View style={[s.catBadge, { backgroundColor: cc }]}>
            <Text style={s.catBadgeText}>{event.category}</Text>
          </View>
        </View>

        <View style={s.content}>

          {/* Title */}
          <Text style={s.title}>{event.title}</Text>

          {/* Info chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipsRow}>
            {[
              { icon: '📅', label: new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) },
              { icon: '🕐', label: event.time },
              { icon: '📍', label: event.location },
              { icon: '💺', label: `${event.totalSeats} seats` },
            ].map((c, i) => (
              <View key={i} style={s.chip}>
                <Text style={s.chipIcon}>{c.icon}</Text>
                <Text style={s.chipLabel}>{c.label}</Text>
              </View>
            ))}
          </ScrollView>

          {/* About */}
          <Text style={s.secTitle}>About This Event</Text>
          <Text style={s.description}>{event.description}</Text>

          {/* ── Vendors section ── */}
          {vendors.length > 0 && (
            <View style={s.vendorsSection}>
              <Text style={s.secTitle}>Service Providers</Text>
              <Text style={s.vendorsSub}>
                These vendors are officially partnered with this event.
              </Text>

              {Object.entries(vendorsByCategory).map(([cat, catVendors]) => {
                const cfg = VENDOR_CAT_CONFIG[cat] || VENDOR_CAT_CONFIG.Other;
                return (
                  <View key={cat} style={s.vendorGroup}>
                    {/* Category header */}
                    <View style={[s.vendorGroupHeader, { backgroundColor: cfg.color + '15' }]}>
                      <Text style={s.vendorGroupIcon}>{cfg.icon}</Text>
                      <Text style={[s.vendorGroupLabel, { color: cfg.color }]}>{cat}</Text>
                      <View style={[s.vendorCountBadge, { backgroundColor: cfg.color + '25' }]}>
                        <Text style={[s.vendorCountText, { color: cfg.color }]}>{catVendors.length}</Text>
                      </View>
                    </View>

                     {/* Vendor cards - Compact view for event browsing */}
                     {catVendors.map(v => (
                       <TouchableOpacity key={v._id} style={s.vendorCard} activeOpacity={0.7}>
                         <View style={s.vendorCardContent}>
                           <Text style={s.vendorName}>{v.name}</Text>
                           <View style={s.vendorCardMeta}>
                             {v.phone && (
                               <TouchableOpacity style={s.vendorContactBtn} onPress={() => Alert.alert('Contact', `📞 ${v.phone}`)}>
                                 <Text style={s.vendorContactBtnText}>📞</Text>
                               </TouchableOpacity>
                             )}
                             {v.email && (
                               <TouchableOpacity style={s.vendorContactBtn} onPress={() => Alert.alert('Contact', `✉️ ${v.email}`)}>
                                 <Text style={s.vendorContactBtnText}>✉️</Text>
                               </TouchableOpacity>
                             )}
                           </View>
                         </View>
                         <View style={[s.vendorCatBadge, { backgroundColor: cfg.color + '22' }]}>
                           <Text style={[s.vendorCatBadgeText, { color: cfg.color }]}>{cfg.icon}</Text>
                         </View>
                       </TouchableOpacity>
                     ))}
                  </View>
                );
              })}
            </View>
          )}

          {/* ── Ticket selector ── */}
          <View style={s.ticketBox}>
            <View style={s.ticketBoxTop}>
              <Text style={s.ticketBoxTitle}>Select Tickets</Text>
              <Text style={s.ticketBoxPrice}>LKR {event?.ticketPrice || 0} / ticket</Text>
            </View>

            <Text style={s.pickLabel}>NUMBER OF SEATS</Text>
            <View style={s.pickRow}>
              <TouchableOpacity
                style={[s.seatBtn, ticketCount <= 1 && s.seatBtnOff]}
                onPress={() => setTicketCount(c => Math.max(1, c - 1))}
                disabled={ticketCount <= 1}
              >
                <Text style={s.seatBtnText}>−</Text>
              </TouchableOpacity>
              <View style={s.seatCountWrap}>
                <Text style={[s.seatCountNum, { color: cc }]}>{ticketCount}</Text>
                <Text style={s.seatCountSub}>seat{ticketCount !== 1 ? 's' : ''}</Text>
              </View>
              <TouchableOpacity
                style={[s.seatBtn, ticketCount >= MAX_TICKETS && s.seatBtnOff]}
                onPress={() => setTicketCount(c => Math.min(MAX_TICKETS, c + 1))}
                disabled={ticketCount >= MAX_TICKETS}
              >
                <Text style={s.seatBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={s.seatDotsRow}>
              {Array.from({ length: MAX_TICKETS }).map((_, i) => (
                <View key={i} style={[s.seatDot, i < ticketCount && { backgroundColor: cc }]} />
              ))}
            </View>

            <View style={s.priceBreak}>
              <View style={s.priceRow}>
                <Text style={s.priceLabel}>LKR {event?.ticketPrice || 0} × {ticketCount}</Text>
                <Text style={s.priceVal}>LKR {((event?.ticketPrice || 0) * ticketCount).toLocaleString()}</Text>
              </View>
              <View style={s.priceDivider} />
              <View style={s.priceRow}>
                <Text style={s.priceTotalLabel}>Total</Text>
                <Text style={[s.priceTotalVal, { color: cc }]}>LKR {total.toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* ── Contact form ── */}
          <View style={s.formBox}>
            <Text style={s.secTitle}>Contact Details</Text>
            <Text style={s.inputLabel}>Email Address <Text style={s.req}>*</Text></Text>
            <TextInput style={s.input} value={contactEmail} onChangeText={setContactEmail}
              placeholder="your@email.com" placeholderTextColor="#B0AAC8"
              keyboardType="email-address" autoCapitalize="none" />
            <Text style={s.inputLabel}>Phone <Text style={s.opt}>(optional)</Text></Text>
            <TextInput style={s.input} value={contactPhone} onChangeText={setContactPhone}
              placeholder="07X XXX XXXX" placeholderTextColor="#B0AAC8" keyboardType="phone-pad" />
            <Text style={s.inputLabel}>Special Requests <Text style={s.opt}>(optional)</Text></Text>
            <TextInput style={[s.input, s.textArea]} value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="Dietary needs, accessibility requirements..."
              placeholderTextColor="#B0AAC8" multiline numberOfLines={3} />
          </View>

          {/* ── Enroll CTA ── */}
          <TouchableOpacity
            style={[s.enrollBtn, { backgroundColor: cc }, loading && { opacity: 0.7 }]}
            onPress={handleEnroll}
            disabled={loading}
            activeOpacity={0.88}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={s.enrollBtnText}>Enroll  ·  LKR {total.toLocaleString()}</Text>
                <Text style={s.enrollBtnSub}>{ticketCount} ticket{ticketCount !== 1 ? 's' : ''}</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:              { flex: 1, backgroundColor: '#F4F3FF' },

  heroWrap:          { position: 'relative', height: 260 },
  heroImg:           { width: '100%', height: 260 },
  heroPlaceholder:   { width: '100%', height: 260, justifyContent: 'center', alignItems: 'center' },
  backBtn:           { position: 'absolute', top: 52, left: 16, backgroundColor: 'rgba(0,0,0,0.45)',
                       width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  backBtnText:       { color: '#fff', fontSize: 18, fontWeight: '700', lineHeight: 22 },
  catBadge:          { position: 'absolute', bottom: 14, left: 16, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  catBadgeText:      { color: '#fff', fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },

  content:           { padding: 20, paddingTop: 18 },
  title:             { fontSize: 24, fontWeight: '800', color: '#1A1040', lineHeight: 31, marginBottom: 14, letterSpacing: -0.4 },

  chipsRow:          { marginBottom: 20 },
  chip:              { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff',
                       borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9, marginRight: 8,
                       elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  chipIcon:          { fontSize: 13 },
  chipLabel:         { fontSize: 12, fontWeight: '600', color: '#4A4063' },

  secTitle:          { fontSize: 16, fontWeight: '700', color: '#1A1040', marginBottom: 8, letterSpacing: -0.2 },
  description:       { fontSize: 14, color: '#7B7490', lineHeight: 22, marginBottom: 24 },

  // Vendors - Compact Cards
  vendorsSection:    { marginBottom: 24 },
  vendorsSub:        { fontSize: 13, color: '#7B7490', marginBottom: 14, lineHeight: 19 },
  vendorGroup:       { marginBottom: 14 },
  vendorGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 10,
                       paddingHorizontal: 12, paddingVertical: 9, marginBottom: 8 },
  vendorGroupIcon:   { fontSize: 16 },
  vendorGroupLabel:  { fontSize: 13, fontWeight: '700', flex: 1, letterSpacing: 0.2 },
  vendorCountBadge:  { borderRadius: 12, width: 22, height: 22, justifyContent: 'center', alignItems: 'center' },
  vendorCountText:   { fontSize: 11, fontWeight: '700' },

  vendorCard:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                       backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8,
                       elevation: 2, shadowColor: '#6C63FF', shadowOpacity: 0.07,
                       shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  vendorCardContent: { flex: 1 },
  vendorName:        { fontSize: 14, fontWeight: '700', color: '#1A1040', marginBottom: 6 },
  vendorCardMeta:    { flexDirection: 'row', gap: 8 },
  vendorContactBtn:  { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F4F3FF',
                       justifyContent: 'center', alignItems: 'center', minWidth: 40 },
  vendorContactBtnText: { fontSize: 14, fontWeight: '600' },
  vendorCatBadge:    { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, justifyContent: 'center', alignItems: 'center',
                       minWidth: 50 },
  vendorCatBadgeText: { fontSize: 18 },

  // Ticket box
  ticketBox:         { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 14,
                       elevation: 3, shadowColor: '#6C63FF', shadowOpacity: 0.09, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
  ticketBoxTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  ticketBoxTitle:    { fontSize: 15, fontWeight: '700', color: '#1A1040' },
  ticketBoxPrice:    { fontSize: 12, color: '#7B7490' },
  pickLabel:         { fontSize: 10, fontWeight: '700', color: '#7B7490', textAlign: 'center', letterSpacing: 0.8, marginBottom: 12, textTransform: 'uppercase' },
  pickRow:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28, marginBottom: 14 },
  seatBtn:           { width: 46, height: 46, borderRadius: 23, backgroundColor: '#1A1040', justifyContent: 'center', alignItems: 'center' },
  seatBtnOff:        { backgroundColor: '#E0DEFF' },
  seatBtnText:       { color: '#fff', fontSize: 22, fontWeight: '700', lineHeight: 28 },
  seatCountWrap:     { alignItems: 'center' },
  seatCountNum:      { fontSize: 40, fontWeight: '800', lineHeight: 46, letterSpacing: -1 },
  seatCountSub:      { fontSize: 11, color: '#7B7490', marginTop: -2 },
  seatDotsRow:       { flexDirection: 'row', gap: 5, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 14 },
  seatDot:           { width: 18, height: 8, borderRadius: 4, backgroundColor: '#E0DEFF' },

  priceBreak:        { backgroundColor: '#F4F3FF', borderRadius: 12, padding: 14 },
  priceRow:          { flexDirection: 'row', justifyContent: 'space-between' },
  priceLabel:        { fontSize: 13, color: '#7B7490' },
  priceVal:          { fontSize: 13, fontWeight: '600', color: '#1A1040' },
  priceDivider:      { height: 1, backgroundColor: '#E0DEFF', marginVertical: 8 },
  priceTotalLabel:   { fontSize: 14, fontWeight: '700', color: '#1A1040' },
  priceTotalVal:     { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },

  // Form
  formBox:           { backgroundColor: '#fff', borderRadius: 18, padding: 18, marginBottom: 14,
                       elevation: 2, shadowColor: '#6C63FF', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  inputLabel:        { fontSize: 13, fontWeight: '600', color: '#4A4063', marginBottom: 7 },
  req:               { color: '#E91E8C' },
  opt:               { color: '#B0AAC8', fontWeight: '400' },
  input:             { backgroundColor: '#F4F3FF', borderRadius: 11, padding: 13, fontSize: 14,
                       borderWidth: 1.5, borderColor: '#E0DEFF', color: '#1A1040', marginBottom: 13 },
  textArea:          { height: 84, textAlignVertical: 'top' },

  enrollBtn:         { borderRadius: 16, padding: 18, alignItems: 'center',
                       elevation: 5, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
  enrollBtnText:     { color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  enrollBtnSub:      { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 3 },

  errorContainer:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F3FF' },
  errorText:         { fontSize: 16, color: '#E91E8C', fontWeight: '600' },
});
