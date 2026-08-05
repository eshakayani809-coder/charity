import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import APIbase from '../../APIbase';



const { width } = Dimensions.get('window');
const API_BASE_URL = `${APIbase.BASE_URL}/api/`;

const RiderScreen = ({ navigation, route }) => {
  // ─── All ride data comes from Dashboard via navigation.navigate('RiderScreen', {...currentRide})
  // route.params will have every field the API returned: RideLogId, TargetPersonName,
  // TargetPersonPhone, Comments, PickupArea, Latitude, Longitude, Status, etc.
  const p = route?.params || {};

  const rideLogId          = p.RideLogId          || 'N/A';
  const targetPersonName   = p.TargetPersonName   || 'Unknown Donor';
  const targetPersonPhone  = p.TargetPersonPhone  || 'No Contact';
  const comments           = p.Comments           || 'No Comments';
  const pickupArea         = p.PickupArea         || 'Donor Location';
  const pickupLat          = p.Latitude  ? parseFloat(p.Latitude)  : 33.6844;
  const pickupLng          = p.Longitude ? parseFloat(p.Longitude) : 73.0479;

  // Track picked status locally; initialise from whatever the API returned
  // Status 4 = Picked, Status 5 = Completed, anything else = In Transit
  const [rideStatus,   setRideStatus]   = useState(p.Status ?? 1);
  const [isPicking,    setIsPicking]    = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isOnline,     setIsOnline]     = useState(true);

  // ─── Open Google Maps → pickup location ──────────────────────────────────────
  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${pickupLat},${pickupLng}&travelmode=driving`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Alert.alert('Error', 'Google Maps is not installed on this device.');
    });
  };

  // ─── PICKED  →  ReqStatus = 4 ────────────────────────────────────────────────
  const handlePicked = async () => {
    if (rideStatus === 4) return;   // already picked — button is disabled anyway
    setIsPicking(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}RiderDashboard/UpdateRequestStatus?rideLogId=${rideLogId}&ReqStatus=4`,
        { method: 'POST' }
      );
      if (!response.ok) throw new Error(`Server error (${response.status})`);

      setRideStatus(4);             // update UI immediately without a re-fetch
      Alert.alert('Success', 'Pickup confirmed!');
    } catch (err) {
      console.error('Picked error:', err.message);
      Alert.alert('Error', 'Failed to update status. Please try again.');
    } finally {
      setIsPicking(false);
    }
  };

  // ─── COMPLETE RIDE  →  ReqStatus = 5 ─────────────────────────────────────────
  const handleCompleted = async () => {
    setIsCompleting(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}RiderDashboard/UpdateRequestStatus?rideLogId=${rideLogId}&ReqStatus=5`,
        { method: 'POST' }
      );
      if (!response.ok) throw new Error(`Server error (${response.status})`);

      Alert.alert(
        'Ride Complete',
        'Donation delivered to Warehouse.',
        [{ text: 'OK', onPress: () => navigation.navigate('RiderDashboard') }]
      );
    } catch (err) {
      console.error('Complete error:', err.message);
      Alert.alert('Error', 'Failed to complete ride. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  // ─── Status label shown in the dark card ─────────────────────────────────────
  const statusLabel = () => {
    if (rideStatus === 4) return 'Picked Up';
    if (rideStatus === 5) return 'Completed';
    return 'In Transit';
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Top Nav */}
      <View style={styles.topNav}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={32} color="#1E293B" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setIsOnline(v => !v)}
          style={[styles.statusToggle, isOnline ? styles.bgOnline : styles.bgOffline]}
        >
          <Icon name={isOnline ? 'access-point' : 'access-point-off'} size={18} color="#fff" />
          <Text style={styles.statusText}>{isOnline ? 'YOU ARE ONLINE' : 'YOU ARE OFFLINE'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.iconBg}>
              <Icon name="navigation-variant" size={20} color="#fff" />
            </View>
            <Text style={styles.headerTitle}>Track Active Ride</Text>
          </View>
          <Text style={styles.headerSubtitle}>
            Assignment ID:{' '}
            <Text style={{ color: '#111827', fontWeight: 'bold' }}>#{rideLogId}</Text>
          </Text>
        </View>

        {/* Map */}
        <View style={styles.mapCard}>
          <View style={styles.mapHeader}>
            <Text style={styles.mapHeaderText}>ROUTE MAP</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.miniBadge, { backgroundColor: '#DBEAFE' }]}>
                <Text style={[styles.miniBadgeText, { color: '#2563EB' }]}>PICKUP</Text>
              </View>
              <View style={[styles.miniBadge, { backgroundColor: '#DCFCE7' }]}>
                <Text style={[styles.miniBadgeText, { color: '#16A34A' }]}>DELIVERY</Text>
              </View>
            </View>
          </View>

          <View style={styles.mapContainer}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              region={{
                latitude:       pickupLat,
                longitude:      pickupLng,
                latitudeDelta:  0.015,
                longitudeDelta: 0.0121,
              }}
              scrollEnabled
              zoomEnabled
            >
              <Marker
                coordinate={{ latitude: pickupLat, longitude: pickupLng }}
                title="Pickup Location"
                description={pickupArea}
              />
            </MapView>

            <TouchableOpacity style={styles.googleMapsBtn} onPress={openGoogleMaps}>
              <Icon name="google-maps" size={18} color="#1F2937" />
              <Text style={styles.googleMapsBtnText}>Open in Google Maps</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Icon name="account" size={24} color="#4F46E5" />
            <View>
              <Text style={styles.label}>TARGET PERSON</Text>
              <Text style={styles.infoValue}>{targetPersonName}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Icon name="phone" size={24} color="#3B82F6" />
            <View>
              <Text style={styles.label}>CONTACT</Text>
              <Text style={styles.infoValue}>{targetPersonPhone}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Icon name="comment-text-outline" size={24} color="#94A3B8" />
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>COMMENTS</Text>
              <Text style={styles.infoValue}>{comments}</Text>
            </View>
          </View>
        </View>

        {/* Action Card */}
        <View style={styles.actionCard}>
          <Icon name="check-decagram" size={100} color="#fff" style={styles.watermarkIcon} />

          <Text style={styles.actionTitle}>Ride Action</Text>
          <Text style={styles.actionSub}>Update system once delivery is done.</Text>

          <View style={styles.statusBox}>
            <Text style={styles.statusBoxLabel}>CURRENT STATUS</Text>
            <Text style={styles.statusBoxValue}>{statusLabel()}</Text>
          </View>

          <View style={styles.statusBox}>
            <Text style={styles.statusBoxLabel}>PICKUP FROM</Text>
            <Text style={styles.statusBoxValue} numberOfLines={1}>{pickupArea}</Text>
          </View>

          {/* PICKED button — disabled once status is 4 */}
          <TouchableOpacity
            style={[styles.pickBtn, (isPicking || rideStatus === 4) && styles.btnDisabled]}
            onPress={handlePicked}
            disabled={isPicking || rideStatus === 4}
            activeOpacity={0.8}
          >
            {isPicking ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.btnText}>
                {rideStatus === 4 ? '✓ ALREADY PICKED' : 'PICKED'}
              </Text>
            )}
          </TouchableOpacity>

          {/* COMPLETE RIDE button */}
          <TouchableOpacity
            style={[styles.completeBtn, isCompleting && styles.btnDisabled]}
            onPress={handleCompleted}
            disabled={isCompleting}
            activeOpacity={0.8}
          >
            {isCompleting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.btnText}>COMPLETE RIDE</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footerNote}>
            Marks ride as delivered and notifies all parties.
          </Text>
        </View>

      </ScrollView>

      {/* Bottom Navbar */}
      <View style={styles.navContainer}>
        <View style={styles.bottomNavbar}>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderDashboard')}>
            <Icon name="home-variant-outline" size={28} color="#94A3B8" />
            <Text style={[styles.navText, { color: '#94A3B8' }]}>HOME</Text>
          </TouchableOpacity>

          <View style={styles.trackWrapper}>
            <TouchableOpacity style={styles.trackCircle} onPress={() => navigation.navigate('RiderScreen')}>
              <Icon name="map-search" size={30} color="#fff" />
            </TouchableOpacity>
            <Text style={[styles.navText, { color: '#6366F1', marginTop: 5 }]}>TRACK</Text>
          </View>

          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderHistory')}>
            <Icon name="history" size={28} color="#94A3B8" />
            <Text style={[styles.navText, { color: '#94A3B8' }]}>HISTORY</Text>
          </TouchableOpacity>
        </View>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container:         { flex: 1, backgroundColor: '#F8FAFC' },
  topNav:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 10, backgroundColor: '#F8FAFC' },
  backButton:        { width: 44, height: 44, justifyContent: 'center', alignItems: 'flex-start' },
  scrollContent:     { padding: 16, paddingBottom: 120 },
  header:            { marginBottom: 24 },
  titleRow:          { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBg:            { backgroundColor: '#4F46E5', padding: 8, borderRadius: 12 },
  headerTitle:       { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  headerSubtitle:    { fontSize: 13, color: '#64748B', marginTop: 2 },
  statusToggle:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderRadius: 12, gap: 8, height: 42, elevation: 4 },
  bgOnline:          { backgroundColor: '#10B981' },
  bgOffline:         { backgroundColor: '#64748B' },
  statusText:        { color: '#fff', fontWeight: '800', fontSize: 11, letterSpacing: 0.5 },
  mapCard:           { backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0', elevation: 4, marginBottom: 20 },
  mapHeader:         { padding: 14, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  mapHeaderText:     { fontSize: 11, fontWeight: '800', color: '#94A3B8', letterSpacing: 1.2 },
  badgeRow:          { flexDirection: 'row', gap: 8 },
  miniBadge:         { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  miniBadgeText:     { fontSize: 10, fontWeight: '700' },
  mapContainer:      { height: 240, position: 'relative' },
  map:               { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  googleMapsBtn:     { position: 'absolute', alignSelf: 'center', bottom: 16, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, elevation: 8 },
  googleMapsBtnText: { color: '#1E293B', fontSize: 13, fontWeight: '700', marginLeft: 8 },
  infoCard:          { backgroundColor: '#fff', padding: 24, borderRadius: 24, gap: 20, marginBottom: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  infoRow:           { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  label:             { fontSize: 11, color: '#94A3B8', fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  infoValue:         { fontSize: 16, fontWeight: '600', color: '#1E293B' },
  actionCard:        { backgroundColor: '#0F172A', borderRadius: 28, padding: 24, overflow: 'hidden', marginBottom: 20, elevation: 10 },
  watermarkIcon:     { position: 'absolute', right: -10, top: -10, opacity: 0.08 },
  actionTitle:       { color: '#fff', fontSize: 22, fontWeight: '800' },
  actionSub:         { color: '#94A3B8', fontSize: 14, marginTop: 4, marginBottom: 24 },
  statusBox:         { backgroundColor: 'rgba(255,255,255,0.06)', padding: 16, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statusBoxLabel:    { color: '#818CF8', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 4 },
  statusBoxValue:    { color: '#fff', fontSize: 17, fontWeight: '600' },
  pickBtn:           { backgroundColor: '#F59E0B', height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  completeBtn:       { backgroundColor: '#4F46E5', height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 14 },
  btnDisabled:       { opacity: 0.5 },
  btnText:           { color: '#fff', fontWeight: '800', fontSize: 16, letterSpacing: 1 },
  footerNote:        { textAlign: 'center', color: '#64748B', fontSize: 12, fontStyle: 'italic', marginTop: 20 },
  navContainer:      { position: 'absolute', bottom: 25, left: 20, right: 20, backgroundColor: 'transparent' },
  bottomNavbar:      { flexDirection: 'row', backgroundColor: '#FFFFFF', height: 80, borderRadius: 30, justifyContent: 'space-around', alignItems: 'center', elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 15 },
  navItem:           { alignItems: 'center', justifyContent: 'center' },
  navText:           { fontSize: 10, fontWeight: '800' },
  trackWrapper:      { alignItems: 'center', top: -20 },
  trackCircle:       { backgroundColor: '#6366F1', width: 64, height: 64, borderRadius: 22, justifyContent: 'center', alignItems: 'center', elevation: 10, shadowColor: '#6366F1', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10 },
});

export default RiderScreen;