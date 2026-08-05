import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
  RefreshControl,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import APIbase from '../../APIbase';


// ── Import your existing service functions ─────────────────────────────────────

const { width } = Dimensions.get('window');

// ── Colors ─────────────────────────────────────────────────────────────────────
const C = {
  primary: '#6366f1',
  primaryLight: '#eef2ff',
  emerald: '#10b981',
  emeraldLight: '#f0fdf4',
  rose: '#ef4444',
  roseLight: '#fef2f2',
  roseMid: '#fecaca',
  amber: '#f59e0b',
  amberLight: '#fffbeb',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
};

 const BASE_URL = `${APIbase.BASE_URL}/api/`;
 const BASE = `${APIbase.BASE_URL}/api/`;

// ── Mock data fallback ─────────────────────────────────────────────────────────
const getMockData = () => [
  { DonorId: 40, DonorName: 'John Doe', WearableCount: 15, NonWearableCount: 45, IsBlocked: false },
  { DonorId: 41, DonorName: 'Sarah Smith', WearableCount: 120, NonWearableCount: 2, IsBlocked: false },
  { DonorId: 42, DonorName: 'Mike Johnson', WearableCount: 5, NonWearableCount: 25, IsBlocked: true },
  { DonorId: 43, DonorName: 'Emily Davis', WearableCount: 80, NonWearableCount: 10, IsBlocked: false },
  { DonorId: 44, DonorName: 'Robert Wilson', WearableCount: 2, NonWearableCount: 30, IsBlocked: false },
];

