import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  Image,
} from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');
import APIbase from '../../APIbase';

const BASE_URL = `${APIbase.BASE_URL}/api`;

const IncomingRequestScreen = () => {
  const navigation = useNavigation();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('Donors');
  const [errorMessage, setErrorMessage] = useState(null);

  // Details Modal States
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  // =========================================
  // FETCH DONOR REQUESTS
  // =========================================
  const fetchDonorRequests = async (warehouseId) => {
    try {
      const response = await fetch(
        `${BASE_URL}/Donor/GetDonorRequestsByWarehouse?warehouseId=${warehouseId}`
      );
      const data = await response.json();

      if (response.ok) {
        // Only show pending incoming requests (Status === 0 or null/undefined)
        const filteredData = Array.isArray(data)
          ? data.filter(item => {
              const sVal = (item.Status !== undefined && item.Status !== null) ? item.Status : item.status;
              return sVal === 1 || sVal === 0 || sVal === null || sVal === undefined;
            })
          : [];
        setRequests(filteredData);
      } else {
        setErrorMessage(data?.Message || 'Failed to load donor requests');
        setRequests([]);
      }
    } catch (error) {
      setErrorMessage('Failed to fetch donor requests');
      setRequests([]);
    }
  };

  // =========================================
  // FETCH DONEE REQUESTS
  // =========================================
  const fetchDoneeRequests = async (warehouseId) => {
    try {
      const response = await fetch(
        `${BASE_URL}/Warehouse/getDoneeRequests?warehouseId=${warehouseId}`
      );
      const data = await response.json();

      if (response.ok) {
        const rawData = Array.isArray(data?.Data) ? data.Data : (Array.isArray(data) ? data : []);
        // Only show pending incoming requests (Status === 1 or 0 or null/undefined)
        const filteredData = rawData.filter(item => {
          const sVal = (item.Status !== undefined && item.Status !== null) ? item.Status : item.status;
          return sVal === 1 || sVal === 0 || sVal === null || sVal === undefined;
        });
        const mappedData = filteredData.map(item => {
          let itemsList = item.RequestedItems;
          if (!itemsList || itemsList.length === 0) {
            if (item.Reason && item.Reason !== 'Assistance Request') {
              itemsList = item.Reason.split(',').map((part, index) => ({
                DoneeRequestedItemId: index,
                DoneeRequestId: item.DoneeRequestId,
                ItemType: part.trim(),
                RequesItemId: null
              }));
            } else {
              itemsList = [];
            }
          }
          return {
            ...item,
            Comments: item.Reason || 'Donee Assistance Request',
            RequestedItems: itemsList
          };
        });
        setRequests(mappedData);
      } else {
        setErrorMessage(data?.Message || 'Failed to load donee requests');
        setRequests([]);
      }
    } catch (error) {
      setErrorMessage('Failed to fetch donee requests');
      setRequests([]);
    }
  };

  // =========================================
  // FETCH WAREHOUSE REQUESTS
  // =========================================
  const fetchWarehouseRequests = async (warehouseId) => {
    try {
      const response = await fetch(
        `${BASE_URL}/Warehouse/GetWarehouseRequestsByWarehouse?warehouseId=${warehouseId}`
      );
      const data = await response.json();

      if (response.ok) {
        const rawData = Array.isArray(data) ? data : (data?.Data || []);
        // Filter incoming requests (e.g., Status != 3) if needed, just showing all for now
        setRequests(rawData);
      } else {
        setErrorMessage(data?.Message || 'Failed to load warehouse requests');
        setRequests([]);
      }
    } catch (error) {
      setErrorMessage('Failed to fetch warehouse requests');
      setRequests([]);
    }
  };

  // =========================================
  // ACCEPT DONOR REQUEST
  // =========================================
  const acceptDonorRequest = async (donorRequestId) => {
    try {
      setProcessingId(donorRequestId);
      const response = await fetch(
        `${BASE_URL}/DonorRequest/UpdateDonorRequestStatus?donorRequestId=${donorRequestId}&status=3`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Remove from UI instantly
        setRequests(prev => prev.filter(req => req.DonorRequestId !== donorRequestId));
        setDetailsVisible(false);
        Alert.alert('Success', 'Donation request accepted and assigned.');
      } else {
        Alert.alert('Error', data?.Message || 'Failed to update request');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while updating request');
    } finally {
      setProcessingId(null);
    }
  };

  // =========================================
  // ACCEPT DONEE REQUEST
  // =========================================
  const acceptDoneeRequest = async (doneeRequestId) => {
    try {
      setProcessingId(doneeRequestId);
      const response = await fetch(
        `${BASE_URL}/Donee/UpdateDoneeRequestStatus?doneeRequestId=${doneeRequestId}&status=3`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Remove from UI instantly
        setRequests(prev => prev.filter(req => req.DoneeRequestId !== doneeRequestId));
        setDetailsVisible(false);
        Alert.alert('Success', 'Donee request accepted successfully.');
      } else {
        Alert.alert('Error', data?.Message || 'Failed to update request');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while updating request');
    } finally {
      setProcessingId(null);
    }
  };

  // =========================================
  // MAIN FETCH HANDLER
  // =========================================
  const handleFetchData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const userData = await AsyncStorage.getItem('user');
      const parsedUser = userData ? JSON.parse(userData) : null;
      const warehouseId = parsedUser?.WareHouseId || parsedUser?.WarehouseId;

      if (!warehouseId) {
        setErrorMessage('Warehouse ID not found. Please login again.');
        setLoading(false);
        return;
      }

      if (activeTab === 'Donors') {
        await fetchDonorRequests(warehouseId);
      } else if (activeTab === 'Donees') {
        await fetchDoneeRequests(warehouseId);
      } else {
        await fetchWarehouseRequests(warehouseId);
      }
    } catch (error) {
      setErrorMessage('Something went wrong during fetch');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    handleFetchData();
  }, [handleFetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    handleFetchData();
  };

  // =========================================
  // HANDLE ACCEPT LOGIC
  // =========================================
  const handleAccept = (item) => {
    if (activeTab === 'Donors') {
      acceptDonorRequest(item?.DonorRequestId);
    } else if (activeTab === 'Donees') {
      acceptDoneeRequest(item.DoneeRequestId);
    }
  };

  const handleDoneeHold = (item) => {
    if (!item.RequestedItems || item.RequestedItems.length === 0) {
      Alert.alert('Hold Request', 'This request has no items to pre-fill.');
      return;
    }

    Alert.alert(
      'Hold & Request Stock',
      'Do you want to put this donee request on hold and request these items from another warehouse?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Navigate',
          onPress: () => {
            navigation.navigate('ReqToWarehouse', {
              prefilledItems: item.RequestedItems,
              isFromIncoming: true,
              doneeRequestId: item.DoneeRequestId,
              comments: `Requested on behalf of Donee #${item.DoneeRequestId} (${item.Name || 'Anonymous'}). Request details: ${item.Comments}`
            });
          }
        }
      ]
    );
  };

  const openDetails = (item) => {
    setSelectedItem(item);
    setDetailsVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.menuBtn}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>INCOMING QUEUE</Text>
          <Text style={styles.headerSubtitle}>Operational intake management</Text>
        </View>
      </View>

      {/* TABS */}
      <View style={styles.topNavbar}>
        {[
          { key: 'Donors', icon: 'account-heart' },
          { key: 'Donees', icon: 'hand-heart' },
          { key: 'Warehouses', icon: 'warehouse' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.navTab, activeTab === tab.key && styles.activeNavTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <MaterialCommunityIcons
              name={tab.icon}
              size={18}
              color={activeTab === tab.key ? '#FFF' : '#64748B'}
            />
            <Text style={[styles.navTabText, activeTab === tab.key && styles.activeNavTabText]}>
              {tab.key}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* CONTENT FEED */}
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Loading Queue...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle-outline" size={50} color="#ef4444" />
          <Text style={styles.errorSubtitle}>{errorMessage}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {requests.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="tray-full" size={80} color="#cbd5e1" />
              <Text style={styles.emptyText}>Queue is clear!</Text>
              <Text style={styles.emptySub}>No incoming {activeTab.toLowerCase()} requests.</Text>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {requests.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.card}
                  activeOpacity={0.8}
                  onPress={() => openDetails(item)}
                  onLongPress={() => {
                    if (activeTab === 'Donees') {
                      handleDoneeHold(item);
                    }
                  }}
                >
                  <View style={styles.cardBody}>
                    <View style={styles.cardHeader}>
                      <Text style={styles.dateText}>
                        {activeTab === 'Donors'
                          ? (item?.DonationDate ? new Date(item.DonationDate).toLocaleDateString() : 'Pending')
                          : (item?.RequestDate ? new Date(item.RequestDate).toLocaleDateString() : 'Pending')}
                      </Text>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>NEW</Text>
                      </View>
                    </View>

                    <Text style={styles.itemTitle} numberOfLines={2}>
                      {activeTab === 'Donors'
                        ? (item?.Comments || 'Donation Request')
                        : activeTab === 'Donees'
                          ? `Recipient: ${item?.Name || 'User ' + item?.UserId}`
                          : (item?.Notes || `Warehouse Request #${item?.WarehouseRequestId}`)}
                    </Text>

                    {activeTab === 'Donees' && (
                      <Text style={{ fontSize: 11, color: '#4f46e5', fontWeight: '700', marginBottom: 5 }} numberOfLines={1}>
                        Items: {item?.Comments}
                      </Text>
                    )}

                    <Text style={styles.donorText}>
                      {activeTab === 'Donors'
                        ? (item?.Name || 'Anonymous Donor')
                        : activeTab === 'Donees'
                          ? `Donee ID: #${item?.DoneeRequestId}`
                          : `From: ${item?.RequestingWarehouseName || 'Warehouse ' + item?.RequestingWarehouseId}`}
                    </Text>

                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.cardAcceptBtn}
                        onPress={() => handleAccept(item)}
                      >
                        <Text style={styles.btnText}>ACCEPT</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.viewBtn}
                        onPress={() => openDetails(item)}
                      >
                        <MaterialCommunityIcons name="eye-outline" size={16} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* DETAILS MODAL (ONE FRAME FOR ALL) */}
      <Modal
        visible={detailsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalDragHandle} />

            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Request Details</Text>
                <Text style={styles.modalSubtitle}>{activeTab} Intelligence</Text>
              </View>
              <TouchableOpacity onPress={() => setDetailsVisible(false)}>
                <MaterialCommunityIcons name="close-circle" size={32} color="#cbd5e1" />
              </TouchableOpacity>
            </View>

            {selectedItem && (
              <ScrollView showsVerticalScrollIndicator={false} style={styles.modalBody}>
                {/* Status Section */}
                <View style={styles.detailCard}>
                  <Text style={styles.detailLabel}>INCOMING FROM</Text>
                  <View style={styles.senderInfo}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {activeTab === 'Warehouses'
                          ? (selectedItem.RequestingWarehouseName || 'W').charAt(0).toUpperCase()
                          : (selectedItem.Name || 'A').charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.senderName}>
                        {activeTab === 'Warehouses'
                          ? (selectedItem.RequestingWarehouseName || 'Warehouse ' + selectedItem.RequestingWarehouseId)
                          : (selectedItem.Name || 'Anonymous')}
                      </Text>
                      <Text style={styles.senderMeta}>
                        ID: #{selectedItem.DonorRequestId || selectedItem.DoneeRequestId || selectedItem.WarehouseRequestId}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Content Section */}
                <View style={styles.detailCard}>
                  <Text style={styles.detailLabel}>REQUIREMENTS / COMMENTS</Text>
                  <Text style={styles.detailValue}>
                    {activeTab === 'Warehouses'
                      ? (selectedItem.Notes || 'No notes provided.')
                      : (selectedItem.Comments || 'No specific comments provided for this request.')}
                  </Text>
                </View>

                {/* Date Section */}
                <View style={styles.detailCard}>
                  <Text style={styles.detailLabel}>SCHEDULED ON</Text>
                  <View style={styles.row}>
                    <MaterialCommunityIcons name="calendar-clock" size={20} color="#2563eb" />
                    <Text style={[styles.detailValue, { marginLeft: 10, marginTop: 0 }]}>
                      {activeTab === 'Donors'
                        ? new Date(selectedItem.DonationDate).toLocaleString()
                        : new Date(selectedItem.RequestDate).toLocaleString()}
                    </Text>
                  </View>
                </View>

                {/* Photo Section if exists */}
                {selectedItem.DonationImageUrl && (
                  <View style={styles.detailCard}>
                    <Text style={styles.detailLabel}>ATTACHED PHOTOS</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                      {selectedItem.DonationImageUrl.split(',').map((url, index) => (
                        <Image
                          key={index}
                          source={{ uri: url.trim().startsWith('http') ? url.trim() : `${BASE_URL.replace('/api', '')}/${url.trim().replace('~', '')}` }}
                          style={styles.detailImage}
                        />
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Location Section */}
                {(selectedItem.Latitude && selectedItem.Longitude) && (
                  <View style={styles.detailCard}>
                    <Text style={styles.detailLabel}>PICKUP COORDINATES</Text>
                    <Text style={styles.detailValue}>
                      Lat: {selectedItem.Latitude.toFixed(4)} | Lng: {selectedItem.Longitude.toFixed(4)}
                    </Text>
                  </View>
                )}

                {/* Donee Requested Items breakdown */}
                {activeTab === 'Donees' && selectedItem.RequestedItems && selectedItem.RequestedItems.length > 0 && (
                  <View style={styles.detailCard}>
                    <Text style={styles.detailLabel}>ITEMS REQUESTED</Text>
                    <View style={{ gap: 8, marginTop: 5 }}>
                      {selectedItem.RequestedItems.map((item, idx) => (
                        <View key={idx} style={styles.itemRowBadge}>
                          <MaterialCommunityIcons name="tag-outline" size={16} color="#6366f1" />
                          <Text style={styles.itemRowText}>{item.ItemType}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                <View style={{ height: 30 }} />
              </ScrollView>
            )}

            {/* Modal Actions */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setDetailsVisible(false)}
              >
                <Text style={styles.modalCancelText}>CLOSE</Text>
              </TouchableOpacity>

              {activeTab === 'Donees' && (
                <TouchableOpacity
                  style={[styles.modalHoldBtn]}
                  onPress={() => {
                    setDetailsVisible(false);
                    handleDoneeHold(selectedItem);
                  }}
                >
                  <MaterialCommunityIcons name="hand-heart" size={20} color="#FFF" />
                  <Text style={styles.modalHoldText}>HOLD & REQ</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.modalAcceptBtn, processingId && { opacity: 0.7 }]}
                onPress={() => handleAccept(selectedItem)}
                disabled={!!processingId}
              >
                {processingId ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="check-all" size={20} color="#FFF" />
                    <Text style={styles.modalAcceptText}>CONFIRM ACCEPT</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', marginTop: 40 },
  header: { paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  menuBtn: { marginRight: 15 },
  headerTextContainer: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '900', color: '#1E293B', letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  topNavbar: { flexDirection: 'row', paddingHorizontal: 15, paddingVertical: 15, backgroundColor: '#FFF' },
  navTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, marginHorizontal: 4, borderRadius: 14, backgroundColor: '#F1F5F9' },
  activeNavTab: { backgroundColor: '#10B981' },
  navTabText: { marginLeft: 8, fontSize: 12, fontWeight: '700', color: '#64748B' },
  activeNavTabText: { color: '#FFF' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#64748B', fontWeight: '700' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorSubtitle: { color: '#ef4444', fontWeight: '700', marginTop: 10, textAlign: 'center' },
  retryBtn: { marginTop: 15, backgroundColor: '#2563eb', paddingHorizontal: 25, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: '#FFF', fontWeight: '800' },
  scrollContent: { padding: 15 },
  emptyContainer: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: '#1E293B', fontSize: 20, fontWeight: '900', marginTop: 20 },
  emptySub: { color: '#94A3B8', fontSize: 14, marginTop: 5 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { backgroundColor: '#FFF', width: (width / 2) - 22, borderRadius: 20, marginBottom: 15, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, borderWidth: 1, borderColor: '#f1f5f9' },
  cardBody: { padding: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  dateText: { fontSize: 10, color: '#94A3B8', fontWeight: '800' },
  typeBadge: { backgroundColor: '#eff6ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  typeBadgeText: { fontSize: 8, fontWeight: '900', color: '#2563eb' },
  itemTitle: { fontSize: 14, fontWeight: '900', color: '#1E293B', height: 40 },
  donorText: { fontSize: 11, color: '#64748B', marginTop: 5, marginBottom: 15, fontWeight: '600' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  cardAcceptBtn: { flex: 1, backgroundColor: '#10B981', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  viewBtn: { width: 40, backgroundColor: '#F59E0B', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFF', fontSize: 10, fontWeight: '900' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: 25, maxHeight: height * 0.85 },
  modalDragHandle: { width: 40, height: 5, backgroundColor: '#f1f5f9', borderRadius: 10, alignSelf: 'center', marginBottom: 20 },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 24, fontWeight: '900', color: '#1E293B' },
  modalSubtitle: { fontSize: 12, color: '#2563eb', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  modalBody: { marginBottom: 20 },
  detailCard: { backgroundColor: '#f8fafc', padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: '#f1f5f9' },
  detailLabel: { fontSize: 10, fontWeight: '900', color: '#94A3B8', letterSpacing: 1, marginBottom: 10 },
  senderInfo: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  senderName: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  senderMeta: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  detailValue: { fontSize: 14, fontWeight: '700', color: '#334155', lineHeight: 22, marginTop: 5 },
  detailImage: { width: 140, height: 140, borderRadius: 15, marginRight: 10, backgroundColor: '#f1f5f9' },
  row: { flexDirection: 'row', alignItems: 'center' },
  modalFooter: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 20, paddingBottom: 10 },
  modalCancelBtn: { flex: 1, backgroundColor: '#f1f5f9', paddingVertical: 15, borderRadius: 15, alignItems: 'center' },
  modalCancelText: { color: '#64748B', fontWeight: '900', fontSize: 12 },
  modalAcceptBtn: { flex: 2, backgroundColor: '#10B981', paddingVertical: 15, borderRadius: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  modalAcceptText: { color: '#FFF', fontWeight: '900', fontSize: 12 },
  modalHoldBtn: { flex: 2, backgroundColor: '#f59e0b', paddingVertical: 15, borderRadius: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  modalHoldText: { color: '#FFF', fontWeight: '900', fontSize: 12 },
  itemRowBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  itemRowText: { fontSize: 13, fontWeight: '700', color: '#4f46e5' },
});

export default IncomingRequestScreen;





// import React, { useState, useEffect, useCallback } from 'react';
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   StyleSheet,
//   SafeAreaView,
//   StatusBar,
//   Dimensions,
//   RefreshControl,
//   ActivityIndicator,
//   Alert,
//   Modal,
//   Image,
// } from 'react-native';

// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useNavigation } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { width, height } = Dimensions.get('window');

// // ─── CHANGE YOUR IP HERE ────────────────────────────────────────────────────
// const BASE_URL = `${APIbase.BASE_URL}/api/`;
// const IMAGE_BASE = APIbase.BASE_URL;
// // ────────────────────────────────────────────────────────────────────────────

// const IncomingRequestScreen = () => {
//   const navigation = useNavigation();

//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [activeTab, setActiveTab] = useState('Donors');
//   const [errorMessage, setErrorMessage] = useState(null);

//   const [selectedItem, setSelectedItem] = useState(null);
//   const [detailsVisible, setDetailsVisible] = useState(false);
//   const [processingId, setProcessingId] = useState(null);

//   // =========================================================================
//   // FETCH DONOR REQUESTS
//   // =========================================================================
//   const fetchDonorRequests = async (warehouseId) => {
//     const response = await fetch(
//       `${BASE_URL}/Donor/GetDonorRequestsByWarehouse?warehouseId=${warehouseId}`
//     );
//     const data = await response.json();
//     if (!response.ok) throw new Error(data?.Message || 'Failed to load donor requests');
//     const raw = Array.isArray(data) ? data : (data?.$values || data?.Data || []);
//     // Status 1 = Pending (newly submitted, not yet accepted by warehouse)
//     return raw.filter(item => item.Status === 1 || item.Status === 0 || item.Status === null);
//   };

//   // =========================================================================
//   // FETCH DONEE REQUESTS
//   // NOTE: Your backend getDoneeRequests now returns RequestedItems too (see backend fix below)
//   // =========================================================================
//   const fetchDoneeRequests = async (warehouseId) => {
//     const response = await fetch(
//       `${BASE_URL}/Warehouse/getDoneeRequests?warehouseId=${warehouseId}`
//     );
//     const data = await response.json();
//     if (!response.ok) throw new Error(data?.Message || 'Failed to load donee requests');

//     const raw = Array.isArray(data) ? data : (data?.$values || data?.Data || []);

//     return raw
//       .filter(item => item.Status === 1 || item.Status === 0 || item.Status === null)
//       .map(item => {
//         // Normalize RequestedItems — handle both $values wrapper and plain array
//         let itemsList = item.RequestedItems;
//         if (itemsList && itemsList.$values) itemsList = itemsList.$values;
//         if (!Array.isArray(itemsList)) itemsList = [];
//         return { ...item, RequestedItems: itemsList };
//       });
//   };

//   // =========================================================================
//   // FETCH WAREHOUSE REQUESTS
//   // =========================================================================
//   const fetchWarehouseRequests = async (warehouseId) => {
//     const response = await fetch(
//       `${BASE_URL}/Api/Warehouse/GetWarehouseRequestsByWarehouse?warehouseId=${warehouseId}`
//     );
//     const data = await response.json();
//     if (!response.ok) throw new Error(data?.Message || 'Failed to load warehouse requests');
//     const raw = Array.isArray(data) ? data : (data?.$values || data?.Data || []);
//     return raw;
//   };

//   // =========================================================================
//   // ACCEPT DONOR REQUEST → status 2 (Accepted)
//   // =========================================================================
//   const acceptDonorRequest = async (donorRequestId) => {
//     setProcessingId(donorRequestId);
//     try {
//       const response = await fetch(
//         `${BASE_URL}/api/DonorRequest/UpdateDonorRequestStatus?donorRequestId=${donorRequestId}&status=2`,
//         { method: 'PUT', headers: { 'Content-Type': 'application/json' } }
//       );
//       const data = await response.json();
//       if (!response.ok) throw new Error(data?.Message || 'Failed to update request');
//       setRequests(prev => prev.filter(req => req.DonorRequestId !== donorRequestId));
//       setDetailsVisible(false);
//       Alert.alert('✅ Accepted', 'Donor request accepted successfully.');
//     } catch (e) {
//       Alert.alert('Error', e.message || 'Something went wrong');
//     } finally {
//       setProcessingId(null);
//     }
//   };

//   // =========================================================================
//   // ACCEPT DONEE REQUEST → status 2 (Accepted)
//   // =========================================================================
//   const acceptDoneeRequest = async (doneeRequestId) => {
//     setProcessingId(doneeRequestId);
//     try {
//       const response = await fetch(
//         `${BASE_URL}/api/DoneeRequest/updateDoneeRequestStatus?doneeRequestId=${doneeRequestId}&status=2`,
//         { method: 'PUT', headers: { 'Content-Type': 'application/json' } }
//       );
//       const data = await response.json();
//       if (!response.ok) throw new Error(data?.Message || 'Failed to update request');
//       setRequests(prev => prev.filter(req => req.DoneeRequestId !== doneeRequestId));
//       setDetailsVisible(false);
//       Alert.alert('✅ Accepted', 'Donee request accepted successfully.');
//     } catch (e) {
//       Alert.alert('Error', e.message || 'Something went wrong');
//     } finally {
//       setProcessingId(null);
//     }
//   };

//   // =========================================================================
//   // MAIN FETCH
//   // =========================================================================
//   const handleFetchData = useCallback(async () => {
//     setLoading(true);
//     setErrorMessage(null);
//     try {
//       const userData = await AsyncStorage.getItem('user');
//       const parsedUser = userData ? JSON.parse(userData) : null;
//       const warehouseId = parsedUser?.WareHouseId || parsedUser?.WarehouseId;

//       if (!warehouseId) {
//         setErrorMessage('Warehouse ID not found. Please login again.');
//         return;
//       }

//       let result = [];
//       if (activeTab === 'Donors') result = await fetchDonorRequests(warehouseId);
//       else if (activeTab === 'Donees') result = await fetchDoneeRequests(warehouseId);
//       else result = await fetchWarehouseRequests(warehouseId);

//       setRequests(result);
//     } catch (e) {
//       setErrorMessage(e.message || 'Something went wrong');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [activeTab]);

//   useEffect(() => { handleFetchData(); }, [handleFetchData]);

//   const onRefresh = () => { setRefreshing(true); handleFetchData(); };

//   // =========================================================================
//   // ACCEPT HANDLER
//   // =========================================================================
//   const handleAccept = (item) => {
//     if (activeTab === 'Donors') acceptDonorRequest(item?.DonorRequestId);
//     else if (activeTab === 'Donees') acceptDoneeRequest(item?.DoneeRequestId);
//   };

//   // =========================================================================
//   // HOLD & PREFILL → ReqToWarehouse
//   // Maps DoneeRequestedItem fields to the format ReqToWarehouse expects
//   // =========================================================================
//   const handleDoneeHold = (item) => {
//     const items = item?.RequestedItems || [];
//     if (items.length === 0) {
//       Alert.alert(
//         'No Items',
//         'This donee request has no item details to prefill. You can still navigate and fill manually.',
//         [
//           { text: 'Cancel', style: 'cancel' },
//           {
//             text: 'Navigate Anyway',
//             onPress: () => navigation.navigate('ReqToWarehouse', {
//               prefilledItems: [],
//               isFromIncoming: true,
//               doneeRequestId: item.DoneeRequestId,
//               comments: `Requested on behalf of Donee #${item.DoneeRequestId}`,
//             }),
//           },
//         ]
//       );
//       return;
//     }

//     Alert.alert(
//       '📦 Hold & Request Stock',
//       `Put Donee #${item.DoneeRequestId} on hold and request ${items.length} item type(s) from another warehouse?`,
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Yes, Navigate',
//           onPress: () => {
//             // Map backend fields → what ReqToWarehouse prefillItems expects
//             const prefilledItems = items.map(i => ({
//               // These are DoneeRequestedItem fields from backend
//               ItemType: i.ItemType || 'Unknown',
//               Category: i.Category || '',
//               Season: i.Season || '',
//               Size: i.Age || '',          // backend stores size in "Age" field
//               Quantity: i.Quantity || 1,
//               // Also pass raw fields for flexibility
//               RequestedItemId: i.RequestedItemId,
//               DoneeRequestId: i.DoneeRequestId,
//             }));

//             setDetailsVisible(false);
//             navigation.navigate('ReqToWarehouse', {
//               prefilledItems,
//               isFromIncoming: true,
//               doneeRequestId: item.DoneeRequestId,
//               comments: `Stock needed for Donee Request #${item.DoneeRequestId}. Items: ${
//                 items.map(i => `${i.ItemType} (x${i.Quantity})`).join(', ')
//               }`,
//             });
//           },
//         },
//       ]
//     );
//   };

//   const openDetails = (item) => { setSelectedItem(item); setDetailsVisible(true); };

//   // =========================================================================
//   // IMAGE URL HELPER
//   // =========================================================================
//   const resolveImageUrl = (rawUrl) => {
//     if (!rawUrl) return null;
//     const url = rawUrl.trim().replace(/^~/, '');
//     if (url.startsWith('http')) return url;
//     return `${IMAGE_BASE}/${url.replace(/^\//, '')}`;
//   };

//   // =========================================================================
//   // RENDER ITEM SUMMARY (for card)
//   // =========================================================================
//   const renderItemSummary = (item) => {
//     if (activeTab !== 'Donees') return null;
//     const items = item?.RequestedItems || [];
//     if (items.length === 0) return null;

//     const summary = items
//       .slice(0, 2)
//       .map(i => `${i.ItemType}${i.Quantity > 1 ? ` ×${i.Quantity}` : ''}`)
//       .join(', ');
//     const extra = items.length > 2 ? ` +${items.length - 2} more` : '';

//     return (
//       <Text style={styles.itemSummaryText} numberOfLines={1}>
//         📦 {summary}{extra}
//       </Text>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

//       {/* HEADER */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.menuBtn}>
//           <MaterialCommunityIcons name="chevron-left" size={32} color="#0f172a" />
//         </TouchableOpacity>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.headerTitle}>INCOMING QUEUE</Text>
//           <Text style={styles.headerSubtitle}>Operational intake management</Text>
//         </View>
//       </View>

//       {/* TABS */}
//       <View style={styles.topNavbar}>
//         {[
//           { key: 'Donors', icon: 'account-heart' },
//           { key: 'Donees', icon: 'hand-heart' },
//           { key: 'Warehouses', icon: 'warehouse' },
//         ].map((tab) => (
//           <TouchableOpacity
//             key={tab.key}
//             style={[styles.navTab, activeTab === tab.key && styles.activeNavTab]}
//             onPress={() => setActiveTab(tab.key)}
//           >
//             <MaterialCommunityIcons
//               name={tab.icon}
//               size={18}
//               color={activeTab === tab.key ? '#FFF' : '#64748B'}
//             />
//             <Text style={[styles.navTabText, activeTab === tab.key && styles.activeNavTabText]}>
//               {tab.key}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>

//       {/* CONTENT */}
//       {loading ? (
//         <View style={styles.loaderContainer}>
//           <ActivityIndicator size="large" color="#2563eb" />
//           <Text style={styles.loadingText}>Loading Queue...</Text>
//         </View>
//       ) : errorMessage ? (
//         <View style={styles.errorContainer}>
//           <MaterialCommunityIcons name="alert-circle-outline" size={50} color="#ef4444" />
//           <Text style={styles.errorSubtitle}>{errorMessage}</Text>
//           <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
//             <Text style={styles.retryText}>Retry</Text>
//           </TouchableOpacity>
//         </View>
//       ) : (
//         <ScrollView
//           contentContainerStyle={styles.scrollContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         >
//           {requests.length === 0 ? (
//             <View style={styles.emptyContainer}>
//               <MaterialCommunityIcons name="tray-full" size={80} color="#cbd5e1" />
//               <Text style={styles.emptyText}>Queue is clear!</Text>
//               <Text style={styles.emptySub}>No incoming {activeTab.toLowerCase()} requests.</Text>
//             </View>
//           ) : (
//             <View style={styles.gridContainer}>
//               {requests.map((item, index) => (
//                 <TouchableOpacity
//                   key={index}
//                   style={styles.card}
//                   activeOpacity={0.8}
//                   onPress={() => openDetails(item)}
//                   onLongPress={() => activeTab === 'Donees' && handleDoneeHold(item)}
//                 >
//                   <View style={styles.cardBody}>
//                     <View style={styles.cardHeader}>
//                       <Text style={styles.dateText}>
//                         {activeTab === 'Donors'
//                           ? (item?.DonationDate ? new Date(item.DonationDate).toLocaleDateString() : 'Pending')
//                           : (item?.RequestDate ? new Date(item.RequestDate).toLocaleDateString() : 'Pending')}
//                       </Text>
//                       <View style={styles.typeBadge}>
//                         <Text style={styles.typeBadgeText}>NEW</Text>
//                       </View>
//                     </View>

//                     <Text style={styles.itemTitle} numberOfLines={2}>
//                       {activeTab === 'Donors'
//                         ? (item?.Comments || 'Donation Request')
//                         : activeTab === 'Donees'
//                           ? `Donee #${item?.DoneeRequestId}`
//                           : (item?.Notes || `Warehouse Req #${item?.WarehouseRequestId}`)}
//                     </Text>

//                     {renderItemSummary(item)}

//                     <Text style={styles.donorText}>
//                       {activeTab === 'Donors'
//                         ? (item?.Name || `User #${item?.UserId}`)
//                         : activeTab === 'Donees'
//                           ? `User ID: ${item?.UserId}`
//                           : `From: WH #${item?.RequestingWarehouseId}`}
//                     </Text>

//                     <View style={styles.actionRow}>
//                       <TouchableOpacity style={styles.cardAcceptBtn} onPress={() => handleAccept(item)}>
//                         <Text style={styles.btnText}>ACCEPT</Text>
//                       </TouchableOpacity>
//                       <TouchableOpacity style={styles.viewBtn} onPress={() => openDetails(item)}>
//                         <MaterialCommunityIcons name="eye-outline" size={16} color="#FFF" />
//                       </TouchableOpacity>
//                     </View>
//                   </View>
//                 </TouchableOpacity>
//               ))}
//             </View>
//           )}
//         </ScrollView>
//       )}

//       {/* ================================================================== */}
//       {/* DETAILS MODAL                                                       */}
//       {/* ================================================================== */}
//       <Modal visible={detailsVisible} transparent animationType="slide" onRequestClose={() => setDetailsVisible(false)}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalDragHandle} />

//             <View style={styles.modalHeaderRow}>
//               <View>
//                 <Text style={styles.modalTitle}>Request Details</Text>
//                 <Text style={styles.modalSubtitle}>{activeTab} Intelligence</Text>
//               </View>
//               <TouchableOpacity onPress={() => setDetailsVisible(false)}>
//                 <MaterialCommunityIcons name="close-circle" size={32} color="#cbd5e1" />
//               </TouchableOpacity>
//             </View>

//             {selectedItem && (
//               <ScrollView showsVerticalScrollIndicator={false} style={styles.modalBody}>

//                 {/* ── FROM ── */}
//                 <View style={styles.detailCard}>
//                   <Text style={styles.detailLabel}>INCOMING FROM</Text>
//                   <View style={styles.senderInfo}>
//                     <View style={styles.avatar}>
//                       <Text style={styles.avatarText}>
//                         {activeTab === 'Warehouses'
//                           ? (selectedItem.RequestingWarehouseName || 'W').charAt(0).toUpperCase()
//                           : (selectedItem.Name || 'U').charAt(0).toUpperCase()}
//                       </Text>
//                     </View>
//                     <View>
//                       <Text style={styles.senderName}>
//                         {activeTab === 'Warehouses'
//                           ? (selectedItem.RequestingWarehouseName || `Warehouse #${selectedItem.RequestingWarehouseId}`)
//                           : (selectedItem.Name || `User #${selectedItem.UserId}`)}
//                       </Text>
//                       <Text style={styles.senderMeta}>
//                         ID: #{selectedItem.DonorRequestId || selectedItem.DoneeRequestId || selectedItem.WarehouseRequestId}
//                       </Text>
//                     </View>
//                   </View>
//                 </View>

//                 {/* ── REQUESTED ITEMS (Donee only) ── */}
//                 {activeTab === 'Donees' && (
//                   <View style={styles.detailCard}>
//                     <Text style={styles.detailLabel}>
//                       REQUESTED ITEMS {selectedItem.RequestedItems?.length > 0 ? `(${selectedItem.RequestedItems.length})` : ''}
//                     </Text>

//                     {!selectedItem.RequestedItems || selectedItem.RequestedItems.length === 0 ? (
//                       <Text style={styles.noItemsText}>No item details available.</Text>
//                     ) : (
//                       <View style={{ gap: 8, marginTop: 6 }}>
//                         {selectedItem.RequestedItems.map((ri, idx) => (
//                           <View key={idx} style={styles.itemDetailRow}>
//                             {/* Item type + quantity */}
//                             <View style={styles.itemDetailLeft}>
//                               <MaterialCommunityIcons name="hanger" size={18} color="#6366f1" />
//                               <View style={{ marginLeft: 10, flex: 1 }}>
//                                 <Text style={styles.itemDetailName}>{ri.ItemType || 'Unknown Item'}</Text>
//                                 <View style={styles.itemDetailMeta}>
//                                   {ri.Category ? (
//                                     <View style={styles.metaChip}>
//                                       <Text style={styles.metaChipText}>{ri.Category}</Text>
//                                     </View>
//                                   ) : null}
//                                   {ri.Season ? (
//                                     <View style={[styles.metaChip, { backgroundColor: '#f0fdf4' }]}>
//                                       <Text style={[styles.metaChipText, { color: '#16a34a' }]}>{ri.Season}</Text>
//                                     </View>
//                                   ) : null}
//                                   {ri.Age ? (
//                                     <View style={[styles.metaChip, { backgroundColor: '#fef3c7' }]}>
//                                       <Text style={[styles.metaChipText, { color: '#92400e' }]}>Size: {ri.Age}</Text>
//                                     </View>
//                                   ) : null}
//                                 </View>
//                               </View>
//                             </View>
//                             {/* Quantity badge */}
//                             <View style={styles.qtyBadge}>
//                               <Text style={styles.qtyBadgeText}>×{ri.Quantity || 1}</Text>
//                             </View>
//                           </View>
//                         ))}
//                       </View>
//                     )}
//                   </View>
//                 )}

//                 {/* ── COMMENTS ── */}
//                 <View style={styles.detailCard}>
//                   <Text style={styles.detailLabel}>REQUIREMENTS / COMMENTS</Text>
//                   <Text style={styles.detailValue}>
//                     {activeTab === 'Warehouses'
//                       ? (selectedItem.Notes || 'No notes provided.')
//                       : (selectedItem.Comments || 'No specific comments provided.')}
//                   </Text>
//                 </View>

//                 {/* ── DATE ── */}
//                 <View style={styles.detailCard}>
//                   <Text style={styles.detailLabel}>DATE</Text>
//                   <View style={styles.row}>
//                     <MaterialCommunityIcons name="calendar-clock" size={20} color="#2563eb" />
//                     <Text style={[styles.detailValue, { marginLeft: 10, marginTop: 0 }]}>
//                       {activeTab === 'Donors'
//                         ? (selectedItem.DonationDate ? new Date(selectedItem.DonationDate).toLocaleString() : 'N/A')
//                         : (selectedItem.RequestDate ? new Date(selectedItem.RequestDate).toLocaleString() : 'N/A')}
//                     </Text>
//                   </View>
//                 </View>

//                 {/* ── PHOTOS ── */}
//                 {selectedItem.DonationImageUrl && (
//                   <View style={styles.detailCard}>
//                     <Text style={styles.detailLabel}>ATTACHED PHOTOS</Text>
//                     <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
//                       {selectedItem.DonationImageUrl.split(',').map((url, i) => {
//                         const resolved = resolveImageUrl(url.trim());
//                         return resolved ? (
//                           <Image key={i} source={{ uri: resolved }} style={styles.detailImage} />
//                         ) : null;
//                       })}
//                     </ScrollView>
//                   </View>
//                 )}

//                 {/* ── LOCATION ── */}
//                 {selectedItem.Latitude && selectedItem.Longitude && (
//                   <View style={styles.detailCard}>
//                     <Text style={styles.detailLabel}>PICKUP COORDINATES</Text>
//                     <Text style={styles.detailValue}>
//                       Lat: {Number(selectedItem.Latitude).toFixed(4)} | Lng: {Number(selectedItem.Longitude).toFixed(4)}
//                     </Text>
//                   </View>
//                 )}

//                 <View style={{ height: 30 }} />
//               </ScrollView>
//             )}

//             {/* MODAL FOOTER */}
//             <View style={styles.modalFooter}>
//               <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setDetailsVisible(false)}>
//                 <Text style={styles.modalCancelText}>CLOSE</Text>
//               </TouchableOpacity>

//               {activeTab === 'Donees' && (
//                 <TouchableOpacity
//                   style={styles.modalHoldBtn}
//                   onPress={() => handleDoneeHold(selectedItem)}
//                 >
//                   <MaterialCommunityIcons name="package-variant" size={18} color="#FFF" />
//                   <Text style={styles.modalHoldText}>HOLD & REQ</Text>
//                 </TouchableOpacity>
//               )}

//               <TouchableOpacity
//                 style={[styles.modalAcceptBtn, processingId && { opacity: 0.7 }]}
//                 onPress={() => handleAccept(selectedItem)}
//                 disabled={!!processingId}
//               >
//                 {processingId ? (
//                   <ActivityIndicator color="#FFF" size="small" />
//                 ) : (
//                   <>
//                     <MaterialCommunityIcons name="check-all" size={20} color="#FFF" />
//                     <Text style={styles.modalAcceptText}>CONFIRM ACCEPT</Text>
//                   </>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#F8FAFC', marginTop: 40 },
//   header: { paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
//   menuBtn: { marginRight: 15 },
//   headerTextContainer: { flex: 1 },
//   headerTitle: { fontSize: 18, fontWeight: '900', color: '#1E293B', letterSpacing: 0.5 },
//   headerSubtitle: { fontSize: 11, color: '#64748B', fontWeight: '600' },
//   topNavbar: { flexDirection: 'row', paddingHorizontal: 15, paddingVertical: 15, backgroundColor: '#FFF' },
//   navTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, marginHorizontal: 4, borderRadius: 14, backgroundColor: '#F1F5F9' },
//   activeNavTab: { backgroundColor: '#10B981' },
//   navTabText: { marginLeft: 8, fontSize: 12, fontWeight: '700', color: '#64748B' },
//   activeNavTabText: { color: '#FFF' },
//   loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   loadingText: { marginTop: 10, color: '#64748B', fontWeight: '700' },
//   errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
//   errorSubtitle: { color: '#ef4444', fontWeight: '700', marginTop: 10, textAlign: 'center' },
//   retryBtn: { marginTop: 15, backgroundColor: '#2563eb', paddingHorizontal: 25, paddingVertical: 10, borderRadius: 10 },
//   retryText: { color: '#FFF', fontWeight: '800' },
//   scrollContent: { padding: 15 },
//   emptyContainer: { alignItems: 'center', marginTop: 80 },
//   emptyText: { color: '#1E293B', fontSize: 20, fontWeight: '900', marginTop: 20 },
//   emptySub: { color: '#94A3B8', fontSize: 14, marginTop: 5 },
//   gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
//   card: { backgroundColor: '#FFF', width: (width / 2) - 22, borderRadius: 20, marginBottom: 15, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, borderWidth: 1, borderColor: '#f1f5f9' },
//   cardBody: { padding: 15 },
//   cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
//   dateText: { fontSize: 10, color: '#94A3B8', fontWeight: '800' },
//   typeBadge: { backgroundColor: '#eff6ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
//   typeBadgeText: { fontSize: 8, fontWeight: '900', color: '#2563eb' },
//   itemTitle: { fontSize: 14, fontWeight: '900', color: '#1E293B', marginBottom: 4 },
//   itemSummaryText: { fontSize: 11, color: '#6366f1', fontWeight: '700', marginBottom: 4 },
//   donorText: { fontSize: 11, color: '#64748B', marginTop: 2, marginBottom: 12, fontWeight: '600' },
//   actionRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
//   cardAcceptBtn: { flex: 1, backgroundColor: '#10B981', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
//   viewBtn: { width: 40, backgroundColor: '#F59E0B', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
//   btnText: { color: '#FFF', fontSize: 10, fontWeight: '900' },

//   // Modal
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
//   modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: 25, maxHeight: height * 0.88 },
//   modalDragHandle: { width: 40, height: 5, backgroundColor: '#f1f5f9', borderRadius: 10, alignSelf: 'center', marginBottom: 20 },
//   modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
//   modalTitle: { fontSize: 24, fontWeight: '900', color: '#1E293B' },
//   modalSubtitle: { fontSize: 12, color: '#2563eb', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
//   modalBody: { marginBottom: 15 },
//   detailCard: { backgroundColor: '#f8fafc', padding: 15, borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#f1f5f9' },
//   detailLabel: { fontSize: 10, fontWeight: '900', color: '#94A3B8', letterSpacing: 1, marginBottom: 8 },
//   noItemsText: { fontSize: 13, color: '#94a3b8', fontStyle: 'italic' },

//   // Item detail rows inside modal
//   itemDetailRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
//   itemDetailLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1 },
//   itemDetailName: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
//   itemDetailMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 5 },
//   metaChip: { backgroundColor: '#eef2ff', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
//   metaChipText: { fontSize: 10, fontWeight: '700', color: '#4f46e5' },
//   qtyBadge: { backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, marginLeft: 8 },
//   qtyBadgeText: { fontSize: 13, fontWeight: '900', color: '#fff' },

//   senderInfo: { flexDirection: 'row', alignItems: 'center' },
//   avatar: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
//   avatarText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
//   senderName: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
//   senderMeta: { fontSize: 12, color: '#64748B', fontWeight: '600' },
//   detailValue: { fontSize: 14, fontWeight: '700', color: '#334155', lineHeight: 22, marginTop: 5 },
//   detailImage: { width: 140, height: 140, borderRadius: 15, marginRight: 10, backgroundColor: '#f1f5f9' },
//   row: { flexDirection: 'row', alignItems: 'center' },
//   modalFooter: { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 16, paddingBottom: 10 },
//   modalCancelBtn: { flex: 1, backgroundColor: '#f1f5f9', paddingVertical: 15, borderRadius: 15, alignItems: 'center' },
//   modalCancelText: { color: '#64748B', fontWeight: '900', fontSize: 11 },
//   modalAcceptBtn: { flex: 2, backgroundColor: '#10B981', paddingVertical: 15, borderRadius: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
//   modalAcceptText: { color: '#FFF', fontWeight: '900', fontSize: 11 },
//   modalHoldBtn: { flex: 2, backgroundColor: '#f59e0b', paddingVertical: 15, borderRadius: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
//   modalHoldText: { color: '#FFF', fontWeight: '900', fontSize: 11 },
// });

// export default IncomingRequestScreen;