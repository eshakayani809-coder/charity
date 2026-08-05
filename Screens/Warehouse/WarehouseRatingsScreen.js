import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, StatusBar,
  ScrollView, FlatList, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import RatingStars from '../../components/RatingStars';
import APIbase from '../../APIbase';


const BASE_URL = `${APIbase.BASE_URL}/api/`;

const WarehouseRatingsScreen = ({ navigation, route }) => {
  const { wareHouseId, warehouseName } = route?.params || {};
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}Rating/GetWarehouseRatingStats?warehouseId=${wareHouseId}`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Warehouse rating stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  const ratings = stats?.Ratings
    ? Array.isArray(stats.Ratings) ? stats.Ratings
      : Array.isArray(stats.Ratings?.$values) ? stats.Ratings.$values : []
    : [];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ratings & Reviews</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator color="#10B981" style={{ marginTop: 60 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Warehouse Name */}
          <View style={styles.warehouseNameCard}>
            <MaterialCommunityIcons name="warehouse" size={26} color="#10B981" />
            <Text style={styles.warehouseNameText}>{warehouseName || 'Warehouse'}</Text>
          </View>

          {/* Stats Summary */}
          <View style={styles.statsCard}>
            <View style={styles.totalBox}>
              <Text style={styles.totalNumber}>{stats?.TotalRatings ?? 0}</Text>
              <Text style={styles.totalLabel}>Total Ratings</Text>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsRight}>
              <View style={styles.avgRow}>
                <View style={styles.avgIconBox}>
                  <MaterialCommunityIcons name="hanger" size={16} color="#10B981" />
                </View>
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.avgLabel}>Donation Quality</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <RatingStars
                      rating={Math.round(stats?.AverageDonationQuality ?? 0)}
                      size={16}
                      readonly
                    />
                    <Text style={styles.avgValue}>
                      {(stats?.AverageDonationQuality ?? 0).toFixed(1)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={[styles.avgRow, { marginTop: 12 }]}>
                <View style={[styles.avgIconBox, { backgroundColor: '#ede9fe' }]}>
                  <MaterialCommunityIcons name="truck-delivery" size={16} color="#6366f1" />
                </View>
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.avgLabel}>Warehouse Service</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <RatingStars
                      rating={Math.round(stats?.AverageWarehouseService ?? 0)}
                      size={16}
                      readonly
                      color="#6366f1"
                    />
                    <Text style={[styles.avgValue, { color: '#6366f1' }]}>
                      {(stats?.AverageWarehouseService ?? 0).toFixed(1)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Reviews */}
          <Text style={styles.reviewsTitle}>Reviews ({ratings.length})</Text>

          {ratings.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="comment-remove-outline" size={50} color="#cbd5e1" />
              <Text style={styles.emptyText}>No reviews yet</Text>
            </View>
          ) : (
            ratings.map((item, index) => (
              <View key={String(item.RatingId || index)} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>
                      {String(item.RaterId || '?').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.reviewerName}>User #{item.RaterId}</Text>
                    <Text style={styles.reviewDate}>
                      {item.CreatedAt ? new Date(item.CreatedAt).toLocaleDateString() : ''}
                    </Text>
                  </View>
                </View>

                <View style={styles.reviewRatings}>
                  <View style={styles.miniRatingRow}>
                    <Text style={styles.miniLabel}>Quality</Text>
                    <RatingStars rating={item.DonationQualityRating} size={14} readonly />
                  </View>
                  <View style={styles.miniRatingRow}>
                    <Text style={styles.miniLabel}>Service</Text>
                    <RatingStars rating={item.WarehouseServiceRating} size={14} readonly color="#6366f1" />
                  </View>
                </View>

                {!!item.Feedback && (
                  <Text style={styles.reviewFeedback}>"{item.Feedback}"</Text>
                )}
              </View>
            ))
          )}

        </ScrollView>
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
  scroll: { padding: 20, paddingBottom: 40 },
  warehouseNameCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 20, padding: 18,
    marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, elevation: 2,
    gap: 12,
  },
  warehouseNameText: { fontSize: 17, fontWeight: '800', color: '#0f172a' },
  statsCard: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 20,
    padding: 20, marginBottom: 24,
    shadowColor: '#000', shadowOpacity: 0.05, elevation: 2,
  },
  totalBox: { alignItems: 'center', justifyContent: 'center', minWidth: 80 },
  totalNumber: { fontSize: 36, fontWeight: '900', color: '#0f172a' },
  totalLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
  statsDivider: { width: 1, backgroundColor: '#f1f5f9', marginHorizontal: 16 },
  statsRight: { flex: 1, justifyContent: 'center' },
  avgRow: { flexDirection: 'row', alignItems: 'center' },
  avgIconBox: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center',
  },
  avgLabel: { fontSize: 11, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' },
  avgValue: { fontSize: 14, fontWeight: '900', color: '#f59e0b' },
  reviewsTitle: {
    fontSize: 14, fontWeight: '900', color: '#64748b',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14,
  },
  reviewCard: {
    backgroundColor: '#fff', borderRadius: 20, padding: 16,
    marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, elevation: 1,
  },
  reviewTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarCircle: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#dcfce7', justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '900', color: '#10B981' },
  reviewerName: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
  reviewDate: { fontSize: 11, color: '#94a3b8', fontWeight: '600', marginTop: 2 },
  reviewRatings: { flexDirection: 'row', gap: 20, marginBottom: 8 },
  miniRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  miniLabel: { fontSize: 11, fontWeight: '700', color: '#94a3b8', width: 42 },
  reviewFeedback: {
    fontSize: 13, color: '#64748b', fontStyle: 'italic',
    fontWeight: '600', marginTop: 6, lineHeight: 20,
  },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 15, fontWeight: '700', color: '#94a3b8', marginTop: 12 },
});

export default WarehouseRatingsScreen;