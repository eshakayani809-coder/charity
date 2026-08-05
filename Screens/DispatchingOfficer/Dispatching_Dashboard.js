// import React, { useState, useEffect, useMemo, useCallback } from 'react';
// import {
//     View,
//     Text,
//     TextInput,
//     TouchableOpacity,
//     FlatList,
//     StyleSheet,
//     ActivityIndicator,
//     ScrollView,
//     RefreshControl,
//     StatusBar,
// } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Icon from 'react-native-vector-icons/Feather';
// import APIbase from '../../APIbase';

// // ─── Helpers ─────────────────────────────────────────────────────────────────
// const API_BASE = `${APIbase.BASE_URL}/api/`;
// const getWarehouseId = async () => {
//     try {
//         const userStr = await AsyncStorage.getItem('user');
//         if (!userStr) return null;
//         const user = JSON.parse(userStr);
//         return user.WarehouseId || user.WareHouseId || user.warehouseId;
//     } catch {
//         return null;
//     }
// };

// const STATUS_FILTERS = ['All', 'Accepted', 'Pending', 'Onhold'];

// const formatDoneeRequest = (item) => ({
//     id: item.DoneeRequestId,
//     userId: item.UserId,
//     recipientType:
//         item.RecipentId == 1 ? 'NGO / Organization'
//             : item.RecipentId == 2 ? 'For Someone Else'
//                 : 'For Self',
//     date: item.RequestDate
//         ? new Date(item.RequestDate).toLocaleDateString('en-US', {
//             month: 'short', day: 'numeric', year: 'numeric',
//         })
//         : '—',
//     scheduledTime: item.ScheduledTime
//         ? new Date(item.ScheduledTime).toLocaleString([], {
//             dateStyle: 'medium', timeStyle: 'short',
//         })
//         : 'Not scheduled',
//     status: item.Status === 0 ? 'Onhold' : item.Status === 1 ? 'Pending' : 'Accepted',
//     rawStatus: item.Status,
//     requestedItems: item.RequestedItems || [],
//     totalQuantity: (item.RequestedItems || []).reduce((sum, i) => sum + (i.Quantity || 0), 0),
//     location: { lat: item.Latitude, lng: item.Longitude },
//     images: item.ImagePath
//         ? item.ImagePath.split(',').map(url => url.trim()).filter(Boolean)
//         : [],
//     raw: item,
// });

// const createDoneeConversationAfterDispatch = async (
//   doneeRequestId,
//   warehouseAdminId
// ) => {
//   try {
//     await fetch(
//       `${API_BASE}Warehouse/CreateDoneeConversationAfterDispatch?doneeRequestId=${doneeRequestId}&warehouseAdminId=${warehouseAdminId}`,
//       {
//         method: 'POST',
//       }
//     );
//   } catch (error) {
//     console.log(error);
//   }
// };

// // ─── Sub-components ──────────────────────────────────────────────────────────
// const StatCard = ({ label, value, iconName }) => (
//     <View style={styles.statCard}>
//         <Icon name={iconName} size={22} color="#6366f1" style={styles.statIcon} />
//         <Text style={styles.statValue}>{value}</Text>
//         <Text style={styles.statLabel}>{label}</Text>
//     </View>
// );

// const StatusBadge = ({ status }) => {
//     const config = {
//         Accepted: { bg: '#ecfdf5', text: '#059669', dot: '#34d399', label: 'Accepted' },
//         Pending: { bg: '#fffbeb', text: '#d97706', dot: '#fbbf24', label: 'Pending' },
//         Onhold: { bg: '#fef2f2', text: '#dc2626', dot: '#f87171', label: 'Hold' },
//     };
//     const s = config[status] || config.Pending;
//     return (
//         <View style={[styles.badge, { backgroundColor: s.bg }]}>
//             <View style={[styles.badgeDot, { backgroundColor: s.dot }]} />
//             <Text style={[styles.badgeText, { color: s.text }]}>{s.label}</Text>
//         </View>
//     );
// };

// const RequestCard = ({ request, onPress }) => {
//     const isReady = request.status === 'Accepted';
//     const shownItems = request.requestedItems.slice(0, 3);
//     const extraCount = request.requestedItems.length - 3;

//     return (
//         <TouchableOpacity
//             style={[styles.card, isReady ? styles.cardReady : styles.cardDefault]}
//             onPress={() => onPress(request)}
//             activeOpacity={0.85}
//         >
//             <View style={styles.cardTopRow}>
//                 <View style={styles.cardLeft}>
//                     <View style={[styles.cardIcon, isReady ? styles.cardIconReady : styles.cardIconDefault]}>
//                         <Icon name="send" size={20} color={isReady ? '#6366f1' : '#9ca3af'} />
//                     </View>
//                     <View>
//                         <Text style={styles.cardTitle}>Request #{request.id}</Text>
//                         <Text style={styles.cardSubtitle}>{request.recipientType}</Text>
//                     </View>
//                 </View>
//                 <StatusBadge status={request.status} />
//             </View>

