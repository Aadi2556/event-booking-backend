import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, RefreshControl, Image,
  TextInput, Animated, StatusBar,
} from 'react-native';
import { getUserEvents } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL, Colors, Spacing, BorderRadius, Shadows } from '../config/constants';
import { getEventCategoryColor } from '../utils/styleHelpers';

const FILTERS = ['Music', 'Sports', 'Tech', 'Arts', 'Food', 'Business', 'Wellness', 'Other'];

export default function UserEventListScreen({ navigation }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [activeFilter, setActiveFilter] = useState(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const fetchEvents = async () => {
    try {
      const res = await getUserEvents();
      setEvents(res.data);
      setFiltered(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load events');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchEvents(); }, []));

  const handleSearch = (text) => {
    setSearch(text);
    if (!text) setFiltered(events);
    else setFiltered(events.filter(e =>
      e.title.toLowerCase().includes(text.toLowerCase()) ||
      e.location.toLowerCase().includes(text.toLowerCase())
    ));
  };

  const handleFilter = (filter) => {
    setActiveFilter(filter);
    if (!filter) setFiltered(events);
    else setFiltered(events.filter(e => e.category === filter));
  };

  const renderItem = ({ item }) => {
    const cc = getEventCategoryColor(item.category);
    return (
      <Animated.View style={{ opacity: fadeAnim }}>
        <TouchableOpacity
          style={s.card}
          onPress={() => navigation.navigate('UserEventDetail', { event: item })}
          activeOpacity={0.92}
        >
          {/* Image */}
          {item.image ? (
            <Image source={{ uri: `${BASE_URL}${item.image}` }} style={s.cardImg} resizeMode="cover" />
          ) : (
            <View style={[s.cardImgPlaceholder, { backgroundColor: cc + '22' }]}>
              <Text style={{ fontSize: 40 }}>🎪</Text>
            </View>
          )}

          {/* Category badge over image */}
          <View style={[s.categoryBadge, { backgroundColor: cc }]}>
            <Text style={s.categoryBadgeText}>{item.category || 'Event'}</Text>
          </View>

          {/* Price badge */}
          <View style={s.priceBadge}>
            <Text style={s.priceBadgeText}>LKR {item.ticketPrice}</Text>
          </View>

          {/* Body */}
          <View style={s.cardBody}>
            <Text style={s.cardTitle} numberOfLines={2}>{item.title}</Text>
            <View style={s.metaRow}>
              <Text style={s.metaText}>📅 {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
              <Text style={s.metaDot}>·</Text>
              <Text style={s.metaText}>🕐 {item.time}</Text>
            </View>
            <Text style={s.metaText} numberOfLines={1}>📍 {item.location}</Text>
            <View style={s.cardFooter}>
              <View style={s.seatsRow}>
                <View style={s.seatDot} />
                <Text style={s.seatsText}>{item.totalSeats} seats left</Text>
              </View>
              <TouchableOpacity
                style={[s.enrollBtn, { backgroundColor: cc }]}
                onPress={() => navigation.navigate('UserEventDetail', { event: item })}
              >
                <Text style={s.enrollBtnText}>View & Enroll</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (loading) return (
    <View style={s.loadingWrap}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={s.loadingText}>Loading events...</Text>
    </View>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />

      {/* ─── Header ─── */}
      <View style={s.header}>
        <View style={s.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Text style={s.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Browse Events</Text>
          <Text style={s.eventCount}>{filtered.length} events</Text>
        </View>

        {/* Search */}
        <View style={s.searchWrap}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.searchInput}
            placeholder="Search events or locations..."
            placeholderTextColor="rgba(255,255,255,0.45)"
            value={search}
            onChangeText={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ─── Filter Chips ─── */}
      <View style={s.filterWrap}>
        <FlatList
          data={FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={f => f}
          contentContainerStyle={{ paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingVertical: 10 }}
          renderItem={({ item: f }) => {
            const active = activeFilter === f;
            const cc = getEventCategoryColor(f);
            return (
              <TouchableOpacity
                style={[s.filterChip, active && { backgroundColor: cc, borderColor: cc }]}
                onPress={() => handleFilter(f)}
              >
                <Text style={[s.filterChipText, active && s.filterChipTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* ─── Event List ─── */}
      <FlatList
        data={filtered}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            colors={[Colors.primary]}
            onRefresh={() => { setRefreshing(true); fetchEvents(); }}
          />
        }
        ListEmptyComponent={
          <View style={s.emptyWrap}>
            <Text style={s.emptyIcon}>🔍</Text>
            <Text style={s.emptyTitle}>No events found</Text>
            <Text style={s.emptySub}>Try adjusting your search or filters</Text>
            <TouchableOpacity style={s.emptyBtn} onPress={() => { handleSearch(''); handleFilter(null); }}>
              <Text style={s.emptyBtnText}>Clear Filters</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root:            { flex: 1, backgroundColor: Colors.lightBg },
  loadingWrap:     { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.lightBg, gap: 12 },
  loadingText:     { color: Colors.textMid, fontSize: 14 },

  header:          { backgroundColor: Colors.dark, paddingTop: 52, paddingBottom: 14, paddingHorizontal: Spacing.lg },
  headerTop:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  backBtn:         { paddingVertical: 4, paddingRight: 12 },
  backText:        { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '500' },
  headerTitle:     { color: Colors.white, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  eventCount:      { color: 'rgba(255,255,255,0.5)', fontSize: 12 },

  searchWrap:      { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)',
                     borderRadius: BorderRadius.lg, paddingHorizontal: 14, paddingVertical: 11, gap: 10 },
  searchIcon:      { fontSize: 15 },
  searchInput:     { flex: 1, color: Colors.white, fontSize: 14, fontWeight: '400' },

  filterWrap:      { backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  filterChip:      { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.white },
  filterChipText:  { fontSize: 13, fontWeight: '600', color: Colors.textMid },
  filterChipTextActive: { color: Colors.white },

  card:            { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, overflow: 'hidden',
                     elevation: 4, shadowColor: Colors.primary, shadowOpacity: 0.10, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  cardImg:         { width: '100%', height: 180 },
  cardImgPlaceholder:{ width: '100%', height: 180, justifyContent: 'center', alignItems: 'center' },

  categoryBadge:   { position: 'absolute', top: 14, left: 14, borderRadius: 20,
                     paddingHorizontal: 12, paddingVertical: 5 },
  categoryBadgeText:{ color: Colors.white, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },

  priceBadge:      { position: 'absolute', top: 14, right: 14, backgroundColor: 'rgba(0,0,0,0.55)',
                     borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  priceBadgeText:  { color: Colors.white, fontSize: 12, fontWeight: '700' },

  cardBody:        { padding: Spacing.lg },
  cardTitle:       { fontSize: 17, fontWeight: '700', color: Colors.dark, marginBottom: 8, lineHeight: 23 },
  metaRow:         { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  metaText:        { fontSize: 12, color: Colors.textMid, fontWeight: '500' },
  metaDot:         { color: '#C4BFDF', fontSize: 14 },

  cardFooter:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  seatsRow:        { flexDirection: 'row', alignItems: 'center', gap: 6 },
  seatDot:         { width: 7, height: 7, borderRadius: 4, backgroundColor: '#22C55E' },
  seatsText:       { fontSize: 12, color: Colors.textMid, fontWeight: '500' },
  enrollBtn:       { borderRadius: 24, paddingHorizontal: 18, paddingVertical: 9 },
  enrollBtnText:   { color: Colors.white, fontWeight: '700', fontSize: 13 },

  emptyWrap:       { alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
  emptyIcon:       { fontSize: 52, marginBottom: 14 },
  emptyTitle:      { fontSize: 18, fontWeight: '700', color: Colors.dark, marginBottom: 6 },
  emptySub:        { fontSize: 14, color: Colors.textMid, textAlign: 'center', lineHeight: 20, marginBottom: 22 },
  emptyBtn:        { backgroundColor: Colors.primary, borderRadius: 24, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText:    { color: Colors.white, fontWeight: '700', fontSize: 14 },
});
