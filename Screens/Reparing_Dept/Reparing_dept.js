import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  StatusBar,
  Dimensions
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import APIbase from '../../APIbase';



const windowWidth = Dimensions.get('window').width;

const Reparing_dept = ({ navigation }) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // BASE URLs
  const BASE_URL = `${APIbase.BASE_URL}/api/`;
  const API_URL = `${APIbase.BASE_URL}/api/`;

  const fetchInventory = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/Warehouse/GetHistory`);
      const data = await response.json();
      
      // Filter for items needing repair
      const filteredData = (Array.isArray(data) ? data : []).filter(
        (item) => item.Condition === 'NeedRepair'
      );
      setInventory(filteredData);
    } catch (error) {
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleMarkRepaired = async (inventoryId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/Warehouse/MarkAsRepaired/${inventoryId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        setInventory((prev) => prev.filter((item) => item.InventoryId !== inventoryId));
        Alert.alert('Success', 'Item restored and marked as repaired!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update item status.');
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.imgContainer}>
          {item.ItemImage ? (
            <Image 
              source={{ uri: `${BASE_URL}/${item.ItemImage.replace(/^~/, '')}` }} 
              style={styles.img} 
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholder}>
              <MaterialCommunityIcons name="tools" size={30} color="#cbd5e1" />
            </View>
          )}
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{item.ItemType}</Text>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="alert-circle-outline" size={12} color="#dc2626" />
            <Text style={styles.badgeText}>{item.Condition}</Text>
          </View>
        </View>
      </View>

      <View style={styles.detailsRow}>
        <Text style={styles.detailText}><Text style={styles.detailLabel}>Cat: </Text>{item.Category}</Text>
        <Text style={styles.detailText}><Text style={styles.detailLabel}>Size: </Text>{item.Size}</Text>
      </View>

      <TouchableOpacity style={styles.btn} onPress={() => handleMarkRepaired(item.InventoryId)}>
        <MaterialCommunityIcons name="hammer-wrench" size={18} color="#fff" />
        <Text style={styles.btnText}>Mark Repaired</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Updated Header with Count Badge */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Repair Center</Text>
          <Text style={styles.headerSub}>Restoring quality items</Text>
        </View>
        <View style={styles.statsBadge}>
          <Text style={styles.statsCount}>{inventory.length}</Text>
          <Text style={styles.statsLabel}>To Fix</Text>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      ) : (
        <FlatList
          data={inventory}
          keyExtractor={(item) => item.InventoryId.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          onRefresh={() => { setRefreshing(true); fetchInventory(); }}
          refreshing={refreshing}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="shield-check-outline" size={80} color="#e2e8f0" />
              <Text style={styles.emptyTitle}>Workshop Empty</Text>
              <Text style={styles.emptySub}>All items are currently in good condition.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 25, 
    paddingTop: 50, 
    paddingBottom: 25, 
    backgroundColor: '#fff', 
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  headerSub: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
  statsBadge: { backgroundColor: '#fef2f2', padding: 10, borderRadius: 15, alignItems: 'center', minWidth: 65 },
  statsCount: { fontSize: 18, fontWeight: '900', color: '#dc2626' },
  statsLabel: { fontSize: 9, fontWeight: '800', color: '#dc2626', textTransform: 'uppercase' },
  card: { backgroundColor: '#fff', borderRadius: 25, padding: 18, marginBottom: 20, elevation: 3 },
  cardHeader: { flexDirection: 'row', marginBottom: 15 },
  imgContainer: { width: 75, height: 75, borderRadius: 15, overflow: 'hidden' },
  img: { width: '100%', height: '100%' },
  placeholder: { width: '100%', height: '100%', backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerInfo: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '800', color: '#0f172a' },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fee2e2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start', marginTop: 5, gap: 4 },
  badgeText: { color: '#dc2626', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  detailsRow: { flexDirection: 'row', backgroundColor: '#f8fafc', padding: 12, borderRadius: 12, marginBottom: 15, justifyContent: 'space-around' },
  detailText: { fontSize: 13, color: '#475569', fontWeight: '700' },
  detailLabel: { color: '#94a3b8', fontWeight: '800' },
  btn: { backgroundColor: '#10B981', height: 50, borderRadius: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginTop: 15 },
  emptySub: { fontSize: 14, color: '#94a3b8', marginTop: 5, textAlign: 'center', paddingHorizontal: 40 }
});

export default Reparing_dept;
