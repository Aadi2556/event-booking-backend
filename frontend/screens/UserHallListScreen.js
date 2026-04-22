import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
  Image, Alert, StatusBar
} from 'react-native';
import { getUserHalls } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL, Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

export default function UserHallListScreen({ navigation }) {
  const [halls,      setHalls]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHalls = async () => {
    try {
      const res = await getUserHalls();
      setHalls(res.data);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not load halls');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchHalls(); }, []));

  const typeColor = (type) => {
    const map = {
      Indoor: '#6c5ce7', Outdoor: '#00b894', Rooftop: '#0984e3',
      Banquet: '#e17055', Conference: '#fdcb6e', Other: '#636e72',
    };
    return map[type] || '#636e72';
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.image ? (
        <Image source={{ uri: `${BASE_URL}${item.image}` }} style={styles.cardImage} resizeMode="cover" />
      ) : (
        <View style={styles.cardImagePlaceholder}>
          <Text style={styles.placeholderText}>🏛️</Text>
        </View>
      )}

      {/* Hall type pill on top of image */}
      <View style={[styles.typePill, { backgroundColor: typeColor(item.hallType) }]}>
        <Text style={styles.typePillText}>{item.hallType}</Text>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardSub}>📍 {item.location}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>👥 {item.capacity} guests</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>💰 LKR {item.pricePerDay}/day</Text>
          </View>
        </View>

        {item.facilities ? (
          <Text style={styles.facilities}>✅ {item.facilities}</Text>
        ) : null}

        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => navigation.navigate('UserHallBooking', { hall: item })}
        >
          <Text style={styles.bookBtnText}>Book This Hall →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#00b894" />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book a Hall</Text>
        <Text style={styles.hallCount}>{halls.length} hall{halls.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={halls}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg }}
        refreshControl={
          <RefreshControl refreshing={refreshing} colors={[Colors.primary]} onRefresh={() => { setRefreshing(true); fetchHalls(); }} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>🏛️</Text>
            <Text style={styles.emptyText}>No halls available right now.</Text>
            <Text style={styles.emptySubText}>Check back soon!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: Colors.lightBg },
  center:               { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  header:               { backgroundColor: Colors.dark, paddingTop: 52, paddingBottom: 14, paddingHorizontal: Spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn:              { paddingVertical: 4, paddingRight: 12 },
  backText:             { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '500' },
  headerTitle:          { color: Colors.white, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  hallCount:            { color: 'rgba(255,255,255,0.5)', fontSize: 12 },
  card:                 { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, overflow: 'hidden', elevation: 4, shadowColor: Colors.primary, shadowOpacity: 0.10, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  cardImage:            { width: '100%', height: 170 },
  cardImagePlaceholder: { width: '100%', height: 170, backgroundColor: '#dfe6e9', justifyContent: 'center', alignItems: 'center' },
  placeholderText:      { fontSize: 40 },
  typePill:             { position: 'absolute', top: 12, right: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  typePillText:         { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardBody:             { padding: Spacing.lg },
  cardTitle:            { fontSize: 17, fontWeight: '700', color: Colors.dark, marginBottom: 4 },
  cardSub:              { fontSize: 13, color: Colors.textMid, marginBottom: 10 },
  metaRow:              { flexDirection: 'row', gap: 8, marginBottom: 8 },
  metaChip:             { backgroundColor: '#f0f0f0', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  metaChipText:         { fontSize: 12, color: Colors.dark, fontWeight: '500' },
  facilities:           { fontSize: 12, color: Colors.primary, marginBottom: 14 },
  bookBtn:              { backgroundColor: Colors.primary, borderRadius: 24, padding: 13, alignItems: 'center' },
  bookBtnText:          { color: Colors.white, fontSize: 14, fontWeight: '700' },
  emptyIcon:            { fontSize: 50, marginBottom: 12 },
  emptyText:            { fontSize: 16, fontWeight: '600', color: Colors.textMid },
  emptySubText:         { fontSize: 13, color: Colors.textLight, marginTop: 4 },
});