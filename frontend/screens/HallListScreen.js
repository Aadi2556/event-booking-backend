import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, RefreshControl, Image
} from 'react-native';
import { getAllHalls, deleteHall } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL, Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

export default function HallListScreen({ navigation }) {
  const [halls,      setHalls]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHalls = async () => {
    try {
      const res = await getAllHalls();
      setHalls(res.data);
    } catch (err) {
      // Show the REAL error instead of generic message
      const msg = err.response?.data?.message || err.message || 'Unknown error';
      const status = err.response?.status || 'No status';
      Alert.alert('Error', `Status: ${status}\nMessage: ${msg}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchHalls(); }, []));

  const handleDelete = (id) => {
    Alert.alert('Delete Hall', 'Are you sure you want to delete this hall?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteHall(id);
            setHalls(prev => prev.filter(h => h._id !== id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete hall');
          }
        }
      }
    ]);
  };

  const statusColor = (status) => {
    if (status === 'Available')   return Colors.status.Available;
    if (status === 'Booked')      return Colors.status.Booked;
    if (status === 'Maintenance') return Colors.status.Maintenance;
    return Colors.textMid;
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.image ? (
        <Image source={{ uri: `${BASE_URL}${item.image}` }} style={styles.cardImage} resizeMode="cover" />
      ) : (
        <View style={styles.cardImagePlaceholder}>
          <Text style={styles.placeholderText}>No Image</Text>
        </View>
      )}

      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSub}>{item.location}  •  Capacity: {item.capacity}</Text>
            <Text style={styles.cardSub}>LKR {item.pricePerDay}/day</Text>
            {item.facilities ? <Text style={styles.cardFacilities}>{item.facilities}</Text> : null}
            <Text style={styles.cardType}>{item.hallType}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: statusColor(item.status) + '22' }]}>
            <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => navigation.navigate('HallForm', { hall: item })}
          >
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDelete(item._id)}
          >
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Event Halls</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('HallForm', { hall: null })}
        >
          <Text style={styles.addBtnText}>+ Add Hall</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={halls}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.xxxl }}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchHalls(); }} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>🏛️</Text>
            <Text style={styles.emptyText}>No halls yet</Text>
            <Text style={styles.emptySubtext}>Tap + Add Hall to create one</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: Colors.lightGray },
  center:               { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  header:               { backgroundColor: Colors.dark, padding: Spacing.xl, paddingTop: 50, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...Shadows.medium },
   backBtn:              { color: Colors.white, fontSize: 16, fontWeight: '600' },
   headerTitle:          { color: Colors.white, fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center' },
   addBtn:               { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, minHeight: 44, justifyContent: 'center' },
   addBtnText:           { color: Colors.white, fontWeight: '600', fontSize: 14 },
  card:                 { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, marginBottom: Spacing.lg, overflow: 'hidden', ...Shadows.medium },
  cardImage:            { width: '100%', height: 160 },
  cardImagePlaceholder: { width: '100%', height: 160, backgroundColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  placeholderText:      { color: Colors.textLight, fontSize: 14 },
  cardBody:             { padding: Spacing.lg },
  cardTop:              { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  cardTitle:            { fontSize: 16, fontWeight: '700', color: Colors.textDark, marginBottom: Spacing.xs },
  cardSub:              { fontSize: 13, color: Colors.textMid, marginTop: Spacing.xs },
  cardFacilities:       { fontSize: 12, color: Colors.success, marginTop: Spacing.sm, fontWeight: '500' },
  cardType:             { fontSize: 12, color: Colors.primary, fontWeight: '600', marginTop: Spacing.sm },
  badge:                { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.pill, alignSelf: 'flex-start' },
  badgeText:            { fontSize: 12, fontWeight: '700' },
  cardActions:          { flexDirection: 'row', gap: Spacing.sm },
  actionBtn:            { flex: 1, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  editBtn:              { backgroundColor: Colors.primary + '22', borderWidth: 1, borderColor: Colors.primary },
  editBtnText:          { color: Colors.primary, fontWeight: '700', fontSize: 14 },
  deleteBtn:            { backgroundColor: Colors.error + '22', borderWidth: 1, borderColor: Colors.error },
  deleteBtnText:        { color: Colors.error, fontWeight: '700', fontSize: 14 },
  emptyIcon:            { fontSize: 48, marginBottom: Spacing.lg },
  emptyText:            { color: Colors.textDark, textAlign: 'center', fontSize: 16, fontWeight: '700', marginBottom: Spacing.sm },
  emptySubtext:         { color: Colors.textMid, textAlign: 'center', fontSize: 14 },
});