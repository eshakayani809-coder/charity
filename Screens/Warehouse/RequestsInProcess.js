import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  SafeAreaView,
  Dimensions,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

import APIbase from '../../APIbase';

const BASE_URL = `${APIbase.BASE_URL}/api`;
const IMAGE_BASE_URL = APIbase.BASE_URL;

const STATUS_STEPS = [
  { value: 1, label: 'Pending' },
  { value: 2, label: 'Accepted' },
  { value: 3, label: 'Assigned' },
  { value: 4, label: 'Picked' },
  { value: 5, label: 'Delivered' },
];

const getAbsoluteImageUrl = (rawPath) => {
  if (!rawPath || typeof rawPath !== 'string' || rawPath.trim() === "") {
    return null;
  }
  let path = rawPath.trim().replace(/^~/, '');

  if (path.startsWith('http')) {
    const uploadsIndex = path.indexOf('/Uploads/');
    if (uploadsIndex !== -1) {
      path = path.substring(uploadsIndex);
    } else {
      path = path.replace(/localhost:\d+/g, '192.168.0.106/FB')
        .replace(/127\.0\.0\.1:\d+/g, '192.168.0.106/FB');
    }
  }

  if (path.startsWith('http')) {
    return path;
  } else {
    if (!path.startsWith('/')) path = '/' + path;
    return `${IMAGE_BASE_URL}${path}`;
  }
};

const safeExtractArray = (json) => {
  if (!json) return [];
  if (Array.isArray(json)) return json;
  if (Array.isArray(json.$values)) return json.$values;
  if (Array.isArray(json.Data)) return json.Data;
  if (json.success && Array.isArray(json.data)) return json.data;
  return [];
};

