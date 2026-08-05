import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, StatusBar,
  FlatList, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RatingStars from '../../components/RatingStars';
import APIbase from '../../APIbase';


const BASE_URL = `${APIbase.BASE_URL}/api/`;

const DoneeRatingHistory = ({ navigation }) => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRatings();
  }, []);

  const loadRatings = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const res = await fetch(`${BASE_URL}Rating/GetDoneeRatingHistory?userId=${userId}`);
      const data = await res.json();

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.$values)
        ? data.$values
        : [];
      setRatings(list);
    } catch (err) {
      console.error('Load rating history error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.iconBox}>
          <MaterialCommunityIcons name="star-circle" size={22} color="#f59e0b" />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.requestId}>Request #{item.DoneeRequestId}</Text>
          <Text style={styles.dateText}>
            {item.CreatedAt ? new Date(item.CreatedAt).toLocaleDateString() : ''}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.ratingRow}>
        <Text style={styles.ratingRowLabel}>Donation Quality</Text>
        <RatingStars rating={item.DonationQualityRating} size={18} readonly />
      </View>

      <View style={styles.ratingRow}>
        <Text style={styles.ratingRowLabel}>Warehouse Service</Text>
        <RatingStars rating={item.WarehouseServiceRating} size={18} readonly color="#6366f1" />
      </View>

      {!!item.Feedback && (
        <View style={styles.feedbackBox}>
          <MaterialCommunityIcons name="comment-text-outline" size={14} color="#94a3b8" />
          <Text style={styles.feedbackText}>{item.Feedback}</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Ratings</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator color="#10B981" style={{ marginTop: 60 }} />
      ) : ratings.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="star-off-outline" size={60} color="#cbd5e1" />
          <Text style={styles.emptyTitle}>No Ratings Yet</Text>
          <Text style={styles.emptySub}>Your submitted ratings will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={ratings}
          keyExtractor={(item, index) => String(item.RatingId || index)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20,
    backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    shadowColor: '#000', shadowOpacity: 0.05, elevation: 5,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  list: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 18,
    marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox: {
    width: 42, height: 42, borderRadius: 13,
    backgroundColor: '#fffbeb', justifyContent: 'center', alignItems: 'center',
  },
  requestId: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
  dateText: { fontSize: 12, color: '#94a3b8', marginTop: 2, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 12 },
  ratingRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  ratingRowLabel: { fontSize: 13, fontWeight: '700', color: '#64748b' },
  feedbackBox: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#f8fafc', borderRadius: 12, padding: 10, marginTop: 6,
  },
  feedbackText: { fontSize: 13, color: '#64748b', marginLeft: 8, flex: 1, fontWeight: '600' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 16 },
  emptySub: { fontSize: 14, color: '#94a3b8', marginTop: 6, fontWeight: '600', textAlign: 'center' },
});

export default DoneeRatingHistory;