//             {shownItems.length > 0 && (
//                 <View style={styles.itemTags}>
//                     {shownItems.map((item, idx) => (
//                         <View key={idx} style={styles.itemTag}>
//                             <Text style={styles.itemTagText}>
//                                 {item.ItemType} ×{item.Quantity}
//                             </Text>
//                         </View>
//                     ))}
//                     {extraCount > 0 && (
//                         <View style={[styles.itemTag, styles.itemTagMore]}>
//                             <Text style={[styles.itemTagText, { color: '#6366f1' }]}>
//                                 +{extraCount} more
//                             </Text>
//                         </View>
//                     )}
//                 </View>
//             )}

//             <View style={styles.cardBottom}>
//                 <View style={styles.cardMeta}>
//                     <View style={styles.metaItem}>
//                         <Icon name="calendar" size={11} color="#9ca3af" />
//                         <Text style={styles.metaText}>{request.date}</Text>
//                     </View>
//                     <View style={styles.metaItem}>
//                         <Icon name="package" size={11} color="#9ca3af" />
//                         <Text style={styles.metaText}>{request.requestedItems.length} Items</Text>
//                     </View>
//                     <View style={styles.metaItem}>
//                         <Icon name="tag" size={11} color="#9ca3af" />
//                         <Text style={styles.metaText}>{request.totalQuantity} Qty</Text>
//                     </View>
//                 </View>
//                 <Icon name="chevron-right" size={16} color={isReady ? '#818cf8' : '#d1d5db'} />
//             </View>

//             {isReady && (
//                 <View style={styles.readyBadge}>
//                     <Icon name="check-circle" size={13} color="#059669" />
//                     <Text style={styles.readyBadgeText}>Ready for Dispatch</Text>
//                 </View>
//             )}
//         </TouchableOpacity>
//     );
// };

// // ─── Main Component ───────────────────────────────────────────────────────────
// const Dispatching_Dashboard = () => {
//     const navigation = useNavigation();
//     const [requests, setRequests] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [refreshing, setRefreshing] = useState(false);
//     const [error, setError] = useState('');
//     const [searchQuery, setSearchQuery] = useState('');
//     const [statusFilter, setStatusFilter] = useState('All');

//     const getDoneeRequests = async (warehouseId) => {
//         try {
//             const response = await fetch(
//                 `${API_BASE}Warehouse/getDoneeRequests?warehouseId=${warehouseId}`
//             );
//             const data = await response.json();
//             return data;
//         } catch (error) {
//             throw new Error(error.message || 'Failed to fetch donee requests');
//         }
//     };

//     // Modified to call the correct filtering API endpoint
//     const getDispatchedDoneeRequestIds = async () => {
//         try {
//             const response = await fetch(
//                 `${API_BASE}Warehouse/GetDispatchedDoneeRequestIds`
//             );
//             const data = await response.json();
//             return data;
//         } catch (error) {
//             return [];
//         }
//     };

//     const fetchRequests = useCallback(async (isRefresh = false) => {
//         if (isRefresh) setRefreshing(true);
//         else setLoading(true);
//         setError('');
//         try {
//             const warehouseId = await getWarehouseId();
//             if (!warehouseId) { setError('Warehouse ID not found.'); return; }
//             const [dataFromDispatch, data] = await Promise.all([
//                 getDispatchedDoneeRequestIds(),
//                 getDoneeRequests(warehouseId),
//             ]);
//             const filteredData = data.filter(
//                 item => !dataFromDispatch.includes(item.DoneeRequestId)
//             );
            
//             // Sort: Accepted (Status === 2) at the top, then Pending (Status === 1), then Hold (Status === 0)
//             const sortedData = filteredData.sort((a, b) => {
//                 const statusA = a.Status !== undefined ? a.Status : (a.status !== undefined ? a.status : 0);
//                 const statusB = b.Status !== undefined ? b.Status : (b.status !== undefined ? b.status : 0);
                
//                 // Priority: Accepted (2) > Pending (1) > Hold (0)
//                 if (statusA === 2 && statusB !== 2) return -1;
//                 if (statusB === 2 && statusA !== 2) return 1;
//                 if (statusA === 1 && statusB === 0) return -1;
//                 if (statusB === 1 && statusA === 0) return 1;
//                 return 0;
//             });

//             setRequests(Array.isArray(sortedData) ? sortedData.map(formatDoneeRequest) : []);
//         } catch (err) {
//             setError(err.message || 'Something went wrong.');
//         } finally {
//             setLoading(false);
//             setRefreshing(false);
//         }
//     }, []);

//     useEffect(() => { fetchRequests(); }, [fetchRequests]);

