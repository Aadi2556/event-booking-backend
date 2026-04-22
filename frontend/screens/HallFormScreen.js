import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator, Image, StatusBar
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { createHall, updateHall } from '../services/api';
import { Colors, Spacing, BorderRadius, Shadows } from '../config/constants';

const HALL_TYPES = ['Indoor', 'Outdoor', 'Rooftop', 'Banquet', 'Conference', 'Other'];
const STATUSES   = ['Available', 'Booked', 'Maintenance'];

export default function HallFormScreen({ route, navigation }) {
  const existing = route.params?.hall;

  const [name,        setName]        = useState(existing?.name        || '');
  const [location,    setLocation]    = useState(existing?.location    || '');
  const [capacity,    setCapacity]    = useState(existing?.capacity?.toString()    || '');
  const [pricePerDay, setPricePerDay] = useState(existing?.pricePerDay?.toString() || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [facilities,  setFacilities]  = useState(existing?.facilities  || '');
  const [hallType,    setHallType]    = useState(existing?.hallType    || 'Indoor');
  const [status,      setStatus]      = useState(existing?.status      || 'Available');
  const [image,       setImage]       = useState(null);
  const [loading,     setLoading]     = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photo library');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!name || !location || !capacity || !pricePerDay || !description || !hallType) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name',        name);
      formData.append('location',    location);
      formData.append('capacity',    capacity);
      formData.append('pricePerDay', pricePerDay);
      formData.append('description', description);
      formData.append('facilities',  facilities);
      formData.append('hallType',    hallType);
      formData.append('status',      status);

      if (image) {
        formData.append('image', {
          uri:  image.uri,
          type: 'image/jpeg',
          name: 'hall-image.jpg',
        });
      }

      if (existing) {
        await updateHall(existing._id, formData);
        Alert.alert('Success', 'Hall updated!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        await createHall(formData);
        Alert.alert('Success', 'Hall created!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const SelectorRow = ({ label, options, selected, onSelect }) => (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {options.map(opt => (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, selected === opt && styles.chipSelected]}
            onPress={() => onSelect(opt)}
          >
            <Text style={[styles.chipText, selected === opt && styles.chipTextSelected]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      <ScrollView style={styles.container} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.xxxl }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{existing ? 'Edit Hall' : 'Add Hall'}</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Core Fields Section */}
        <Text style={styles.sectionTitle}>📍 Hall Information</Text>

        <Text style={styles.label}>Hall Name <Text style={styles.required}>*</Text></Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Grand Ballroom" placeholderTextColor={Colors.textLight} />

        <Text style={styles.label}>Location <Text style={styles.required}>*</Text></Text>
        <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="e.g. Colombo, Sri Lanka" placeholderTextColor={Colors.textLight} />

        <Text style={styles.label}>Capacity (persons) <Text style={styles.required}>*</Text></Text>
        <TextInput style={styles.input} value={capacity} onChangeText={setCapacity} placeholder="e.g. 500" placeholderTextColor={Colors.textLight} keyboardType="numeric" />

        <Text style={styles.sectionTitle}>💰 Pricing & Details</Text>

        <Text style={styles.label}>Price Per Day (LKR) <Text style={styles.required}>*</Text></Text>
        <TextInput style={styles.input} value={pricePerDay} onChangeText={setPricePerDay} placeholder="e.g. 50000" placeholderTextColor={Colors.textLight} keyboardType="numeric" />

        <Text style={styles.label}>Description <Text style={styles.required}>*</Text></Text>
        <TextInput style={[styles.input, styles.textarea]} value={description} onChangeText={setDescription} placeholder="Describe the hall, ambiance, history..." placeholderTextColor={Colors.textLight} multiline numberOfLines={4} />

        <Text style={styles.label}>Facilities <Text style={styles.optional}>(optional)</Text></Text>
        <TextInput style={styles.input} value={facilities} onChangeText={setFacilities} placeholder="e.g. AC, Parking, WiFi, Stage, Lighting" placeholderTextColor={Colors.textLight} />

        {/* Selectors */}
        <Text style={styles.sectionTitle}>⚙️ Hall Settings</Text>

        <SelectorRow label="Hall Type *" options={HALL_TYPES} selected={hallType} onSelect={setHallType} />
        {existing && <SelectorRow label="Status" options={STATUSES} selected={status} onSelect={setStatus} />}

        {/* Image Picker */}
        <Text style={styles.sectionTitle}>🖼️ Hall Image</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image
            ? <Image source={{ uri: image.uri }} style={styles.preview} />
            : (
              <View style={styles.imagePickerContent}>
                <Text style={styles.imagePickerIcon}>📷</Text>
                <Text style={styles.imagePickerText}>{existing?.image ? 'Change Image' : 'Tap to select image'}</Text>
              </View>
            )
          }
        </TouchableOpacity>

        {/* Submit Button */}
        <TouchableOpacity style={[styles.submitBtn, loading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
          {loading
            ? <ActivityIndicator color={Colors.white} />
            : <Text style={styles.submitBtnText}>{existing ? 'Update Hall' : 'Create Hall'}</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:                { flex: 1, backgroundColor: Colors.lightBg },
  container:           { flex: 1, backgroundColor: Colors.lightBg },

  header:              { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl, marginTop: Spacing.md, paddingHorizontal: Spacing.sm },
  backBtn:             { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center', alignItems: 'center' },
  backText:            { color: Colors.primary, fontSize: 16, fontWeight: '700' },
  headerTitle:         { fontSize: 18, fontWeight: '700', color: Colors.dark },

  sectionTitle:        { fontSize: 15, fontWeight: '700', color: Colors.dark, marginTop: Spacing.xl, marginBottom: Spacing.md },

  label:               { fontSize: 13, fontWeight: '600', color: Colors.textMid, marginBottom: Spacing.sm, marginTop: Spacing.md },
  required:            { color: Colors.error, fontWeight: '700' },
  optional:            { color: Colors.textLight, fontWeight: '400', fontSize: 11 },

  input:               { backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: 15, marginBottom: Spacing.lg, borderWidth: 1.5, borderColor: Colors.border, color: Colors.dark },
  textarea:            { height: 100, textAlignVertical: 'top', minHeight: 100 },

  chip:                { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border, marginRight: Spacing.sm },
  chipSelected:        { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText:            { color: Colors.textMid, fontSize: 13, fontWeight: '600' },
  chipTextSelected:    { color: Colors.white, fontWeight: '700' },

  imagePicker:         { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.border, height: 160, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xl, ...Shadows.small },
  imagePickerContent:  { alignItems: 'center', gap: Spacing.md },
  imagePickerIcon:     { fontSize: 40 },
  imagePickerText:     { color: Colors.textMid, fontSize: 14, fontWeight: '600' },
  preview:             { width: '100%', height: '100%', borderRadius: BorderRadius.lg },

  submitBtn:           { backgroundColor: Colors.primary, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', justifyContent: 'center', ...Shadows.large },
  submitBtnDisabled:   { opacity: 0.7 },
  submitBtnText:       { color: Colors.white, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
});