const RequestsInProcess = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('donor');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);

  // Data States
  const [donorData, setDonorData] = useState([]);
  const [doneeData, setDoneeData] = useState([]);
  const [warehouseData, setWarehouseData] = useState([]);

  const menuItems = [
    { icon: "view-dashboard", label: "Dashboard", screen: "WarehouseDashboard" },
    { icon: "chart-line", label: "Analytics & Graphs", screen: "WarehouseGraphsScreen" },
    { icon: "account-plus-outline", label: "Warehouse Worker", screen: "WarehouseWorkerRegister" },
    { icon: "message-text-outline", label: "Support Chat", screen: "WarehouseChatSupport" },
    { icon: "bell-outline", label: "Incoming Requests", screen: "IncomingRequestsScreen" },
    { icon: "clock-outline", label: "Requests in Process", screen: "RequestsInProcess", active: true },
    { icon: "package-variant-closed", label: "Inventory", screen: "Inventory" },
    { icon: "office-building", label: "Request to Warehouse", screen: "ReqToWarehouse" },
    { icon: "bullhorn-outline", label: "Broadcast to Donor", screen: "BroadcastMessageToDonor" },
  ];

  const navigateTo = (screen) => {
    setMenuVisible(false);
    if (screen) navigation.navigate(screen);
  };

  // ================= API CALLS =================

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);

      let warehouseId = await AsyncStorage.getItem('WarehouseId');
      if (!warehouseId) {
        const userData = await AsyncStorage.getItem('user');
        const user = userData ? JSON.parse(userData) : null;
        warehouseId = user?.WarehouseId || user?.WareHouseId || user?.WarehouseID || user?.WareHouseID;
      }

      if (!warehouseId) {
        Alert.alert("Error", "Warehouse ID not found in session.");
        return;
      }

      // 1. Fetch Donor Requests
      const donorRes = await fetch(`${BASE_URL}/Donor/GetDonorRequestsByWarehouse?warehouseId=${warehouseId}`);
      const donorJson = await donorRes.json();
      const filteredDonors = safeExtractArray(donorJson)
        .map(item => ({
          dbId: item.DonorRequestId,
          source: 'donor',
          requester: item.Name || 'Anonymous Donor',
          date: item.DonationDate ? new Date(item.DonationDate).toLocaleDateString() : '—',
          status: (item.Status !== null && item.Status !== undefined) ? (item.Status === 0 ? 1 : item.Status) : 1,
          comments: item.Comments || 'No comments',
          images: item.DonationImageUrl ? item.DonationImageUrl.split(',').map(u => getAbsoluteImageUrl(u.trim())).filter(Boolean) : [],
        }))
        .filter(item => item.status !== 5);
      setDonorData(filteredDonors);

      // 2. Fetch Donee Requests
      const doneeRes = await fetch(`${BASE_URL}/Donee/getDoneeRequests?warehouseId=${warehouseId}`);
      const doneeJson = await doneeRes.json();
      const filteredDonees = safeExtractArray(doneeJson)
        .map(item => ({
          dbId: item.DoneeRequestId,
          source: 'donee',
          requester: `Donee #${item.UserId}`,
          date: item.RequestDate ? new Date(item.RequestDate).toLocaleDateString() : '—',
          status: (item.Status !== null && item.Status !== undefined) ? (item.Status === 0 ? 1 : item.Status) : 1,
          comments: item.Reason || 'Assistance Request',
          images: item.ImagePath ? item.ImagePath.split(',').map(u => getAbsoluteImageUrl(u.trim())).filter(Boolean) : [],
        }))
        .filter(item => item.status !== 5);
      setDoneeData(filteredDonees);

      // 3. Fetch Warehouse Requests
      const whRes = await fetch(`${BASE_URL}/Warehouse/GetWarehouseRequestsByWarehouse?warehouseId=${warehouseId}`);
      const whJson = await whRes.json();
      const filteredWarehouses = safeExtractArray(whJson)
        .map(item => ({
          dbId: item.WarehouseRequestId,
          source: 'warehouse',
          requester: `WH #${item.RequestingWarehouseId}`,
          date: item.RequestDate ? new Date(item.RequestDate).toLocaleDateString() : '—',
          status: (item.Status !== null && item.Status !== undefined) ? (item.Status === 0 ? 1 : item.Status) : 1,
          comments: item.Notes || 'Warehouse Transfer',
          images: [],
        }))
        .filter(item => item.status !== 5);
      setWarehouseData(filteredWarehouses);

    } catch (error) {
      console.error("Data Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleUpdateStatus = async (item) => {
    try {
      setUpdatingId(item.dbId);
      const nextStatus = Math.min(item.status + 1, 5);

      let endpoint = "";
      let method = "POST";
      if (item.source === 'donor') {
        endpoint = `${BASE_URL}/Donor/UpdateDonorRequestStatus?donorRequestId=${item.dbId}&status=${nextStatus}`;
        method = "POST";
      } else if (item.source === 'donee') {
        endpoint = `${BASE_URL}/Donee/updateDoneeRequestStatus?doneeRequestId=${item.dbId}&status=${nextStatus}`;
        method = "PUT";
      } else {
        Alert.alert("Notice", "Warehouse transfer update not implemented yet.");
        setUpdatingId(null);
        return;
      }

      const response = await fetch(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        Alert.alert("Success", "Request moved to next stage.");
        fetchAllData();
      } else {
        throw new Error("Failed to update");
      }
    } catch (error) {
      Alert.alert("Error", "Could not update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // ================= RENDER HELPERS =================

  const filteredData = useMemo(() => {
    const data = activeTab === 'donor' ? donorData : activeTab === 'donee' ? doneeData : warehouseData;
    if (!searchQuery) return data;
    return data.filter(item =>
      item.requester.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.comments.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeTab, donorData, doneeData, warehouseData, searchQuery]);

  const renderStepper = (currentStatus) => {
    const progressPercent = Math.min(Math.max(((currentStatus - 1) / 4) * 100, 0), 100);
    return (
      <View style={styles.stepperContainer}>
        <View style={styles.trackWrapper}>
          <View style={styles.stepperLine} />
          <View style={[styles.stepperFill, { width: `${progressPercent}%` }]} />
        </View>
        <View style={styles.nodesRow}>
          {STATUS_STEPS.map((step, idx) => (
            <View key={idx} style={styles.nodeWrapper}>
              <View style={[styles.nodeCircle, currentStatus >= step.value ? styles.nodeActive : styles.nodeInactive]}>
                {currentStatus > step.value ? (
                  <MaterialCommunityIcons name="check" size={10} color="#fff" />
                ) : (
                  <Text style={styles.nodeNum}>{idx + 1}</Text>
                )}
              </View>
              <Text style={[styles.nodeText, currentStatus >= step.value && styles.nodeTextActive]} numberOfLines={1}>
                {step.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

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

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.menuBtn} onPress={() => setMenuVisible(true)}>
          <MaterialCommunityIcons name="menu" size={28} color="#1e293b" />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>In Process</Text>
          <Text style={styles.subTitle}>Manage active requests</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {['donor', 'donee', 'warehouse'].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color="#94a3b8" />
        <TextInput
          placeholder="Search by name or details..."
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAllData(); }} />}
      >
        {loading ? (
          <ActivityIndicator color="#10B981" size="large" style={{ marginTop: 50 }} />
        ) : filteredData.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="clipboard-blank-outline" size={60} color="#e2e8f0" />
            <Text style={styles.emptyText}>No requests found in {activeTab}</Text>
          </View>
        ) : (
          filteredData.map((item) => (
            <View key={item.dbId} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                  <Text style={styles.reqName}>{item.requester}</Text>
                  <Text style={styles.reqDate}>{item.date} • ID: {item.dbId}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: '#eff6ff' }]}>
                  <Text style={[styles.badgeText, { color: '#2563eb' }]}>
                    {STATUS_STEPS.find(s => s.value === item.status)?.label || 'PENDING'}
                  </Text>
                </View>
              </View>

              <Text style={styles.comments}>{item.comments}</Text>

              {/* Progress Stepper */}
              {item.source !== 'warehouse' && renderStepper(item.status)}

              <View style={styles.cardFooter}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imgScroll}>
                  {item.images.map((img, idx) => (
                    <Image
                      key={idx}
                      source={{ uri: img }}
                      style={styles.thumbnail}
                    />
                  ))}
                </ScrollView>

                <TouchableOpacity
                  style={[styles.actionBtn, item.status === 5 && styles.btnDisabled]}
                  onPress={() => handleUpdateStatus(item)}
                  disabled={updatingId === item.dbId || item.status === 5}
                >
                  {updatingId === item.dbId ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="check-circle-outline" size={16} color="#fff" />
                      <Text style={styles.actionBtnText}>{item.status === 5 ? 'Completed' : 'Next Stage'}</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', marginTop: 40, },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  subTitle: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
  menuBtn: { marginRight: 15, padding: 5 },
  tabContainer: { flexDirection: 'row', padding: 15, gap: 10 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  tabActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  tabText: { fontSize: 11, fontWeight: '800', color: '#64748b' },
  tabTextActive: { color: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingHorizontal: 15, height: 45, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14 },
  list: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 15, marginBottom: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reqName: { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  reqDate: { fontSize: 11, color: '#94a3b8', marginTop: 2, fontWeight: '600' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 9, fontWeight: '900' },
  comments: { fontSize: 13, color: '#475569', marginVertical: 15, fontStyle: 'italic' },

  // Custom Stepper layout to prevent line overflow
  stepperContainer: { marginVertical: 15, paddingHorizontal: 25, justifyContent: 'center' },
  trackWrapper: { position: 'absolute', top: 10, left: 25, right: 25, height: 2 },
  stepperLine: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#f1f5f9' },
  stepperFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#10B981' },
  nodesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nodeWrapper: { alignItems: 'center', width: 55 },
  nodeCircle: { width: 22, height: 22, borderRadius: 11, zIndex: 2, justifyContent: 'center', alignItems: 'center' },
  nodeActive: { backgroundColor: '#10B981' },
  nodeInactive: { backgroundColor: '#e2e8f0' },
  nodeNum: { fontSize: 8, fontWeight: '900', color: '#94a3b8' },
  nodeText: { fontSize: 8, color: '#94a3b8', marginTop: 4, fontWeight: '800', textAlign: 'center' },
  nodeTextActive: { color: '#10B981' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, borderTopWidth: 1, borderTopColor: '#f8fafc', paddingTop: 15 },
  imgScroll: { flex: 1, marginRight: 10 },
  thumbnail: { width: 45, height: 45, borderRadius: 10, marginRight: 8, backgroundColor: '#f1f5f9' },
  actionBtn: { backgroundColor: '#10B981', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12, gap: 6 },
  btnDisabled: { backgroundColor: '#f1f5f9' },
  actionBtnText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#94a3b8', fontSize: 15, fontWeight: '700', marginTop: 10 },

  // Side Menu custom Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sideMenu: { width: width * 0.75, backgroundColor: '#fff', height: '100%', padding: 20, paddingTop: 50 },
  menuBrand: { fontSize: 24, fontWeight: '900', color: '#2563eb', marginBottom: 30 },
  menuLink: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 5 },
  activeLink: { backgroundColor: '#eff6ff' },
  menuText: { marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#334155' },
  activeText: { color: '#2563eb' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9', marginTop: 10 },
  logoutText: { marginLeft: 12, fontSize: 15, fontWeight: '800', color: '#ef4444' },
});

export default RequestsInProcess;