//     const filteredRequests = useMemo(() => {
//         return requests.filter(r => {
//             const matchSearch =
//                 searchQuery === '' ||
//                 String(r.id).includes(searchQuery) ||
//                 r.recipientType.toLowerCase().includes(searchQuery.toLowerCase());
//             const matchStatus = statusFilter === 'All' || r.status === statusFilter;
//             return matchSearch && matchStatus;
//         });
//     }, [requests, searchQuery, statusFilter]);

//     const stats = useMemo(() => ({
//         total: requests.length,
//         accepted: requests.filter(r => r.status === 'Accepted').length,
//         pending: requests.filter(r => r.status === 'Pending').length,
//         onhold: requests.filter(r => r.status === 'Onhold').length,
//     }), [requests]);

//     const handleRequestPress = (request) => {
//         navigation.navigate('Dispatching_Items', { doneeRequest: request });
//     };

//     const ListHeader = () => (
//         <View>
//             <View style={styles.header}>
//                 <View style={styles.headerLeft}>
//                     <Icon name="truck" size={26} color="#6366f1" />
//                     <View style={{ marginLeft: 10 }}>
//                         <View style={styles.headerTitleRow}>
//                             <Text style={styles.headerTitle}>Dispatch Center</Text>
//                             <View style={styles.headerBadge}>
//                                 <Text style={styles.headerBadgeText}>{stats.total} Requests</Text>
//                             </View>
//                         </View>
//                         <Text style={styles.headerSubtitle}>Review and dispatch inventory items.</Text>
//                     </View>
//                 </View>
//                 <TouchableOpacity
//                     style={styles.refreshBtn}
//                     onPress={() => fetchRequests(false)}
//                     disabled={loading}
//                 >
//                     <Icon name="refresh-cw" size={15} color="#374151" />
//                 </TouchableOpacity>
//             </View>

//             <View style={styles.statsRow}>
//                 <StatCard label="Total Requests" value={stats.total} iconName="package" />
//                 <StatCard label="Accepted" value={stats.accepted} iconName="check-circle" />
//                 <StatCard label="Pending" value={stats.pending} iconName="clock" />
//                 <StatCard label="On Hold" value={stats.onhold} iconName="alert-triangle" />
//             </View>

//             <View style={styles.searchBox}>
//                 <View style={styles.searchInputWrapper}>
//                     <Icon name="search" size={18} color="#9ca3af" style={{ marginRight: 8 }} />
//                     <TextInput
//                         style={styles.searchInput}
//                         placeholder="Search by ID or type…"
//                         placeholderTextColor="#9ca3af"
//                         value={searchQuery}
//                         onChangeText={setSearchQuery}
//                     />
//                     {searchQuery.length > 0 && (
//                         <TouchableOpacity onPress={() => setSearchQuery('')}>
//                             <Icon name="x" size={16} color="#9ca3af" />
//                         </TouchableOpacity>
//                     )}
//                 </View>

//                 <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
//                     {STATUS_FILTERS.map(f => (
//                         <TouchableOpacity
//                             key={f}
//                             style={[styles.filterBtn, statusFilter === f && styles.filterBtnActive]}
//                             onPress={() => setStatusFilter(f)}
//                         >
//                             <Text style={[styles.filterBtnText, statusFilter === f && styles.filterBtnTextActive]}>
//                                 {f === 'Onhold' ? 'Hold' : f}
//                             </Text>
//                         </TouchableOpacity>
//                     ))}
//                 </ScrollView>

//                 {filteredRequests.length > 0 && (
//                     <Text style={styles.foundText}>{filteredRequests.length} Found</Text>
//                 )}
//             </View>
//         </View>
//     );

//     if (loading) {
//         return (
//             <View style={styles.centered}>
//                 <ActivityIndicator size="large" color="#6366f1" />
//                 <Text style={styles.loadingText}>Loading donee requests…</Text>
//             </View>
//         );
//     }

//     if (error) {
//         return (
//             <View style={styles.errorContainer}>
//                 <Icon name="alert-triangle" size={48} color="#f87171" />
//                 <Text style={styles.errorTitle}>Failed to load requests</Text>
//                 <Text style={styles.errorMessage}>{error}</Text>
//                 <TouchableOpacity style={styles.retryBtn} onPress={() => fetchRequests()}>
//                     <Icon name="refresh-cw" size={15} color="#fff" />
//                     <Text style={styles.retryBtnText}>Retry</Text>
//                 </TouchableOpacity>
//             </View>
//         );
//     }