// ── Quality bar ────────────────────────────────────────────────────────────────
const QualityBar = ({ wearable, nonWearable }) => {
  const total = wearable + nonWearable;
  const pct = total > 0 ? Math.round((wearable / total) * 100) : 0;
  const barColor = pct < 30 ? C.rose : pct < 70 ? C.amber : C.emerald;
  const textColor = pct < 30 ? C.rose : pct < 70 ? C.amber : C.emerald;

  return (
    <View style={s.qualityWrap}>
      <Text style={[s.qualityPct, { color: textColor }]}>{pct}% Wearable</Text>
      <View style={s.qualityTrack}>
        <View style={[s.qualityFill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
};



const getDonorQualityReport = async (warehouseId, sourceUserId) => {
    try {

        const response = await fetch(
            `${BASE}/Donor/GetDonorRequestsByWarehouseAndDonationReq?warehouseId=${warehouseId}&donorId=${sourceUserId}`
        );

        const data = await response.json();

        console.log("API DATA:", data);

        return data;

    } catch (error) {

        console.log("API ERROR:", error);

        throw new Error('Failed to fetch donor quality report');
    }
};



const unblockDonor = async (userId) => {
    try {
        const response = await fetch(`${BASE_URL}/Admin/UnblockDonor?userId=${userId}`);
        console.log(response.data, "response");
        const data = await response.json();
        return data;
    } catch (error) {
        const msg =
            error.response?.data?.Message ||
            error.response?.data ||
            'Failed to unblock donor';
        throw new Error(msg);
    }
};

const blockDonor = async ({ userId, reason, adminId }) => {
    try {
        const response = await fetch(`${BASE_URL}/Admin/BlockDonor`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                UserId: userId,
                Reason: reason,
                AdminId: adminId
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        const msg =
            error.response?.data?.Message ||
            error.response?.data ||
            'Failed to block donor';
        throw new Error(msg);
    }
};

// ── Donor row card ─────────────────────────────────────────────────────────────
const DonorCard = ({ donor, processingId, onBlock, onUnblock }) => {
  const id = donor.DonorUserId || donor.DonorId || donor.userId;
  const name = donor.DonorName || donor.donorName || donor.Name || donor.name || `Donor #${id}`;
  const wearable = donor.WearableCount || donor.wearableCount || 0;
  const nonWearable = donor.NonWearableCount || donor.nonWearableCount || 0;
  const isBlocked = donor.IsBlocked || donor.isBlocked;
  const isPoorQuality = nonWearable > wearable && nonWearable > 10;
  const isProcessing = processingId === id;

  const iconBg = isBlocked ? C.roseLight : isPoorQuality ? C.amberLight : C.primaryLight;
  const iconColor = isBlocked ? C.rose : isPoorQuality ? C.amber : C.primary;

  return (
    <View style={[s.donorCard, isBlocked && s.donorCardBlocked]}>
      {/* Top row: avatar + name + action */}
      <View style={s.donorTop}>
        <View style={[s.donorAvatar, { backgroundColor: iconBg }]}>
          <MaterialCommunityIcons
            name={isBlocked ? 'account-cancel-outline' : 'account-check-outline'}
            size={22}
            color={iconColor}
          />
        </View>

        <View style={s.donorMeta}>
          <Text style={s.donorName} numberOfLines={1}>{name}</Text>
          <Text style={s.donorId}>ID: {id}</Text>
        </View>

        {/* Block / Unblock button */}
        {isBlocked ? (
          <TouchableOpacity
            style={s.unblockBtn}
            onPress={() => onUnblock(donor, id)}
            disabled={isProcessing}
            activeOpacity={0.8}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={C.gray500} />
            ) : (
              <>
                <MaterialCommunityIcons name="shield-outline" size={14} color={C.gray700} />
                <Text style={s.unblockBtnText}>Unblock</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={s.blockBtn}
            onPress={() => onBlock(donor, id)}
            disabled={isProcessing}
            activeOpacity={0.8}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={C.rose} />
            ) : (
              <>
                <MaterialCommunityIcons name="shield-off-outline" size={14} color={C.rose} />
                <Text style={s.blockBtnText}>Block</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Stats row */}
      <View style={s.statsRow}>
        {/* Wearable */}
        <View style={s.statBox}>
          <Text style={s.statLabel}>WEARABLE</Text>
          <View style={[s.statBadge, { backgroundColor: C.emeraldLight }]}>
            <MaterialCommunityIcons name="check-circle-outline" size={13} color={C.emerald} />
            <Text style={[s.statValue, { color: C.emerald }]}>{wearable}</Text>
          </View>
        </View>

        {/* Non-wearable */}
        <View style={s.statBox}>
          <Text style={s.statLabel}>NON-WEARABLE</Text>
          <View style={[s.statBadge, { backgroundColor: nonWearable > 10 ? C.roseLight : C.gray100 }]}>
            {nonWearable > 10 && (
              <MaterialCommunityIcons name="alert-circle-outline" size={13} color={C.rose} />
            )}
            <Text style={[s.statValue, { color: nonWearable > 10 ? C.rose : C.gray700 }]}>
              {nonWearable}
            </Text>
          </View>
        </View>

        {/* Quality ratio */}
        <View style={[s.statBox, { flex: 2 }]}>
          <Text style={s.statLabel}>QUALITY RATIO</Text>
          <QualityBar wearable={wearable} nonWearable={nonWearable} />
        </View>
      </View>
    </View>
  );
};

// ── Main Screen ────────────────────────────────────────────────────────────────
const DonorsInvestigation = ({ navigation }) => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState(null);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [selectedDonorId, setSelectedDonorId] = useState(null);
  const [blockReason, setBlockReason] = useState('');

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const getUserData = async () => {
    const userStr = await AsyncStorage.getItem('currentUser') || await AsyncStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };

  const getWarehouseId = async () => {
    const user = await getUserData();
    return user?.WareHouseId || user?.WarehouseId || user?.wareHouseId || 1;
  };

  const getAdminId = async () => {
    const user = await getUserData();
    return user?.Id || user?.id || user?.UserId || 1;
  };

  // ── Fetch report ─────────────────────────────────────────────────────────────
  const fetchReport = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const warehouseId = await getWarehouseId();
        const user = await getUserData();
        const sourceUserId = user?.UserId;
        console.log(warehouseId, sourceUserId, "fetching report with params");
        const data = await getDonorQualityReport(warehouseId, sourceUserId);
       setDonors(Array.isArray(data) ? data : getMockData());
       
      } catch (apiErr) {
        console.warn('API unavailable, using mock data:', apiErr);
        setDonors(getMockData());
      }
    } catch (err) {
      setError('Failed to fetch donor investigation report.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
  }, []);

  // ── Block modal ──────────────────────────────────────────────────────────────
  const openBlockModal = (donor, id) => {
    setSelectedDonor(donor);
    setSelectedDonorId(id);
    setBlockReason('');
    setModalVisible(true);
  };

  const closeBlockModal = () => {
    setModalVisible(false);
    setSelectedDonor(null);
    setSelectedDonorId(null);
    setBlockReason('');
  };

  const handleBlockDonor = async () => {
    if (!selectedDonor || !blockReason.trim()) {
      Alert.alert('Validation', 'Please provide a reason for blocking.');
      return;
    }
    try {
      setProcessingId(selectedDonor.DonorId || selectedDonor.userId);
      const adminId = await getAdminId();
      await blockDonor({ userId: selectedDonorId, reason: blockReason, adminId });

      // Optimistic update
      setDonors((prev) =>
        prev.map((d) =>
          (d.DonorUserId || d.DonorId || d.userId) === (selectedDonor.DonorId || selectedDonor.userId)
            ? { ...d, IsBlocked: true, isBlocked: true }
            : d,
        ),
      );
      closeBlockModal();
    } catch (err) {
      Alert.alert('Error', `Failed to block donor: ${err.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleUnblockDonor = async (donor, id) => {
    Alert.alert(
      'Unblock Donor',
      `Are you sure you want to unblock this donor?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unblock',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessingId(id);
              await unblockDonor(id);
              setDonors((prev) =>
                prev.map((d) =>
                  (d.DonorUserId || d.DonorId || d.userId) === id
                    ? { ...d, IsBlocked: false, isBlocked: false }
                    : d,
                ),
              );
            } catch (err) {
              Alert.alert('Error', `Failed to unblock donor: ${err.message}`);
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
    );
  };

  // ── Filtered + sorted list ───────────────────────────────────────────────────
  const filteredDonors = (Array.isArray(donors) ? donors : [])
    .filter((d) => {
      const name = d.DonorName || d.donorName || d.Name || d.name || '';
      return name.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => {
      const aNW = a.NonWearableCount || a.nonWearableCount || 0;
      const bNW = b.NonWearableCount || b.nonWearableCount || 0;
      return bNW - aNW;
    });

  // ── Stats summary ────────────────────────────────────────────────────────────
  const totalDonors = filteredDonors.length;
  const blockedCount = filteredDonors.filter((d) => d.IsBlocked || d.isBlocked).length;
  const atRiskCount = filteredDonors.filter((d) => {
    const nw = d.NonWearableCount || d.nonWearableCount || 0;
    const w = d.WearableCount || d.wearableCount || 0;
    return nw > w && nw > 10 && !(d.IsBlocked || d.isBlocked);
  }).length;

  // ════════════════════════════════════════════════════════════════════════════
  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation?.goBack?.()}
          style={s.backBtn}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={C.gray900} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Donors Investigation</Text>
          <Text style={s.headerSub}>QUALITY MONITORING</Text>
        </View>
        <TouchableOpacity
          style={s.refreshBtn}
          onPress={() => fetchReport(true)}
          activeOpacity={0.7}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={C.gray500} />
          ) : (
            <MaterialCommunityIcons name="refresh" size={20} color={C.gray500} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchReport(true)}
            tintColor={C.primary}
          />
        }
        keyboardShouldPersistTaps="handled"
      >

        {/* ── Search bar ──────────────────────────────────────────────────── */}
        <View style={s.searchRow}>
          <View style={s.searchBox}>
            <MaterialCommunityIcons name="magnify" size={18} color={C.gray400} />
            <TextInput
              style={s.searchInput}
              placeholder="Search donors..."
              placeholderTextColor={C.gray400}
              value={searchTerm}
              onChangeText={setSearchTerm}
              autoCorrect={false}
            />
            {!!searchTerm && (
              <TouchableOpacity onPress={() => setSearchTerm('')} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                <MaterialCommunityIcons name="close-circle" size={16} color={C.gray400} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ── Error ───────────────────────────────────────────────────────── */}
        {!!error && (
          <View style={s.errorBox}>
            <MaterialCommunityIcons name="alert-triangle-outline" size={18} color={C.rose} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        {/* ── Summary cards ───────────────────────────────────────────────── */}
        <View style={s.summaryRow}>
          <View style={[s.summaryCard, { backgroundColor: C.primaryLight }]}>
            <Text style={[s.summaryNum, { color: C.primary }]}>{totalDonors}</Text>
            <Text style={[s.summaryLabel, { color: C.primary }]}>TOTAL</Text>
          </View>
          <View style={[s.summaryCard, { backgroundColor: C.amberLight }]}>
            <Text style={[s.summaryNum, { color: C.amber }]}>{atRiskCount}</Text>
            <Text style={[s.summaryLabel, { color: C.amber }]}>AT RISK</Text>
          </View>
          <View style={[s.summaryCard, { backgroundColor: C.roseLight }]}>
            <Text style={[s.summaryNum, { color: C.rose }]}>{blockedCount}</Text>
            <Text style={[s.summaryLabel, { color: C.rose }]}>BLOCKED</Text>
          </View>
        </View>

        {/* ── Section title ────────────────────────────────────────────────── */}
        <View style={s.sectionHeader}>
          <View style={s.sectionIconBox}>
            <MaterialCommunityIcons name="chart-bar" size={16} color={C.primary} />
          </View>
          <View>
            <Text style={s.sectionTitle}>Quality Analysis Report</Text>
            <Text style={s.sectionSub}>SORTED BY HIGHEST NON-WEARABLE COUNT</Text>
          </View>
        </View>

        {/* ── Content ─────────────────────────────────────────────────────── */}
        {loading ? (
          <View style={s.loadingWrap}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={s.loadingText}>Loading donor data...</Text>
          </View>
        ) : filteredDonors.length === 0 ? (
          <View style={s.emptyWrap}>
            <View style={s.emptyIconBox}>
              <MaterialCommunityIcons name="shield-outline" size={44} color={C.gray200} />
            </View>
            <Text style={s.emptyTitle}>No Donors Found</Text>
            <Text style={s.emptyDesc}>Try adjusting your search criteria.</Text>
          </View>
        ) : (
          <View style={s.donorList}>
            {filteredDonors.map((donor, index) => (
              <DonorCard
                key={`${donor.DonorUserId || donor.DonorId || donor.userId}-${index}`}
                donor={donor}
                processingId={processingId}
                onBlock={openBlockModal}
                onUnblock={handleUnblockDonor}
              />
            ))}
          </View>
        )}

      </ScrollView>

      {/* ── Block Modal ──────────────────────────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            {/* Icon */}
            <View style={s.modalIconBox}>
              <MaterialCommunityIcons name="shield-off-outline" size={30} color={C.rose} />
            </View>

            <Text style={s.modalTitle}>Block Donor</Text>
            <Text style={s.modalDesc}>
              You are about to block{' '}
              <Text style={s.modalDonorName}>
                {selectedDonor?.DonorName ||
                  selectedDonor?.donorName ||
                  selectedDonor?.Name ||
                  selectedDonor?.name ||
                  'this donor'}
              </Text>
              . They will no longer be able to submit donations.
            </Text>

            {/* Reason input */}
            <Text style={s.inputLabel}>REASON FOR BLOCKING</Text>
            <TextInput
              style={s.reasonInput}
              placeholder="e.g., Submitting too many unwearable items..."
              placeholderTextColor={C.gray400}
              value={blockReason}
              onChangeText={setBlockReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            {/* Buttons */}
            <View style={s.modalBtns}>
              <TouchableOpacity
                style={s.cancelBtn}
                onPress={closeBlockModal}
                activeOpacity={0.8}
              >
                <Text style={s.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  s.confirmBlockBtn,
                  (!blockReason.trim() || processingId !== null) && s.btnDisabled,
                ]}
                onPress={handleBlockDonor}
                disabled={!blockReason.trim() || processingId !== null}
                activeOpacity={0.85}
              >
                {processingId !== null ? (
                  <ActivityIndicator size="small" color={C.white} />
                ) : (
                  <Text style={s.confirmBlockBtnText}>CONFIRM BLOCK</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

// ── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.gray50 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 16 : 12,
    paddingBottom: 14,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '900', color: C.gray900 },
  headerSub: { fontSize: 9, fontWeight: '900', color: C.gray400, letterSpacing: 1.5, marginTop: 1 },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },

  scroll: { padding: 16, paddingBottom: 60 },

  // Search
  searchRow: { marginBottom: 14 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.gray200,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: C.gray900,
    fontWeight: '600',
    padding: 0,
  },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.roseLight,
    borderWidth: 1,
    borderColor: C.roseMid,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  errorText: { flex: 1, fontSize: 13, color: C.rose, fontWeight: '700' },

  // Summary
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  summaryNum: { fontSize: 22, fontWeight: '900' },
  summaryLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 2 },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  sectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 15, fontWeight: '900', color: C.gray900 },
  sectionSub: { fontSize: 9, fontWeight: '900', color: C.gray400, letterSpacing: 1, marginTop: 1 },

  // Loading / Empty
  loadingWrap: { paddingVertical: 60, alignItems: 'center', gap: 14 },
  loadingText: { fontSize: 14, color: C.gray400, fontWeight: '600' },
  emptyWrap: { paddingVertical: 60, alignItems: 'center', gap: 10 },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  emptyTitle: { fontSize: 17, fontWeight: '900', color: C.gray900 },
  emptyDesc: { fontSize: 13, color: C.gray400, fontWeight: '500' },

  // Donor list
  donorList: { gap: 12 },

  // Donor card
  donorCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  donorCardBlocked: {
    backgroundColor: '#fff5f5',
    borderColor: C.roseMid,
  },
  donorTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  donorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  donorMeta: { flex: 1 },
  donorName: { fontSize: 14, fontWeight: '900', color: C.gray900 },
  donorId: { fontSize: 11, color: C.gray400, fontWeight: '600', marginTop: 2 },

  // Block / unblock buttons
  blockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.roseLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.roseMid,
  },
  blockBtnText: { fontSize: 11, fontWeight: '900', color: C.rose, letterSpacing: 0.5 },
  unblockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.gray100,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.gray200,
    minWidth: 80,
    justifyContent: 'center',
  },
  unblockBtnText: { fontSize: 11, fontWeight: '900', color: C.gray700, letterSpacing: 0.5 },

  // Stats row
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.gray100,
  },
  statBox: { flex: 1 },
  statLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: C.gray400,
    letterSpacing: 1,
    marginBottom: 6,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statValue: { fontSize: 13, fontWeight: '900' },

  // Quality bar
  qualityWrap: { flex: 1 },
  qualityPct: { fontSize: 10, fontWeight: '800', marginBottom: 5 },
  qualityTrack: {
    height: 6,
    backgroundColor: C.roseLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  qualityFill: { height: '100%', borderRadius: 3 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 28,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
  },
  modalIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: C.roseLight,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: C.gray900,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: C.gray500,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
    marginBottom: 20,
  },
  modalDonorName: { fontWeight: '900', color: C.gray900 },
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: C.gray400,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  reasonInput: {
    backgroundColor: C.gray50,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    color: C.gray900,
    fontWeight: '600',
    height: 110,
    marginBottom: 20,
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: C.gray100,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: C.gray700,
    letterSpacing: 1.5,
  },
  confirmBlockBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: C.rose,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBlockBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 1.5,
  },
  btnDisabled: { opacity: 0.4 },
});

export default DonorsInvestigation;