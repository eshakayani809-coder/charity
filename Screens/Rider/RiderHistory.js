import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';



const { width } = Dimensions.get('window');

const BASE_URL = `${APIbase.BASE_URL}/api/`;

const RiderHistory = ({ navigation }) => {

  const [filterPeriod, setFilterPeriod] = useState('all');
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchHistory = useCallback(async () => {

    try {

      setLoading(true);

      console.log("========== HISTORY API START ==========");

      const storedUserId = await AsyncStorage.getItem('userId');
      console.log("STORED USER ID:", storedUserId);

      let riderId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!riderId) {
        const userData = await AsyncStorage.getItem('user');
        console.log("USER DATA FALLBACK:", userData);
        if (userData) {
          try {
            const user = JSON.parse(userData);
            riderId = user?.RiderId || user?.riderId || user?.UserId || user?.userId;
          } catch (e) {
            console.log("JSON parse fallback error:", e);
          }
        }
      }

      console.log("FINAL RIDER ID:", riderId);

      if (!riderId) {
        console.log("NO RIDER ID FOUND");
        setHistoryData([]);
        return;
      }

      const url = `${BASE_URL}/RiderDashboard/RiderHistory?riderId=${riderId}`;

      console.log("API URL:", url);

      const response = await fetch(url);

      console.log("STATUS:", response.status);

      const data = await response.json();

      console.log("API RESPONSE:", data);

      // YOUR API RETURNS ARRAY DIRECTLY
      if (Array.isArray(data)) {
        console.log("HISTORY RECORDS:", data.length);
        setHistoryData(data);
      } else if (data && Array.isArray(data.$values)) {
        console.log("HISTORY RECORDS ($values):", data.$values.length);
        setHistoryData(data.$values);
      } else if (data && Array.isArray(data.Data)) {
        console.log("HISTORY RECORDS (Data):", data.Data.length);
        setHistoryData(data.Data);
      } else {
        console.log("NO ARRAY FOUND");
        setHistoryData([]);
      }

      console.log("========== HISTORY API END ==========");

    } catch (error) {

      console.log("HISTORY ERROR:", error);

      setHistoryData([]);

    } finally {

      setLoading(false);
      setRefreshing(false);
    }

  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const getStatusDetails = (status) => {
    switch (status) {
      case 0:
        return { label: 'Closed', style: styles.statusNeutral, text: styles.textNeutral };
      case 1:
        return { label: 'Accepted', style: styles.statusWarning, text: styles.textWarning };
      case 2:
        return { label: 'Rider Assigned', style: styles.statusInfo, text: styles.textInfo };
      case 3:
        return { label: 'On the Way', style: styles.statusInfo, text: styles.textInfo };
      case 4:
        return { label: 'Picked Up', style: styles.statusInfo, text: styles.textInfo };
      case 5:
        return { label: 'Completed', style: styles.statusSuccess, text: styles.textSuccess };
      default:
        return { label: 'Pending', style: styles.statusNeutral, text: styles.textNeutral };
    }
  };

  const filteredData = React.useMemo(() => {
    let data = [...historyData];

    // Search Filter
    if (searchQuery.trim()) {
      data = data.filter(item => {
        const name = item.PersonName || '';
        const loc = item.Location || '';
        return name.toLowerCase().includes(searchQuery.toLowerCase()) || loc.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    // Date Filter
    const now = new Date();

    if (filterPeriod === 'daily') {
      data = data.filter(item => {
        if (!item.Date) return false;
        const itemDate = new Date(item.Date);
        return itemDate.toDateString() === now.toDateString();
      });
    } else if (filterPeriod === 'weekly') {
      data = data.filter(item => {
        if (!item.Date) return false;
        const itemDate = new Date(item.Date);
        const diffTime = now - itemDate;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= 7;
      });
    } else if (filterPeriod === 'monthly') {
      data = data.filter(item => {
        if (!item.Date) return false;
        const itemDate = new Date(item.Date);
        return (
          itemDate.getMonth() === now.getMonth() &&
          itemDate.getFullYear() === now.getFullYear()
        );
      });
    }

    return data;
  }, [historyData, searchQuery, filterPeriod]);

  const totalDelivered = React.useMemo(() => {
    return filteredData.filter(x => x.Status === 5).length;
  }, [filteredData]);

  const successRate = React.useMemo(() => {
    if (filteredData.length === 0) return 0;
    return Math.round((totalDelivered / filteredData.length) * 100);
  }, [filteredData, totalDelivered]);

  const getRequestTypeName = (type) => {
    if (type === 'PICKUP' || type === 'PickUp') return 'Donor Donation Pickup';
    if (type === 'DELIVERY' || type === 'Delivery') return 'Donee Assistance Delivery';
    return type || 'Task Assignment';
  };

  const renderHistoryItem = ({ item }) => {
    const status = getStatusDetails(item.Status);
    const isPickup = item.RequestType === 'PICKUP' || item.RequestType === 'PickUp';
    return (
      <View style={styles.historyCard}>
        <View style={styles.cardHeader}>
          <View style={styles.typeBadgeContainer}>
            <View style={[
              styles.iconCircle,
              isPickup ? styles.bgBlue : styles.bgGreen
            ]}>
              <Icon
                name={isPickup ? 'truck-fast' : 'package-variant'}
                size={20}
                color={isPickup ? '#4F46E5' : '#10B981'}
              />
            </View>
            <View>

              <Text style={styles.typeText}>
                {getRequestTypeName(item.RequestType)}
              </Text>

              <Text style={styles.dateText}>
                {
                  item.Date
                    ? new Date(item.Date).toDateString()
                    : 'No Date'
                }
              </Text>

            </View>

          </View>

          <View style={[styles.statusBadge, status.style]}>
            <Text style={[styles.statusBadgeText, status.text]}>
              {status.label}
            </Text>
          </View>

        </View>

        <View style={styles.dividerLight} />

        <View style={styles.cardBody}>

          <View style={styles.dataRow}>
            <Icon
              name="account-circle-outline"
              size={18}
              color="#6366F1"
            />

            <Text style={styles.infoLabel}>Person:</Text>

            <Text style={styles.infoValue}>
              {item.PersonName || 'N/A'}
            </Text>
          </View>

          {item.PersonPhone ? (
            <View style={styles.dataRow}>
              <Icon
                name="phone-outline"
                size={18}
                color="#10B981"
              />
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>
                {item.PersonPhone}
              </Text>
            </View>
          ) : null}

          <View style={styles.dataRow}>
            <Icon
              name="map-marker-radius-outline"
              size={18}
              color="#F43F5E"
            />

            <Text style={styles.infoLabel}>Area:</Text>

            <Text style={styles.infoValue}>
              Location Set
            </Text>
          </View>

          <View style={styles.dataRow}>
            <Icon
              name="message-text-outline"
              size={18}
              color="#94A3B8"
            />

            <Text
              style={styles.infoValue}
              numberOfLines={1}
            >
              {item.Comments || 'Completed task'}
            </Text>
          </View>

          {/* Delivered Items Section */}
          {item.Items && item.Items.length > 0 && (
            <View style={styles.itemsSection}>
              <Text style={styles.itemsHeaderLabel}>📦 Delivered Items:</Text>
              <View style={styles.itemsChipContainer}>
                {item.Items.map((itm, idx) => (
                  <View key={idx} style={styles.itemChip}>
                    <Icon name="tag-outline" size={12} color="#4b5563" />
                    <Text style={styles.itemChipText}>{itm}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

        </View>

      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.header}>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={26} color="#1E293B" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.title}>Activity Log</Text>
          <Text style={styles.subtitle}>Track your performance</Text>
        </View>

      </View>

      <View style={styles.topStatsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{filteredData.length}</Text>
          <Text style={styles.statLabel}>Total Rides</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#10B981' }]}>
            {totalDelivered}
          </Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#F59E0B' }]}>
            {successRate}%
          </Text>
          <Text style={styles.statLabel}>Success Rate</Text>
        </View>
      </View>

      <View style={styles.filterSection}>

        <View style={styles.periodPicker}>

          {['All', 'Daily', 'Weekly', 'Monthly'].map((p) => (

            <TouchableOpacity
              key={p}
              onPress={() => setFilterPeriod(p.toLowerCase())}
              style={[
                styles.periodBtn,
                filterPeriod === p.toLowerCase()
                  && styles.periodBtnActive
              ]}
            >

              <Text
                style={[
                  styles.periodBtnText,
                  filterPeriod === p.toLowerCase()
                    && styles.periodBtnTextActive
                ]}
              >
                {p}
              </Text>

            </TouchableOpacity>

          ))}

        </View>

        <View style={styles.searchBar}>

          <Icon name="magnify" size={20} color="#94A3B8" />

          <TextInput
            placeholder="Search by person..."
            style={styles.searchInput}
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

        </View>

      </View>

      {
        loading ? (

          <ActivityIndicator
            size="large"
            color="#6366F1"
            style={{ marginTop: 50 }}
          />

        ) : (

          <FlatList
            data={filteredData}
            renderItem={renderHistoryItem}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
              />
            }

            ListEmptyComponent={
              <View style={{ alignItems: 'center', marginTop: 40 }}>
                <Icon
                  name="database-off"
                  size={50}
                  color="#CBD5E1"
                />

                <Text
                  style={{
                    color: '#94A3B8',
                    marginTop: 10,
                    fontWeight: '700'
                  }}
                >
                  No History Found
                </Text>

              </View>
            }
          />

        )
      }

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, marginBottom: 15 },
  backButton: { backgroundColor: '#fff', padding: 8, borderRadius: 12, elevation: 3 },
  headerTextContainer: { marginLeft: 15 },
  title: { fontSize: 24, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 13, color: '#64748B' },
  topStatsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 20 },
  statCard: { backgroundColor: '#fff', flex: 1, marginHorizontal: 4, padding: 12, borderRadius: 20, alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: '900', color: '#6366F1' },
  statLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '700', textAlign: 'center' },
  filterSection: { marginHorizontal: 20, marginBottom: 10 },
  periodPicker: { flexDirection: 'row', backgroundColor: '#E2E8F0', padding: 4, borderRadius: 15, marginBottom: 10 },
  periodBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  periodBtnActive: { backgroundColor: '#fff' },
  periodBtnText: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  periodBtnTextActive: { color: '#6366F1' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 15, paddingHorizontal: 15, height: 48 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#1E293B' },
  listContent: { padding: 20, paddingBottom: 150 },
  historyCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typeBadgeContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  bgBlue: { backgroundColor: '#EEF2FF' },
  bgGreen: { backgroundColor: '#ECFDF5' },
  typeText: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  dateText: { fontSize: 11, color: '#94A3B8' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusSuccess: { backgroundColor: '#D1FAE5' },
  statusInfo: { backgroundColor: '#DBEAFE' },
  statusWarning: { backgroundColor: '#FEF3C7' },
  statusNeutral: { backgroundColor: '#F1F5F9' },
  statusBadgeText: { fontSize: 10, fontWeight: '800' },
  textSuccess: { color: '#065F46' },
  textInfo: { color: '#1E40AF' },
  textWarning: { color: '#92400E' },
  textNeutral: { color: '#64748B' },
  dividerLight: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  cardBody: { gap: 8 },
  dataRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  infoValue: { fontSize: 13, color: '#1E293B', fontWeight: '700', flex: 1 },

  // Delivered items chip styles
  itemsSection: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 10 },
  itemsHeaderLabel: { fontSize: 11, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: 6 },
  itemsChipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  itemChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, gap: 4 },
  itemChipText: { fontSize: 11, fontWeight: '700', color: '#1F2937' },
});

export default RiderHistory;