//     return (
//         <View style={styles.container}>
//             <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
//             <FlatList
//                 data={filteredRequests}
//                 keyExtractor={item => String(item.id)}
//                 ListHeaderComponent={<ListHeader />}
//                 renderItem={({ item }) => (
//                     <RequestCard request={item} onPress={handleRequestPress} />
//                 )}
//                 ListEmptyComponent={
//                     <View style={styles.emptyContainer}>
//                         <Icon name="box" size={56} color="#e5e7eb" />
//                         <Text style={styles.emptyTitle}>No requests found</Text>
//                         <Text style={styles.emptySubtitle}>
//                             Adjust your search or filter, or wait for new donee requests.
//                         </Text>
//                     </View>
//                 }
//                 contentContainerStyle={styles.listContent}
//                 refreshControl={
//                     <RefreshControl
//                         refreshing={refreshing}
//                         onRefresh={() => fetchRequests(true)}
//                         colors={['#6366f1']}
//                         tintColor="#6366f1"
//                     />
//                 }
//                 showsVerticalScrollIndicator={false}
//             />
//         </View>
//     );
// };

// // ─── Styles ───────────────────────────────────────────────────────────────────
// const styles = StyleSheet.create({
//     container: { flex: 1, backgroundColor: '#f9fafb' },
//     listContent: { paddingHorizontal: 16, paddingBottom: 32 },
//     centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb', gap: 12 },
//     loadingText: { marginTop: 8, fontSize: 14, fontWeight: '600', color: '#6b7280' },
//     header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 16 },
//     headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
//     headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
//     headerTitle: { fontSize: 22, fontWeight: '900', color: '#111827' },
//     headerBadge: { backgroundColor: '#eef2ff', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
//     headerBadgeText: { fontSize: 10, fontWeight: '900', color: '#6366f1' },
//     headerSubtitle: { fontSize: 12, fontWeight: '500', color: '#6b7280', marginTop: 2 },
//     refreshBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
//     statsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
//     statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: '#f3f4f6', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
//     statIcon: { marginBottom: 6 },
//     statValue: { fontSize: 20, fontWeight: '900', color: '#111827', lineHeight: 22 },
//     statLabel: { fontSize: 8, fontWeight: '800', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 },
//     searchBox: { backgroundColor: '#fff', borderRadius: 20, padding: 12, borderWidth: 1, borderColor: '#f3f4f6', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1, gap: 10 },
//     searchInputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
//     searchInput: { flex: 1, fontSize: 14, fontWeight: '600', color: '#111827', padding: 0 },
//     filterScroll: { flexGrow: 0 },
//     filterBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginRight: 6, backgroundColor: '#f3f4f6' },
//     filterBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
//     filterBtnText: { fontSize: 10, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.6 },
//     filterBtnTextActive: { color: '#6366f1' },
//     foundText: { fontSize: 10, fontWeight: '900', color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1 },
//     card: { backgroundColor: '#fff', borderRadius: 24, padding: 18, marginBottom: 12, borderWidth: 1.5 },
//     cardDefault: { borderColor: '#f3f4f6' },
//     cardReady: { borderColor: '#a7f3d0' },
//     cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyBox: 'space-between', marginBottom: 12 },
//     cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
//     cardIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyBox: 'center' },
//     cardIconReady: { backgroundColor: '#eef2ff' },
//     cardIconDefault: { backgroundColor: '#f3f4f6' },
//     cardTitle: { fontSize: 16, fontWeight: '900', color: '#111827' },
//     cardSubtitle: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2 },
//     badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 5 },
//     badgeDot: { width: 6, height: 6, borderRadius: 3 },
//     badgeText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.4 },
//     itemTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
//     itemTag: { backgroundColor: '#f9fafb', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: '#f3f4f6' },
//     itemTagMore: { backgroundColor: '#eef2ff', borderColor: '#c7d2fe' },
//     itemTagText: { fontSize: 9, fontWeight: '900', color: '#6b7280', textTransform: 'uppercase' },
//     cardBottom: { flexDirection: 'row', alignItems: 'center', justifyBox: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f9fafb' },
//     cardMeta: { flexDirection: 'row', gap: 12 },
//     metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
//     metaText: { fontSize: 10, fontWeight: '700', color: '#9ca3af' },
//     readyBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#ecfdf5', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7, marginTop: 10, borderWidth: 1, borderColor: '#a7f3d0' },
//     readyBadgeText: { fontSize: 10, fontWeight: '900', color: '#059669' },
//     errorContainer: { flex: 1, alignItems: 'center', justifyBox: 'center', backgroundColor: '#fef2f2', padding: 32, gap: 10 },
//     errorTitle: { fontSize: 18, fontWeight: '900', color: '#dc2626', textAlign: 'center' },
//     errorMessage: { fontSize: 13, fontWeight: '500', color: '#f87171', textAlign: 'center' },
//     retryBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#dc2626', borderRadius: 16, paddingHorizontal: 22, paddingVertical: 12, marginTop: 8 },
//     retryBtnText: { fontSize: 13, fontWeight: '900', color: '#fff' },
//     emptyContainer: { alignItems: 'center', justifyBox: 'center', paddingVertical: 60, paddingHorizontal: 32 },
//     emptyTitle: { fontSize: 20, fontWeight: '900', color: '#111827', marginTop: 16, marginBottom: 8 },
//     emptySubtitle: { fontSize: 13, fontWeight: '500', color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
// });

