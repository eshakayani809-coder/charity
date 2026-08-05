import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Modal,
  Dimensions,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
import APIbase from '../../APIbase';

const BASE_URL = `${APIbase.BASE_URL}/api`;

const WarehouseDashboard = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [donorRequests, setDonorRequests] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [doneeRequests, setDoneeRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [detailsVisible, setDetailsVisible] = useState(false);

  const navigation = useNavigation();

  // --- NATIVE FETCH API SERVICES ---

  const getDonorRequestsByWarehouse = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (!userData) throw new Error('User not found in storage');
      const user = JSON.parse(userData);
      const warehouseId = Number(user?.WarehouseId || user?.WareHouseId);
      if (!warehouseId) throw new Error('Invalid Warehouse ID');

      const url = `${BASE_URL}/Donor/GetDonorRequestsByWarehouse?warehouseId=${warehouseId}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.Message || 'Server Error');
      return data;
    } catch (error) {
      console.log('Donor Requests Error:', error);
      throw error;
    }
  };

  const getInventoryItems = async () => {
    try {
      // In this system, categorization history serves as the master inventory
      const url = `${BASE_URL}/Donor/GetHistory`;
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) throw new Error('Failed to fetch inventory');

      // Filter by warehouse if necessary, though usually, history is scoped or global
      // For now, we take all items that belong to the current user's operations
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.log('Inventory Error:', error);
      return [];
    }
  };

  const getDoneeRequests = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const user = JSON.parse(userData);
      const warehouseId = user?.WarehouseId || user?.WareHouseId;

      const url = `${BASE_URL}/Warehouse/getDoneeRequests?warehouseId=${warehouseId}`;
      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        return Array.isArray(data?.Data) ? data.Data : (Array.isArray(data) ? data : []);
      }
      return [];
    } catch (error) {
      console.log('Donee Requests Error:', error);
      return [];
    }
  };

const updateDonationStatus = async (donorRequestId, status) => {
  try {
    const isAccepting = status === 1;
    
    // ✅ Fixed: added missing / and correct endpoints
    const url = isAccepting 
      ? `${BASE_URL}/DonorRequest/UpdateDonorRequestStatus?donorRequestId=${donorRequestId}&status=${status}`
      : `${BASE_URL}/Warehouse/UpdateDonationStatus?donorRequestId=${donorRequestId}&status=${status}`;
    
    const response = await fetch(url, {
      method: isAccepting ? 'PUT' : 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    });

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } 
    catch { data = text; } // ✅ handles plain string responses too

    if (!response.ok) throw new Error((typeof data === 'string' ? data : data?.message) || 'Failed');
    return data;
  } catch (error) {
    console.log('UPDATE ERROR:', error);
    throw error;
  }
};
  // ================= FETCH ALL DATA =================

  const fetchData = async () => {
    try {
      setLoading(true);

      const [requests, inventory, doneeReqs] = await Promise.all([
        getDonorRequestsByWarehouse(),
        getInventoryItems(),
        getDoneeRequests()
      ]);

      // Filter live requests (Pending or Awaiting Delivery)
      const filteredRequests = requests.filter(req => req.Status === 0 || req.Status === 1 || req.Status === 2 || req.Status === 3);
      setDonorRequests(filteredRequests);
      setInventoryItems(inventory);
      setDoneeRequests(doneeReqs);

    } catch (error) {
      console.log('FETCH ERROR:', error);
      Alert.alert('Data Error', error.message || 'Unable to fetch warehouse intelligence');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ================= UPDATE =================

const handleStatusUpdate = async (donorRequestId, status) => {
  try {
    setProcessingId(donorRequestId);
    const response = await updateDonationStatus(donorRequestId, status);

    // ✅ Always extract string safely
    const msg = typeof response === 'string'
      ? response
      : response?.Message || response?.message || 'Done!';

    if (response?.RiderAssigned === true) {
      Alert.alert('✅ Accepted', response.Message || 'Rider assigned!');
    } else if (response?.RiderAssigned === false) {
      Alert.alert('⚠️ Rider Busy', response.Message || 'No riders available.');
    } else {
      Alert.alert('✅ Success', msg);
    }

    fetchData();
  } catch (error) {
    Alert.alert('Error', error.message || 'Something went wrong.');
  } finally {
    setProcessingId(null);
  }
};

const safeAlert = (title, value) => {
  const msg = typeof value === 'string' 
    ? value 
    : value?.Message || value?.message || JSON.stringify(value) || 'Unknown response';
  Alert.alert(title, msg);
};
  // ================= INITIAL LOAD =================

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  // --- DYNAMIC INTELLIGENCE DATA ---

  const derivedStats = useMemo(() => {
    const totalInventory = inventoryItems.length;
    const todayIncoming = donorRequests.length;
    // Condition mapping: NeedWash, NeedRepair, NotWearable
    const underMaintenance = inventoryItems.filter(i =>
      i.Condition === 'NeedWash' || i.Condition === 'NeedRepair'
    ).length;
    // Status 4 is typically 'Delivered' in the system
    const donationsOut = doneeRequests.filter(req => req.Status === 4).length;

    return {
      totalInventory,
      todayIncoming,
      underMaintenance,
      donationsOut: donationsOut || 0,
    };
  }, [inventoryItems, donorRequests, doneeRequests]);

  const inventoryBreakdown = useMemo(() => {
    const categorize = (type) => {
      const t = (type || '').toLowerCase();
      if (t.includes('shirt') || t.includes('top') || t.includes('tee')) return 'Shirts';
      if (t.includes('pant') || t.includes('jean') || t.includes('trousers')) return 'Pants';
      if (t.includes('jacket') || t.includes('coat') || t.includes('sweater')) return 'Jackets';
      if (t.includes('blanket') || t.includes('quilt') || t.includes('sheet')) return 'Blankets';
      return 'Others';
    };

    const groups = {
      Shirts: { count: 0, color: '#3b82f6' },
      Pants: { count: 0, color: '#10b981' },
      Jackets: { count: 0, color: '#f59e0b' },
      Blankets: { count: 0, color: '#a855f7' },
      Others: { count: 0, color: '#94a3b8' },
    };

    inventoryItems.forEach(item => {
      const cat = categorize(item.ItemType);
      if (groups[cat]) groups[cat].count++;
    });

    return Object.keys(groups).map(key => ({
      category: key,
      count: groups[key].count,
      color: groups[key].color
    })).filter(item => item.category !== 'Others' || item.count > 0);
  }, [inventoryItems]);

  const menuItems = [
    { icon: "view-dashboard", label: "Dashboard", screen: "WarehouseDashboard", active: true },
    { icon: "chart-line", label: "Analytics & Graphs", screen: "WarehouseGraphsScreen" },
    { icon: "account-plus-outline", label: "Warehouse Worker", screen: "WarehouseWorkerRegister" },
    { icon: "message-text-outline", label: "Support Chat", screen: "WarehouseChatSupport" },
    { icon: "bell-outline", label: "Incoming Requests", screen: "IncomingRequestsScreen" },
    { icon: "clock-outline", label: "Requests in Process", screen: "RequestsInProcess" },
    { icon: "package-variant-closed", label: "Inventory", screen: "Inventory" },
    { icon: "office-building", label: "Request to Warehouse", screen: "ReqToWarehouse" },
    { icon: "bullhorn-outline", label: "Broadcast to Donor", screen: "BroadcastMessageToDonor" },
    { icon: "account-search-outline", label: "Investigate Donors", screen: "DonorsInvestigation" },
  ];

  const navigateTo = (screen) => {
    setMenuVisible(false);
    if (screen) navigation.navigate(screen);
  };

  if (loading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10, fontWeight: '700', color: '#64748b' }}>SYNCHRONIZING...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      {/* SIDE MENU MODAL */}
      <Modal
        animationType="none"
        transparent={true}
        visible={menuVisible}
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.sideMenu}>
            <Text style={styles.menuBrand}>KindHand</Text>
            <ScrollView>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.menuLink, item.active && styles.activeLink]}
                  onPress={() => navigateTo(item.screen)}
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={22}
                    color={item.active ? '#2563eb' : '#64748b'}
                  />
                  <Text style={[styles.menuText, item.active && styles.activeText]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.logoutButton} onPress={() => navigation.replace('LoginScreen')}>
              <MaterialCommunityIcons name="logout" size={22} color="#ef4444" />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* MAIN CONTENT */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuBtn}>
            <MaterialCommunityIcons name="menu" size={28} color="#0f172a" />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Warehouse</Text>
            <Text style={styles.subtitle}>Operational Intelligence</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Inventory" val={derivedStats.totalInventory} icon="package-variant-closed" color="#3b82f6" />
          <StatCard label="Live Req" val={derivedStats.todayIncoming} icon="tray-arrow-down" color="#10b981" />
          <StatCard label="Maintenance" val={derivedStats.underMaintenance} icon="washing-machine" color="#f59e0b" />
          <StatCard label="Outbound" val={derivedStats.donationsOut} icon="truck-delivery" color="#6366f1" />
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Inventory Health</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Inventory')}>
              <Text style={styles.viewMore}>VIEW ALL</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.breakdownGrid}>
            {inventoryBreakdown.length === 0 ? (
              <Text style={{ fontSize: 10, color: '#94a3b8', fontStyle: 'italic' }}>No stock data</Text>
            ) : (
              inventoryBreakdown.map((item, i) => (
                <View key={i} style={styles.breakdownItem}>
                  <View style={[styles.dot, { backgroundColor: item.color }]} />
                  <Text style={styles.breakdownCount}>{item.count}</Text>
                  <Text style={styles.breakdownLabel}>{item.category}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* --- QUICK ACTIONS --- */}
        {/*
        <TouchableOpacity 
          style={[styles.addWorkerAction, { borderColor: '#e0e7ff', marginTop: 10 }]}
          onPress={() => navigation.navigate('WarehouseGraphsScreen')}
        >
          <View style={[styles.addWorkerIconBox, { backgroundColor: '#4f46e5' }]}>
            <MaterialCommunityIcons name="chart-box-outline" size={24} color="#fff" />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.addWorkerTitle}>View Analytics Hub</Text>
            <Text style={styles.addWorkerSub}>Interactive graphs for inventory & donations</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#cbd5e1" />
        </TouchableOpacity>
        */}

        <TouchableOpacity
          style={styles.addWorkerAction}
          onPress={() => navigation.navigate('WarehouseWorkerRegister')}
        >
          <View style={styles.addWorkerIconBox}>
            <MaterialCommunityIcons name="account-plus" size={24} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.addWorkerTitle}>Register New Worker</Text>
            <Text style={styles.addWorkerSub}>Add warehouse staff or riders</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#cbd5e1" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.addWorkerAction, { borderColor: '#dcfce7' }]}
          onPress={() => navigation.navigate('WarehouseChatSupport')}
        >
          <View style={[styles.addWorkerIconBox, { backgroundColor: '#10b981' }]}>
            <MaterialCommunityIcons name="forum-outline" size={24} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.addWorkerTitle}>Support Chat</Text>
            <Text style={styles.addWorkerSub}>Messages from Donors & Donees</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#cbd5e1" />
        </TouchableOpacity>

        {/* DONATIONS FEED */}
        <View style={[styles.sectionCard, { marginTop: 20 }]}>
          <Text style={[styles.sectionTitle, { marginBottom: 15 }]}>Live Donation Feed</Text>

          {donorRequests.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#94a3b8', padding: 20 }}>No pending requests</Text>
          ) : (
            donorRequests.map((req) => (
              <View key={req.DonorRequestId} style={styles.donationRow}>
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() => { setSelectedDonation(req); setDetailsVisible(true); }}
                >
                  <Text style={styles.donationName}>{req.Name || 'Anonymous Donor'}</Text>
                  <Text style={styles.donationDetails}>
                    ID: #{req.DonorRequestId.toString().slice(-3)} • {new Date(req.DonationDate).toLocaleDateString()}
                  </Text>
                  <Text style={styles.viewDetailsText}>Tap to see details</Text>
                </TouchableOpacity>

                {req.Status === 0 ? (
                  <TouchableOpacity
                    style={[styles.acceptBtn, processingId === req.DonorRequestId && { opacity: 0.5 }]}
                    onPress={() => handleStatusUpdate(req.DonorRequestId, 1)}
                    disabled={processingId === req.DonorRequestId}
                  >
                    {processingId === req.DonorRequestId ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.acceptBtnText}>Accept</Text>
                    )}
                  </TouchableOpacity>
                ) : (req.Status >= 1 && req.Status <= 3) ? (
                  <View style={{ alignItems: 'flex-end' }}>
                    <View style={styles.processedBadge}>
                      <MaterialCommunityIcons name="truck-delivery-outline" size={16} color="#f59e0b" />
                      <Text style={[styles.processedText, { color: '#f59e0b' }]}>In Transit</Text>
                    </View>
                    <TouchableOpacity style={styles.reassignBtn} onPress={() => handleStatusUpdate(req.DonorRequestId, 5)}>
                      {processingId === req.DonorRequestId ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <>
                          <MaterialCommunityIcons name="check-all" size={14} color="#fff" />
                          <Text style={styles.reassignBtnText}>Mark Received</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* DONATION DETAILS MODAL */}
      <Modal visible={detailsVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.detailsModalContent}>
            <View style={styles.modalDragHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>Donation Details</Text>
              <TouchableOpacity onPress={() => setDetailsVisible(false)}>
                <MaterialCommunityIcons name="close-circle" size={28} color="#cbd5e1" />
              </TouchableOpacity>
            </View>

            {selectedDonation && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Donor Name</Text>
                  <Text style={styles.detailValue}>{selectedDonation.Name || 'Anonymous'}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Comments / Items</Text>
                  <Text style={styles.detailValue}>{selectedDonation.Comments || 'No comments'}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Scheduled Pickup</Text>
                  <Text style={styles.detailValue}>
                    {selectedDonation.ScheduledTime ? new Date(selectedDonation.ScheduledTime).toLocaleString() : 'Not scheduled'}
                  </Text>
                </View>

                {selectedDonation.DonationImageUrl && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Photos</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                      {selectedDonation.DonationImageUrl.split(',').map((url, index) => (
                        <Image
                          key={index}
                          source={{ uri: url.trim().startsWith('http') ? url.trim() : `http://192.168.0.106/FB/${url.trim().replace('~', '')}` }}
                          style={styles.detailImage}
                        />
                      ))}
                    </ScrollView>
                  </View>
                )}

                <View style={[styles.detailSection, { borderBottomWidth: 0 }]}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>
                    {selectedDonation.Latitude?.toFixed(4)}, {selectedDonation.Longitude?.toFixed(4)}
                  </Text>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const StatCard = ({ label, val, icon, color }) => (
  <View style={styles.statCard}>
    <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
      <MaterialCommunityIcons name={icon} size={22} color={color} />
    </View>
    <Text style={styles.statVal}>{val}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', marginTop: 40 },
  scrollContent: { padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  menuBtn: { marginRight: 15 },
  title: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  subtitle: { color: '#64748b', fontSize: 13 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48%', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: '#f1f5f9' },
  iconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statVal: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  statLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8' },
  sectionCard: { backgroundColor: '#fff', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#f1f5f9' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#1e293b' },
  viewMore: { fontSize: 10, fontWeight: '900', color: '#2563eb' },
  breakdownGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  breakdownItem: { alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, marginBottom: 5 },
  breakdownCount: { fontSize: 14, fontWeight: '900' },
  breakdownLabel: { fontSize: 9, color: '#94a3b8' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sideMenu: { width: width * 0.75, backgroundColor: '#fff', height: '100%', padding: 20, paddingTop: 50 },
  menuBrand: { fontSize: 24, fontWeight: '900', color: '#2563eb', marginBottom: 30 },
  menuLink: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 5 },
  activeLink: { backgroundColor: '#eff6ff' },
  menuText: { marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#334155' },
  activeText: { color: '#2563eb' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9', marginTop: 10 },
  logoutText: { marginLeft: 12, fontSize: 15, fontWeight: '800', color: '#ef4444' },
  donationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  donationName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  donationDetails: { fontSize: 11, color: '#64748b' },
  acceptBtn: { backgroundColor: '#10b981', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, minWidth: 80, alignItems: 'center' },
  acceptBtnText: { color: '#fff', fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  processedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  processedText: { color: '#10b981', fontSize: 12, fontWeight: '800' },
  viewDetailsText: { fontSize: 10, color: '#2563eb', fontWeight: '700', marginTop: 2, textTransform: 'uppercase' },
  detailsModalContent: { backgroundColor: '#fff', width: '100%', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '85%', position: 'absolute', bottom: 0 },
  modalDragHandle: { width: 40, height: 5, backgroundColor: '#f1f5f9', borderRadius: 10, alignSelf: 'center', marginBottom: 15 },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalHeaderTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  detailSection: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  detailLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 5 },
  detailValue: { fontSize: 15, fontWeight: '700', color: '#1e293b', lineHeight: 22 },
  detailImage: { width: 120, height: 120, borderRadius: 15, marginRight: 10, backgroundColor: '#f8fafc' },
  addWorkerAction: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#eff6ff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  addWorkerIconBox: {
    backgroundColor: '#2563eb',
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  addWorkerTitle: { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  addWorkerSub: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  reassignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 6,
    gap: 4,
  },
  reassignBtnText: { color: '#fff', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' }
});

export default WarehouseDashboard;