import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, RefreshControl, Image
} from 'react-native';
import { getAllEvents, deleteEvent } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL, Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

export default function EventListScreen({ navigation }) {
  const [events,     setEvents]     = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEvents = async () => {
    try {
      const res = await getAllEvents();
      setEvents(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load events');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchEvents(); }, []));

  const handleDelete = (id) => {
    Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteEvent(id);
            setEvents(prev => prev.filter(e => e._id !== id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete event');
          }
        }
      }
    ]);
  };

  const statusColor = (status) => {
    if (status === 'Active')    return Colors.status.Active;
    if (status === 'Cancelled') return Colors.status.Cancelled;
    return Colors.textMid;
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* Event Image */}
      {item.image ? (
        <Image
          source={{ uri: `${BASE_URL}${item.image}` }}
          style={styles.cardImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.cardImagePlaceholder}>
          <Text style={styles.placeholderText}>No Image</Text>
        </View>
      )}

      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSub}>{item.location}  •  {new Date(item.date).toDateString()}</Text>
            <Text style={styles.cardSub}>LKR {item.ticketPrice}  •  {item.totalSeats} seats</Text>
            <Text style={styles.cardCategory}>{item.category}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: statusColor(item.status) + '22' }]}>
            <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => navigation.navigate('EventForm', { event: item })}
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
        <Text style={styles.headerTitle}>Events</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('EventForm', { event: null })}
        >
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.xxxl }}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchEvents(); }}
          />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>🎪</Text>
            <Text style={styles.emptyText}>No events yet</Text>
            <Text style={styles.emptySubtext}>Tap + Add Event to create one</Text>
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
  cardCategory:         { fontSize: 12, color: Colors.primary, fontWeight: '600', marginTop: Spacing.sm },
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