// export default Dispatching_Dashboard;




import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    RefreshControl,
    StatusBar,
    Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Feather';
import APIbase from '../../APIbase';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const API_BASE = `${APIbase.BASE_URL}/api/`;
const getWarehouseId = async () => {
    try {
        const userStr = await AsyncStorage.getItem('user');
        if (!userStr) return null;
        const user = JSON.parse(userStr);
        return user.WarehouseId || user.WareHouseId || user.warehouseId;
    } catch {
        return null;
    }
};

const STATUS_FILTERS = ['All', 'Accepted', 'Pending', 'Onhold'];

const formatDoneeRequest = (item) => ({
    id: item.DoneeRequestId,
    userId: item.UserId,
    recipientType:
        item.RecipentId == 1 ? 'NGO / Organization'
            : item.RecipentId == 2 ? 'For Someone Else'
                : 'For Self',
    date: item.RequestDate
        ? new Date(item.RequestDate).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
        })
        : '—',
    scheduledTime: item.ScheduledTime
        ? new Date(item.ScheduledTime).toLocaleString([], {
            dateStyle: 'medium', timeStyle: 'short',
        })
        : 'Not scheduled',
    status: item.Status === 0 ? 'Onhold' : item.Status === 1 ? 'Pending' : 'Accepted',
    rawStatus: item.Status,
    requestedItems: item.RequestedItems || [],
    totalQuantity: (item.RequestedItems || []).reduce((sum, i) => sum + (i.Quantity || 0), 0),
    location: { lat: item.Latitude, lng: item.Longitude },
    images: item.ImagePath
        ? item.ImagePath.split(',').map(url => url.trim()).filter(Boolean)
        : [],
    raw: item,
});

const createDoneeConversationAfterDispatch = async (
  doneeRequestId,
  warehouseAdminId
) => {
  try {
    await fetch(
      `${API_BASE}Warehouse/CreateDoneeConversationAfterDispatch?doneeRequestId=${doneeRequestId}&warehouseAdminId=${warehouseAdminId}`,
      {
        method: 'POST',
      }
    );
  } catch (error) {
    console.log(error);
  }
};

// ─── Sub-components ──────────────────────────────────────────────────────────
const StatCard = ({ label, value, iconName }) => (
    <View style={styles.statCard}>
        <Icon name={iconName} size={22} color="#6366f1" style={styles.statIcon} />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

const StatusBadge = ({ status }) => {
    const config = {
        Accepted: { bg: '#ecfdf5', text: '#059669', dot: '#34d399', label: 'Accepted' },
        Pending: { bg: '#fffbeb', text: '#d97706', dot: '#fbbf24', label: 'Pending' },
        Onhold: { bg: '#fef2f2', text: '#dc2626', dot: '#f87171', label: 'Hold' },
    };
    const s = config[status] || config.Pending;
    return (
        <View style={[styles.badge, { backgroundColor: s.bg }]}>
            <View style={[styles.badgeDot, { backgroundColor: s.dot }]} />
            <Text style={[styles.badgeText, { color: s.text }]}>{s.label}</Text>
        </View>
    );
};

const RequestCard = ({ request, onPress }) => {
    const isReady = request.status === 'Accepted';
    const shownItems = request.requestedItems.slice(0, 3);
    const extraCount = request.requestedItems.length - 3;

    return (
        <TouchableOpacity
            style={[styles.card, isReady ? styles.cardReady : styles.cardDefault]}
            onPress={() => onPress(request)}
            activeOpacity={0.85}
        >
            <View style={styles.cardTopRow}>
                <View style={styles.cardLeft}>
                    <View style={[styles.cardIcon, isReady ? styles.cardIconReady : styles.cardIconDefault]}>
                        <Icon name="send" size={20} color={isReady ? '#6366f1' : '#9ca3af'} />
                    </View>
                    <View>
                        <Text style={styles.cardTitle}>Request #{request.id}</Text>
                        <Text style={styles.cardSubtitle}>{request.recipientType}</Text>
                    </View>
                </View>
                <StatusBadge status={request.status} />
            </View>

            {shownItems.length > 0 && (
                <View style={styles.itemTags}>
                    {shownItems.map((item, idx) => (
                        <View key={idx} style={styles.itemTag}>
                            <Text style={styles.itemTagText}>
                                {item.ItemType} ×{item.Quantity}
                            </Text>
                        </View>
                    ))}
                    {extraCount > 0 && (
                        <View style={[styles.itemTag, styles.itemTagMore]}>
                            <Text style={[styles.itemTagText, { color: '#6366f1' }]}>
                                +{extraCount} more
                            </Text>
                        </View>
                    )}
                </View>
            )}

            <View style={styles.cardBottom}>
                <View style={styles.cardMeta}>
                    <View style={styles.metaItem}>
                        <Icon name="calendar" size={11} color="#9ca3af" />
                        <Text style={styles.metaText}>{request.date}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Icon name="package" size={11} color="#9ca3af" />
                        <Text style={styles.metaText}>{request.requestedItems.length} Items</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Icon name="tag" size={11} color="#9ca3af" />
                        <Text style={styles.metaText}>{request.totalQuantity} Qty</Text>
                    </View>
                </View>
                <Icon name="chevron-right" size={16} color={isReady ? '#818cf8' : '#d1d5db'} />
            </View>

            {isReady && (
                <View style={styles.readyBadge}>
                    <Icon name="check-circle" size={13} color="#059669" />
                    <Text style={styles.readyBadgeText}>Ready for Dispatch</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

// ─── Items Modal ──────────────────────────────────────────────────────────────
const RequestedItemsModal = ({ visible, request, onClose, onContinue }) => {
    if (!request) return null;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <View>
                            <Text style={styles.modalTitle}>Request #{request.id}</Text>
                            <Text style={styles.modalSubtitle}>
                                {request.recipientType} • {request.requestedItems.length} item(s)
                            </Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
                            <Icon name="x" size={20} color="#111827" />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={request.requestedItems}
                        keyExtractor={(item, idx) => String(item.RequestedItemId ?? idx)}
                        style={{ maxHeight: 400 }}
                        renderItem={({ item }) => (
                            <View style={styles.modalItemRow}>
                                <View style={styles.modalItemIcon}>
                                    <Icon name="box" size={16} color="#6366f1" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.modalItemType}>{item.ItemType}</Text>
                                    <Text style={styles.modalItemDetail}>
                                        {[item.Category, item.Season, item.Age]
                                            .filter(Boolean)
                                            .join(' • ')}
                                    </Text>
                                </View>
                                <View style={styles.modalItemQtyBadge}>
                                    <Text style={styles.modalItemQtyText}>×{item.Quantity}</Text>
                                </View>
                            </View>
                        )}
                        ItemSeparatorComponent={() => <View style={styles.modalItemSeparator} />}
                        ListEmptyComponent={
                            <View style={styles.modalEmpty}>
                                <Icon name="box" size={40} color="#e5e7eb" />
                                <Text style={styles.emptySubtitle}>No items in this request.</Text>
                            </View>
                        }
                    />

                    <View style={styles.modalFooter}>
                        <TouchableOpacity style={styles.modalCancelBtn} onPress={onClose}>
                            <Text style={styles.modalCancelBtnText}>Close</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.modalContinueBtn}
                            onPress={() => onContinue(request)}
                        >
                            <Text style={styles.modalContinueBtnText}>Continue to Dispatch</Text>
                            <Icon name="arrow-right" size={15} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Dispatching_Dashboard = () => {
    const navigation = useNavigation();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // ── Modal state ──
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [itemsModalVisible, setItemsModalVisible] = useState(false);

    const getDoneeRequests = async (warehouseId) => {
        try {
            const response = await fetch(
                `${API_BASE}Warehouse/getDoneeRequests?warehouseId=${warehouseId}`
            );
            const data = await response.json();
            return data;
        } catch (error) {
            throw new Error(error.message || 'Failed to fetch donee requests');
        }
    };

    // Modified to call the correct filtering API endpoint
    const getDispatchedDoneeRequestIds = async () => {
        try {
            const response = await fetch(
                `${API_BASE}Warehouse/GetDispatchedDoneeRequestIds`
            );
            const data = await response.json();
            return data;
        } catch (error) {
            return [];
        }
    };

    const fetchRequests = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError('');
        try {
            const warehouseId = await getWarehouseId();
            if (!warehouseId) { setError('Warehouse ID not found.'); return; }
            const [dataFromDispatch, data] = await Promise.all([
                getDispatchedDoneeRequestIds(),
                getDoneeRequests(warehouseId),
            ]);
            const filteredData = data.filter(
                item => !dataFromDispatch.includes(item.DoneeRequestId)
            );

            // Sort: Accepted (Status === 2) at the top, then Pending (Status === 1), then Hold (Status === 0)
            const sortedData = filteredData.sort((a, b) => {
                const statusA = a.Status !== undefined ? a.Status : (a.status !== undefined ? a.status : 0);
                const statusB = b.Status !== undefined ? b.Status : (b.status !== undefined ? b.status : 0);

                // Priority: Accepted (2) > Pending (1) > Hold (0)
                if (statusA === 2 && statusB !== 2) return -1;
                if (statusB === 2 && statusA !== 2) return 1;
                if (statusA === 1 && statusB === 0) return -1;
                if (statusB === 1 && statusA === 0) return 1;
                return 0;
            });

            setRequests(Array.isArray(sortedData) ? sortedData.map(formatDoneeRequest) : []);
        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchRequests(); }, [fetchRequests]);

    const filteredRequests = useMemo(() => {
        return requests.filter(r => {
            const matchSearch =
                searchQuery === '' ||
                String(r.id).includes(searchQuery) ||
                r.recipientType.toLowerCase().includes(searchQuery.toLowerCase());
            const matchStatus = statusFilter === 'All' || r.status === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [requests, searchQuery, statusFilter]);

    const stats = useMemo(() => ({
        total: requests.length,
        accepted: requests.filter(r => r.status === 'Accepted').length,
        pending: requests.filter(r => r.status === 'Pending').length,
        onhold: requests.filter(r => r.status === 'Onhold').length,
    }), [requests]);

    // ── Card press → open items modal (instead of navigating directly) ──
    const handleRequestPress = (request) => {
        setSelectedRequest(request);
        setItemsModalVisible(true);
    };

    const handleCloseModal = () => {
        setItemsModalVisible(false);
        setSelectedRequest(null);
    };

    // ── "Continue to Dispatch" inside modal → navigate ──
    const handleContinueToDispatch = (request) => {
        setItemsModalVisible(false);
        navigation.navigate('Dispatching_Items', { doneeRequest: request });
    };

    const ListHeader = () => (
        <View>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Icon name="truck" size={26} color="#6366f1" />
                    <View style={{ marginLeft: 10 }}>
                        <View style={styles.headerTitleRow}>
                            <Text style={styles.headerTitle}>Dispatch Center</Text>
                            <View style={styles.headerBadge}>
                                <Text style={styles.headerBadgeText}>{stats.total} Requests</Text>
                            </View>
                        </View>
                        <Text style={styles.headerSubtitle}>Review and dispatch inventory items.</Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={styles.refreshBtn}
                    onPress={() => fetchRequests(false)}
                    disabled={loading}
                >
                    <Icon name="refresh-cw" size={15} color="#374151" />
                </TouchableOpacity>
            </View>

            <View style={styles.statsRow}>
                <StatCard label="Total Requests" value={stats.total} iconName="package" />
                <StatCard label="Accepted" value={stats.accepted} iconName="check-circle" />
                <StatCard label="Pending" value={stats.pending} iconName="clock" />
                <StatCard label="On Hold" value={stats.onhold} iconName="alert-triangle" />
            </View>

            <View style={styles.searchBox}>
                <View style={styles.searchInputWrapper}>
                    <Icon name="search" size={18} color="#9ca3af" style={{ marginRight: 8 }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by ID or type…"
                        placeholderTextColor="#9ca3af"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Icon name="x" size={16} color="#9ca3af" />
                        </TouchableOpacity>
                    )}
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    {STATUS_FILTERS.map(f => (
                        <TouchableOpacity
                            key={f}
                            style={[styles.filterBtn, statusFilter === f && styles.filterBtnActive]}
                            onPress={() => setStatusFilter(f)}
                        >
                            <Text style={[styles.filterBtnText, statusFilter === f && styles.filterBtnTextActive]}>
                                {f === 'Onhold' ? 'Hold' : f}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {filteredRequests.length > 0 && (
                    <Text style={styles.foundText}>{filteredRequests.length} Found</Text>
                )}
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Loading donee requests…</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Icon name="alert-triangle" size={48} color="#f87171" />
                <Text style={styles.errorTitle}>Failed to load requests</Text>
                <Text style={styles.errorMessage}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={() => fetchRequests()}>
                    <Icon name="refresh-cw" size={15} color="#fff" />
                    <Text style={styles.retryBtnText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
            <FlatList
                data={filteredRequests}
                keyExtractor={item => String(item.id)}
                ListHeaderComponent={<ListHeader />}
                renderItem={({ item }) => (
                    <RequestCard request={item} onPress={handleRequestPress} />
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="box" size={56} color="#e5e7eb" />
                        <Text style={styles.emptyTitle}>No requests found</Text>
                        <Text style={styles.emptySubtitle}>
                            Adjust your search or filter, or wait for new donee requests.
                        </Text>
                    </View>
                }
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchRequests(true)}
                        colors={['#6366f1']}
                        tintColor="#6366f1"
                    />
                }
                showsVerticalScrollIndicator={false}
            />

            <RequestedItemsModal
                visible={itemsModalVisible}
                request={selectedRequest}
                onClose={handleCloseModal}
                onContinue={handleContinueToDispatch}
            />
        </View>
    );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9fafb' },
    listContent: { paddingHorizontal: 16, paddingBottom: 32 },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb', gap: 12 },
    loadingText: { marginTop: 8, fontSize: 14, fontWeight: '600', color: '#6b7280' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    headerTitle: { fontSize: 22, fontWeight: '900', color: '#111827' },
    headerBadge: { backgroundColor: '#eef2ff', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
    headerBadgeText: { fontSize: 10, fontWeight: '900', color: '#6366f1' },
    headerSubtitle: { fontSize: 12, fontWeight: '500', color: '#6b7280', marginTop: 2 },
    refreshBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
    statsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: '#f3f4f6', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
    statIcon: { marginBottom: 6 },
    statValue: { fontSize: 20, fontWeight: '900', color: '#111827', lineHeight: 22 },
    statLabel: { fontSize: 8, fontWeight: '800', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 },
    searchBox: { backgroundColor: '#fff', borderRadius: 20, padding: 12, borderWidth: 1, borderColor: '#f3f4f6', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1, gap: 10 },
    searchInputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
    searchInput: { flex: 1, fontSize: 14, fontWeight: '600', color: '#111827', padding: 0 },
    filterScroll: { flexGrow: 0 },
    filterBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginRight: 6, backgroundColor: '#f3f4f6' },
    filterBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
    filterBtnText: { fontSize: 10, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.6 },
    filterBtnTextActive: { color: '#6366f1' },
    foundText: { fontSize: 10, fontWeight: '900', color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1 },
    card: { backgroundColor: '#fff', borderRadius: 24, padding: 18, marginBottom: 12, borderWidth: 1.5 },
    cardDefault: { borderColor: '#f3f4f6' },
    cardReady: { borderColor: '#a7f3d0' },
    cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
    cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    cardIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    cardIconReady: { backgroundColor: '#eef2ff' },
    cardIconDefault: { backgroundColor: '#f3f4f6' },
    cardTitle: { fontSize: 16, fontWeight: '900', color: '#111827' },
    cardSubtitle: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2 },
    badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 5 },
    badgeDot: { width: 6, height: 6, borderRadius: 3 },
    badgeText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.4 },
    itemTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
    itemTag: { backgroundColor: '#f9fafb', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: '#f3f4f6' },
    itemTagMore: { backgroundColor: '#eef2ff', borderColor: '#c7d2fe' },
    itemTagText: { fontSize: 9, fontWeight: '900', color: '#6b7280', textTransform: 'uppercase' },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f9fafb' },
    cardMeta: { flexDirection: 'row', gap: 12 },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    metaText: { fontSize: 10, fontWeight: '700', color: '#9ca3af' },
    readyBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#ecfdf5', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7, marginTop: 10, borderWidth: 1, borderColor: '#a7f3d0' },
    readyBadgeText: { fontSize: 10, fontWeight: '900', color: '#059669' },
    errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fef2f2', padding: 32, gap: 10 },
    errorTitle: { fontSize: 18, fontWeight: '900', color: '#dc2626', textAlign: 'center' },
    errorMessage: { fontSize: 13, fontWeight: '500', color: '#f87171', textAlign: 'center' },
    retryBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#dc2626', borderRadius: 16, paddingHorizontal: 22, paddingVertical: 12, marginTop: 8 },
    retryBtnText: { fontSize: 13, fontWeight: '900', color: '#fff' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 32 },
    emptyTitle: { fontSize: 20, fontWeight: '900', color: '#111827', marginTop: 16, marginBottom: 8 },
    emptySubtitle: { fontSize: 13, fontWeight: '500', color: '#9ca3af', textAlign: 'center', lineHeight: 20 },

    // ── Modal styles ──
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(17, 24, 39, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 24,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 14,
        paddingBottom: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    modalTitle: { fontSize: 18, fontWeight: '900', color: '#111827' },
    modalSubtitle: { fontSize: 11, fontWeight: '600', color: '#9ca3af', marginTop: 2 },
    modalCloseBtn: {
        padding: 8,
        backgroundColor: '#f3f4f6',
        borderRadius: 12,
    },
    modalItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
    },
    modalItemIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#eef2ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalItemType: { fontSize: 14, fontWeight: '800', color: '#111827' },
    modalItemDetail: { fontSize: 11, fontWeight: '600', color: '#9ca3af', marginTop: 2 },
    modalItemQtyBadge: {
        backgroundColor: '#f3f4f6',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    modalItemQtyText: { fontSize: 12, fontWeight: '900', color: '#374151' },
    modalItemSeparator: { height: 1, backgroundColor: '#f9fafb' },
    modalEmpty: { alignItems: 'center', paddingVertical: 30, gap: 8 },
    modalFooter: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 16,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
    },
    modalCancelBtn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 16,
        backgroundColor: '#f3f4f6',
    },
    modalCancelBtnText: { fontSize: 13, fontWeight: '900', color: '#374151' },
    modalContinueBtn: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 16,
        backgroundColor: '#6366f1',
    },
    modalContinueBtnText: { fontSize: 13, fontWeight: '900', color: '#fff' },
});

export default Dispatching_Dashboard;