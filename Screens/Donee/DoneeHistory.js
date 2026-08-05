// import React, { useRef, useState, useEffect } from 'react';
// import {
//   View, Text, StyleSheet, FlatList, SafeAreaView,
//   TouchableOpacity, Animated, Dimensions, StatusBar,
//   ActivityIndicator, Image, Modal, ScrollView
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';




// const { width } = Dimensions.get('window');

// const DoneeHistory = ({ navigation }) => {
//   const [selectedTab, setSelectedTab] = useState('NGO'); // Tabs: NGO, Myself, Behalf
//   const [historyList, setHistoryList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedRequest, setSelectedRequest] = useState(null);
//   const [isDetailVisible, setIsDetailVisible] = useState(false);
//   const slideAnim = useRef(new Animated.Value(0)).current;

//   const API_BASE_URL = `${APIbase.BASE_URL}/api/`;

//   useEffect(() => {
//     const unsubscribe = navigation.addListener('focus', () => {
//       loadHistory();
//     });
//     return unsubscribe;
//   }, [navigation]);

//   const loadHistory = async () => {
//     try {
//       setLoading(true);
//       const userId = await AsyncStorage.getItem('userId');
//       if (!userId) return;

//       const url = `${API_BASE_URL}Donee/getDoneeRequestsByUser?userId=${userId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       console.log('Fetched Donee History Data:', data);

//       if (Array.isArray(data)) {
//         setHistoryList(data);
//       } else if (data && Array.isArray(data.$values)) {
//         // Handle C# Web API JSON reference loop handling wrapping
//         setHistoryList(data.$values);
//       } else if (data && Array.isArray(data.Data)) {
//         setHistoryList(data.Data);
//       } else {
//         setHistoryList([]);
//       }
//     } catch (error) {
//       console.error('Load Donee History Error:', error);
//     } finally {
//       setLoading(false);
//     }
//   };



//   const getAbsoluteImageUrl = (rawPath) => {
//     if (!rawPath || typeof rawPath !== 'string' || rawPath.trim() === "") {
//       return null;
//     }
//     const IMAGE_BASE_URL = APIbase.BASE_URL;
//     let path = rawPath.split(',')[0].trim().replace(/^~/, '');

//     if (path.startsWith('http')) {
//       const uploadsIndex = path.indexOf('/Uploads/');
//       if (uploadsIndex !== -1) {
//         path = path.substring(uploadsIndex);
//       } else {
//         path = path.replace(/localhost:\d+/g, '192.168.0.106/FB')
//           .replace(/127\.0\.0\.1:\d+/g, '192.168.0.106/FB');
//       }
//     }

//     if (path.startsWith('http')) {
//       return path;
//     } else {
//       if (!path.startsWith('/')) path = '/' + path;
//       return `${IMAGE_BASE_URL}${path}`;
//     }
//   };

//   const getAssistanceType = (recipentId) => {
//     const id = Number(recipentId);
//     if (id === 1) return 'NGO Assistance';
//     if (id === 2) return 'Requested on Behalf';
//     if (id === 3) return 'Requested for Myself';
//     return 'General Assistance';
//   };

//   const parseItemDetails = (itemType) => {
//     let details = {
//       clothType: 'Clothing Item',
//       category: 'General',
//       season: 'Summer',
//       ageGroup: 'Adult',
//       size: 'Medium (M)',
//       color: 'Any Color',
//       quantity: 1
//     };

//     if (!itemType || typeof itemType !== 'string') return details;

//     try {
//       let mainPart = itemType;
//       let extraParts = [];

//       if (itemType.includes(' - ')) {
//         const parts = itemType.split(' - ');
//         mainPart = parts[0];
//         extraParts = parts.slice(1);
//       }

//       if (mainPart.includes('(') && mainPart.includes(')')) {
//         const catStart = mainPart.indexOf('(');
//         const catEnd = mainPart.indexOf(')');
//         details.clothType = mainPart.substring(0, catStart).trim();
//         details.category = mainPart.substring(catStart + 1, catEnd).trim();
//       } else {
//         details.clothType = mainPart.trim();
//       }

//       extraParts.forEach(part => {
//         const clean = part.trim();
//         if (clean.toLowerCase() === 'summer' || clean.toLowerCase() === 'winter') {
//           details.season = clean;
//         } else if (clean.toLowerCase() === 'adult' || clean.toLowerCase() === 'kid' || clean.toLowerCase() === 'infant') {
//           details.ageGroup = clean;
//           if (clean.toLowerCase() === 'infant') details.size = 'Infant (Up to 1Y)';
//           else if (clean.toLowerCase() === 'kid') details.size = '5 - 7 Years';
//           else details.size = 'Medium (M)';
//         } else {
//           if (clean.includes('Qty:') || clean.includes('x')) {
//             details.quantity = clean.replace(/[^0-9]/g, '') || 1;
//           } else {
//             details.size = clean;
//           }
//         }
//       });
//     } catch (e) {
//       console.log('Error parsing item details:', e);
//     }

//     return details;
//   };

//   const getStatusStyle = (status) => {
//     const s = Number(status);
//     if (s === 5) return { label: 'Delivered', color: '#10B981', icon: 'checkbox-marked-circle-outline', step: 5 };
//     if (s === 4) return { label: 'Picked Up', color: '#6366f1', icon: 'package-variant', step: 4 };
//     if (s === 3) return { label: 'Rider Assigned', color: '#8b5cf6', icon: 'bike', step: 3 };
//     if (s === 2) return { label: 'Accepted', color: '#3b82f6', icon: 'check-circle-outline', step: 2 };
//     return { label: 'Pending', color: '#f59e0b', icon: 'clock-outline', step: 1 };
//   };

//   const renderItem = ({ item }) => {
//     const status = getStatusStyle(item.Status);
//     const requestedItems = Array.isArray(item.RequestedItems) ? item.RequestedItems : [];
//     const itemSummary = requestedItems.map(i => i.ItemType).join(', ');

//     return (
//       <TouchableOpacity
//         style={styles.historyCard}
//         activeOpacity={0.9}
//         onPress={() => {
//           setSelectedRequest(item);
//           setIsDetailVisible(true);
//         }}
//       >
//         <View style={styles.cardHeader}>
//           <View style={[styles.statusBadge, { backgroundColor: status.color + '15' }]}>
//             <MaterialCommunityIcons name={status.icon} size={14} color={status.color} />
//             <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
//           </View>
//           <Text style={styles.cardDate}>{item.RequestDate ? new Date(item.RequestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Today'}</Text>
//         </View>

//         <Text style={styles.itemTitle}>{itemSummary || 'No details available'}</Text>

//         <View style={styles.assistanceBadge}>
//           <MaterialCommunityIcons name="hand-heart" size={14} color="#6366f1" />
//           <Text style={styles.assistanceText}>{getAssistanceType(item.RecipentId)}</Text>
//         </View>

//         <View style={[styles.locRow, { marginTop: 12 }]}>
//           <MaterialCommunityIcons name="map-marker-radius-outline" size={16} color="#94a3b8" />
//           <Text style={styles.locText} numberOfLines={1}>{item.Latitude ? `Lat: ${item.Latitude.toFixed(4)}, Lng: ${item.Longitude.toFixed(4)}` : 'Location pinned'}</Text>
//         </View>

//         <View style={styles.warehouseRow}>
//           <MaterialCommunityIcons name="office-building-marker-outline" size={16} color="#64748b" />
//           <Text style={styles.warehouseText}>Assigned Warehouse: WH #{item.WareHouseId}</Text>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   const getFilteredData = () => {
//     return historyList;
//   };

//   return (
//     <SafeAreaView style={styles.mainWrapper}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.topHeader}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
//           <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
//         </TouchableOpacity>
//         <View style={styles.headerTitleBox}>
//           <Text style={styles.headerTitle}>Assistance History</Text>
//           <Text style={styles.headerSub}>Track your aid requests</Text>
//         </View>
//       </View>

//       <View style={styles.container}>
//         {loading ? (
//           <View style={styles.loaderBox}>
//             <ActivityIndicator size="large" color="#10B981" />
//             <Text style={styles.loaderText}>Fetching records...</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={getFilteredData()}
//             keyExtractor={(item, index) => item.DoneeRequestId?.toString() || index.toString()}
//             renderItem={renderItem}
//             showsVerticalScrollIndicator={false}
//             contentContainerStyle={styles.listContent}
//             ListEmptyComponent={
//               <View style={styles.emptyBox}>
//                 <MaterialCommunityIcons name="clipboard-text-off-outline" size={80} color="#e2e8f0" />
//                 <Text style={styles.emptyTitle}>No Requests Yet</Text>
//                 <Text style={styles.emptySub}>Your assistance requests will be listed here once submitted.</Text>
//               </View>
//             }
//           />
//         )}
//       </View>

//       {/* Progress Detail Modal (Donee Assistance Tracking) */}
//       <Modal visible={isDetailVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.detailCard}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Request #{selectedRequest?.DoneeRequestId}</Text>
//               <TouchableOpacity onPress={() => setIsDetailVisible(false)}>
//                 <MaterialCommunityIcons name="close" size={24} color="#94a3b8" />
//               </TouchableOpacity>
//             </View>

//             {selectedRequest && (
//               <ScrollView showsVerticalScrollIndicator={false}>
//                 {getAbsoluteImageUrl(selectedRequest.VerificationUrl) && (
//                   <Image source={{ uri: getAbsoluteImageUrl(selectedRequest.VerificationUrl) }} style={styles.modalImage} resizeMode="cover" />
//                 )}

//                 <View style={styles.progressContainer}>
//                   <View style={styles.progressBar}>
//                     {[1, 2, 3, 4, 5].map((step) => {
//                       const activeStatus = getStatusStyle(selectedRequest.Status);
//                       const isActive = activeStatus.step >= step;
//                       return (
//                         <React.Fragment key={step}>
//                           <View style={[styles.progressNode, isActive && { backgroundColor: '#10B981' }]}>
//                             {isActive ? <MaterialCommunityIcons name="check" size={12} color="#fff" /> : <Text style={styles.nodeText}>{step}</Text>}
//                           </View>
//                           {step < 5 && <View style={[styles.progressLine, activeStatus.step > step && { backgroundColor: '#10B981' }]} />}
//                         </React.Fragment>
//                       );
//                     })}
//                   </View>
//                   <View style={styles.progressLabels}>
//                     <Text style={styles.pLabel}>Pending</Text>
//                     <Text style={styles.pLabel}>Assigned</Text>
//                     <Text style={styles.pLabel}>Delivered</Text>
//                   </View>
//                 </View>

//                 {/* Requested Items Box */}
//                 <View style={styles.itemsBox}>
//                   <Text style={styles.sectionTitle}>Requested Items Breakdown</Text>
//                   {selectedRequest.RequestedItems && selectedRequest.RequestedItems.length > 0 ? (
//                     selectedRequest.RequestedItems.map((item, idx) => {
//                       const parsed = parseItemDetails(item.ItemType);
//                       return (
//                         <View key={idx} style={styles.itemDetailCard}>
//                           <View style={styles.itemDetailHeader}>
//                             <MaterialCommunityIcons name="hanger" size={18} color="#16a34a" />
//                             <Text style={styles.itemDetailName}>{parsed.clothType}</Text>
//                           </View>

//                           <View style={styles.itemSpecsGrid}>
//                             <View style={styles.specItem}>
//                               <Text style={styles.specLabel}>Quantity</Text>
//                               <Text style={styles.specVal}>{parsed.quantity} pcs</Text>
//                             </View>
//                             <View style={styles.specItem}>
//                               <Text style={styles.specLabel}>Age Group</Text>
//                               <Text style={styles.specVal}>{parsed.ageGroup}</Text>
//                             </View>
//                             <View style={styles.specItem}>
//                               <Text style={styles.specLabel}>Size</Text>
//                               <Text style={styles.specVal}>{parsed.size}</Text>
//                             </View>
//                             <View style={styles.specItem}>
//                               <Text style={styles.specLabel}>Color</Text>
//                               <Text style={styles.specVal}>{parsed.color}</Text>
//                             </View>
//                           </View>

//                           <View style={styles.itemBottomRow}>
//                             <Text style={styles.itemCategoryTag}>Category: {parsed.category}</Text>
//                             <Text style={styles.itemCategoryTag}>Season: {parsed.season}</Text>
//                           </View>
//                         </View>
//                       );
//                     })
//                   ) : (
//                     <Text style={styles.noItemsText}>No items specified</Text>
//                   )}
//                 </View>

//                 <View style={styles.infoBox}>
//                   <InfoRow icon="hand-heart" label="Assistance Source" value={getAssistanceType(selectedRequest.RecipentId)} />
//                   <InfoRow icon="calendar-clock" label="Submitted On" value={selectedRequest.RequestDate ? new Date(selectedRequest.RequestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Today'} />
//                   <InfoRow icon="map-marker-outline" label="Location" value={selectedRequest.Latitude ? `${selectedRequest.Latitude.toFixed(4)}, ${selectedRequest.Longitude.toFixed(4)}` : 'Coordinates Hidden'} />
//                   <InfoRow icon="office-building-marker-outline" label="Assigned Warehouse" value={`WH #${selectedRequest.WareHouseId}`} />
//                 </View>
//               </ScrollView>
//             )}
//           </View>
//         </View>
//       </Modal>

//       {/* Floating Bottom Navigation */}
//       <View style={styles.navWrapper}>
//         <View style={styles.navBar}>
//           <NavButton icon="home-outline" label="Home" onPress={() => navigation.navigate('DoneeDashboard')} />
//           <NavButton icon="history" label="History" active />
//           <NavButton icon="account-outline" label="Profile" onPress={() => navigation.navigate('DoneeProfile')} />
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// };

// const InfoRow = ({ icon, label, value }) => (
//   <View style={styles.infoRow}>
//     <MaterialCommunityIcons name={icon} size={20} color="#10B981" style={styles.infoIcon} />
//     <View>
//       <Text style={styles.infoLabel}>{label}</Text>
//       <Text style={styles.infoValue}>{value}</Text>
//     </View>
//   </View>
// );

// const NavButton = ({ icon, label, active, onPress }) => (
//   <TouchableOpacity style={[styles.navBtn, active && styles.navBtnActive]} onPress={onPress}>
//     <MaterialCommunityIcons name={icon} size={24} color={active ? '#fff' : '#94a3b8'} />
//     {active && <Text style={styles.navLabel}>{label}</Text>}
//   </TouchableOpacity>
// );

// const styles = StyleSheet.create({
//   mainWrapper: { flex: 1, backgroundColor: '#f8fafc' },
//   topHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOpacity: 0.05, elevation: 5 },
//   backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   headerTitleBox: { marginLeft: 15 },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
//   headerSub: { fontSize: 12, color: '#64748b', fontWeight: '600' },
//   container: { flex: 1, paddingHorizontal: 25 },
//   tabWrapper: { flexDirection: 'row', backgroundColor: '#f1f5f9', height: 50, borderRadius: 15, marginTop: 25, marginBottom: 20, padding: 5, position: 'relative' },
//   tabIndicator: { position: 'absolute', width: '31%', height: 40, backgroundColor: '#fff', borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.05, elevation: 3 },
//   tabBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   tabBtnText: { fontWeight: '800', color: '#94a3b8', fontSize: 13 },
//   activeTabText: { color: '#0f172a' },
//   listContent: { paddingBottom: 150 },
//   historyCard: { backgroundColor: '#fff', borderRadius: 25, padding: 20, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.04, elevation: 2, borderWidth: 1, borderColor: 'rgba(226, 232, 240, 0.5)' },
//   cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
//   statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, gap: 5 },
//   statusText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
//   cardDate: { fontSize: 12, fontWeight: '800', color: '#94a3b8' },
//   itemTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12, lineHeight: 22 },
//   locRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
//   locText: { fontSize: 12, color: '#94a3b8', marginLeft: 8, fontWeight: '600' },
//   warehouseRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10, marginTop: 5 },
//   warehouseText: { fontSize: 11, color: '#64748b', marginLeft: 8, fontWeight: '700' },
//   loaderBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   loaderText: { marginTop: 15, fontSize: 14, color: '#64748b', fontWeight: '600' },
//   emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
//   emptyTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 20 },
//   emptySub: { textAlign: 'center', fontSize: 14, color: '#94a3b8', marginTop: 10, paddingHorizontal: 40, lineHeight: 20 },
//   navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
//   navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 50, height: 70, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 10, paddingHorizontal: 10 },
//   navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
//   navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 110, height: 50 },
//   navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },

//   // Assistance Type Badge styles
//   assistanceBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start', gap: 5 },
//   assistanceText: { fontSize: 11, fontWeight: '800', color: '#4f46e5' },

//   // Premium Details Modal styles
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.75)', justifyContent: 'flex-end' },
//   detailCard: { backgroundColor: '#fff', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25, maxHeight: '85%' },
//   modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
//   modalTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
//   modalImage: { width: '100%', height: 200, borderRadius: 25, marginBottom: 25 },
//   progressContainer: { marginBottom: 30, paddingHorizontal: 10 },
//   progressBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
//   progressNode: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
//   nodeText: { fontSize: 10, fontWeight: '900', color: '#94a3b8' },
//   progressLine: { flex: 1, height: 3, backgroundColor: '#e2e8f0', marginHorizontal: 2 },
//   progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
//   pLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8' },
//   infoBox: { backgroundColor: '#f8fafc', borderRadius: 25, padding: 20, borderWidth: 1, borderColor: '#f1f5f9', marginBottom: 20 },
//   infoRow: { flexDirection: 'row', marginBottom: 15 },
//   infoIcon: { marginTop: 2, marginRight: 15 },
//   infoLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
//   infoValue: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 2 },
//   itemsBox: { backgroundColor: '#f0fdf4', borderRadius: 25, padding: 20, borderWidth: 1, borderColor: '#dcfce7', marginBottom: 20 },
//   sectionTitle: { fontSize: 12, fontWeight: '800', color: '#16a34a', textTransform: 'uppercase', marginBottom: 12 },
//   itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
//   itemText: { fontSize: 14, fontWeight: '700', color: '#1e293b', marginLeft: 10 },
//   noItemsText: { fontSize: 14, fontWeight: '600', color: '#94a3b8', fontStyle: 'italic' },

//   // Specs breakdown grid styles
//   itemDetailCard: { backgroundColor: '#fff', borderRadius: 20, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
//   itemDetailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
//   itemDetailName: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
//   itemSpecsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10, gap: 10 },
//   specItem: { width: '45%', backgroundColor: '#f8fafc', borderRadius: 10, padding: 8, borderWidth: 1, borderColor: '#f1f5f9' },
//   specLabel: { fontSize: 9, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
//   specVal: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginTop: 2 },
//   itemBottomRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
//   itemCategoryTag: { fontSize: 11, fontWeight: '700', color: '#16a34a' },
// });

// export default DoneeHistory;


import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, SafeAreaView,
  TouchableOpacity, Animated, Dimensions, StatusBar,
  ActivityIndicator, Image, Modal, ScrollView
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const DoneeHistory = ({ navigation }) => {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState('');
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [ratedRequests, setRatedRequests] = useState([]);

  const API_BASE_URL = `${APIbase.BASE_URL}/api/`;

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadHistory();
      loadRatedRequests();
    });
    return unsubscribe;
  }, [navigation]);

  const loadRatedRequests = async () => {
    try {
      const json = await AsyncStorage.getItem('@rated_donee_requests');
      if (json) {
        setRatedRequests(JSON.parse(json));
      }
    } catch (e) {}
  };

  const loadHistory = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      const url = `${API_BASE_URL}Donee/getDoneeRequestsByUser?userId=${userId}`;
      const response = await fetch(url);
      const data = await response.json();
      if (Array.isArray(data)) {
        setHistoryList(data);
      } else if (data && Array.isArray(data.$values)) {
        setHistoryList(data.$values);
      } else if (data && Array.isArray(data.Data)) {
        setHistoryList(data.Data);
      } else {
        setHistoryList([]);
      }
    } catch (error) {
      console.error('Load Donee History Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAbsoluteImageUrl = (rawPath) => {
    if (!rawPath || typeof rawPath !== 'string' || rawPath.trim() === '') return null;
    const IMAGE_BASE_URL = APIbase.BASE_URL;
    let path = rawPath.split(',')[0].trim().replace(/^~/, '');
    if (path.startsWith('http')) {
      const uploadsIndex = path.indexOf('/Uploads/');
      if (uploadsIndex !== -1) {
        path = path.substring(uploadsIndex);
      } else {
        path = path.replace(/localhost:\d+/g, '192.168.0.106/FB')
          .replace(/127\.0\.0\.1:\d+/g, '192.168.0.106/FB');
      }
    }
    if (path.startsWith('http')) return path;
    if (!path.startsWith('/')) path = '/' + path;
    return `${IMAGE_BASE_URL}${path}`;
  };

  const getAssistanceType = (recipentId) => {
    const id = Number(recipentId);
    if (id === 1) return 'NGO Assistance';
    if (id === 2) return 'Requested on Behalf';
    if (id === 3) return 'Requested for Myself';
    return 'General Assistance';
  };

  const parseItemDetails = (itemType) => {
    let details = {
      clothType: 'Clothing Item', category: 'General', season: 'Summer',
      ageGroup: 'Adult', size: 'Medium (M)', color: 'Any Color', quantity: 1
    };
    if (!itemType || typeof itemType !== 'string') return details;
    try {
      let mainPart = itemType;
      let extraParts = [];
      if (itemType.includes(' - ')) {
        const parts = itemType.split(' - ');
        mainPart = parts[0];
        extraParts = parts.slice(1);
      }
      if (mainPart.includes('(') && mainPart.includes(')')) {
        const catStart = mainPart.indexOf('(');
        const catEnd = mainPart.indexOf(')');
        details.clothType = mainPart.substring(0, catStart).trim();
        details.category = mainPart.substring(catStart + 1, catEnd).trim();
      } else {
        details.clothType = mainPart.trim();
      }
      extraParts.forEach(part => {
        const clean = part.trim();
        if (clean.toLowerCase() === 'summer' || clean.toLowerCase() === 'winter') {
          details.season = clean;
        } else if (['adult', 'kid', 'infant'].includes(clean.toLowerCase())) {
          details.ageGroup = clean;
        } else {
          details.size = clean;
        }
      });
    } catch (e) { }
    return details;
  };

  // Status 0 = Scheduled/Hold, 1 = Pending, 2 = Accepted, 3 = Assigned, 5 = Delivered/Completed
  const getStatusStyle = (status) => {
    const s = Number(status);
    if (s === 0) return { label: 'Scheduled', color: '#8b5cf6', icon: 'clock-time-four-outline', step: 0 };
    if (s === 5) return { label: 'Delivered', color: '#10B981', icon: 'checkbox-marked-circle-outline', step: 5 };
    if (s === 4) return { label: 'Picked Up', color: '#6366f1', icon: 'package-variant', step: 4 };
    if (s === 3) return { label: 'Rider Assigned', color: '#8b5cf6', icon: 'bike', step: 3 };
    if (s === 2) return { label: 'Accepted', color: '#3b82f6', icon: 'check-circle-outline', step: 2 };
    return { label: 'Pending', color: '#f59e0b', icon: 'clock-outline', step: 1 };
  };

  const renderItem = ({ item }) => {
    const status = getStatusStyle(item.Status);
    const requestedItems = Array.isArray(item.RequestedItems) ? item.RequestedItems : [];
    const itemSummary = requestedItems.map(i => i.ItemType).join(', ');
    const isDelivered = Number(item.Status) === 5;
    const isScheduled = item.IsScheduled === true || item.IsScheduled === 1;

    return (
      <TouchableOpacity
        style={styles.historyCard}
        activeOpacity={0.9}
        onPress={() => {
          setSelectedRequest(item);
          setIsDetailVisible(true);
        }}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '15' }]}>
            <MaterialCommunityIcons name={status.icon} size={14} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
          <View style={styles.badgesRight}>
            {isScheduled && (
              <View style={styles.scheduledBadge}>
                <MaterialCommunityIcons name="clock-time-four-outline" size={12} color="#8b5cf6" />
                <Text style={styles.scheduledText}>Scheduled</Text>
              </View>
            )}
            <Text style={styles.cardDate}>
              {item.RequestDate
                ? new Date(item.RequestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Today'}
            </Text>
          </View>
        </View>

        <Text style={styles.itemTitle}>{itemSummary || 'No details available'}</Text>

        <View style={styles.assistanceBadge}>
          <MaterialCommunityIcons name="hand-heart" size={14} color="#6366f1" />
          <Text style={styles.assistanceText}>{getAssistanceType(item.RecipentId)}</Text>
        </View>

        <View style={[styles.locRow, { marginTop: 12 }]}>
          <MaterialCommunityIcons name="map-marker-radius-outline" size={16} color="#94a3b8" />
          <Text style={styles.locText} numberOfLines={1}>
            {item.Latitude ? `Lat: ${item.Latitude.toFixed(4)}, Lng: ${item.Longitude.toFixed(4)}` : 'Location pinned'}
          </Text>
        </View>

        <View style={styles.warehouseRow}>
          <MaterialCommunityIcons name="office-building-marker-outline" size={16} color="#64748b" />
          <Text style={styles.warehouseText}>Assigned Warehouse: WH #{item.WareHouseId}</Text>
        </View>

       
        {/* Rate Now button for delivered items */}
        {isDelivered && (
          <TouchableOpacity
            style={styles.rateNowBtn}
            onPress={() => navigation.navigate('RatingScreen', {
              doneeRequestId: item.DoneeRequestId,
              warehouseId: item.WareHouseId,
              doneeRequest: item
            })}
          >
            <MaterialCommunityIcons name="star-outline" size={16} color="#fff" />
            <Text style={styles.rateNowText}>Rate This Delivery</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.mainWrapper}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Assistance History</Text>
          <Text style={styles.headerSub}>Track your aid requests</Text>
        </View>
      </View>

      <View style={styles.container}>
        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={styles.loaderText}>Fetching records...</Text>
          </View>
        ) : (
          <FlatList
            data={historyList}
            keyExtractor={(item, index) => item.DoneeRequestId?.toString() || index.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="clipboard-text-off-outline" size={80} color="#e2e8f0" />
                <Text style={styles.emptyTitle}>No Requests Yet</Text>
                <Text style={styles.emptySub}>Your assistance requests will be listed here once submitted.</Text>
              </View>
            }
          />
        )}
      </View>

      {/* Progress Detail Modal */}
      <Modal visible={isDetailVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.detailCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request #{selectedRequest?.DoneeRequestId}</Text>
              <TouchableOpacity onPress={() => setIsDetailVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {selectedRequest && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {getAbsoluteImageUrl(selectedRequest.VerificationUrl) && (
                  <Image source={{ uri: getAbsoluteImageUrl(selectedRequest.VerificationUrl) }} style={styles.modalImage} resizeMode="cover" />
                )}

                {/* Scheduled Info Banner */}
                {(selectedRequest.IsScheduled === true || selectedRequest.IsScheduled === 1) && (
                  <View style={styles.scheduledBanner}>
                    <MaterialCommunityIcons name="clock-time-four-outline" size={18} color="#8b5cf6" />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.scheduledBannerTitle}>Scheduled Request</Text>
                      {selectedRequest.ScheduledTime && (
                        <Text style={styles.scheduledBannerSub}>
                          Activates: {new Date(selectedRequest.ScheduledTime).toLocaleString()}
                        </Text>
                      )}
                      {selectedRequest.RecurrenceType && selectedRequest.RecurrenceType !== 'None' && (
                        <Text style={styles.scheduledBannerSub}>Recurrence: {selectedRequest.RecurrenceType}</Text>
                      )}
                    </View>
                  </View>
                )}

                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    {[1, 2, 3, 4, 5].map((step) => {
                      const activeStatus = getStatusStyle(selectedRequest.Status);
                      const isActive = activeStatus.step >= step;
                      return (
                        <React.Fragment key={step}>
                          <View style={[styles.progressNode, isActive && { backgroundColor: '#10B981' }]}>
                            {isActive
                              ? <MaterialCommunityIcons name="check" size={12} color="#fff" />
                              : <Text style={styles.nodeText}>{step}</Text>
                            }
                          </View>
                          {step < 5 && <View style={[styles.progressLine, activeStatus.step > step && { backgroundColor: '#10B981' }]} />}
                        </React.Fragment>
                      );
                    })}
                  </View>
                  <View style={styles.progressLabels}>
                    <Text style={styles.pLabel}>Pending</Text>
                    <Text style={styles.pLabel}>Assigned</Text>
                    <Text style={styles.pLabel}>Delivered</Text>
                  </View>
                </View>

                {/* Requested Items */}
                <View style={styles.itemsBox}>
                  <Text style={styles.sectionTitle}>Requested Items Breakdown</Text>
                  {selectedRequest.RequestedItems && selectedRequest.RequestedItems.length > 0 ? (
                    selectedRequest.RequestedItems.map((item, idx) => {
                      const parsed = parseItemDetails(item.ItemType);
                      return (
                        <View key={idx} style={styles.itemDetailCard}>
                          <View style={styles.itemDetailHeader}>
                            <MaterialCommunityIcons name="hanger" size={18} color="#16a34a" />
                            <Text style={styles.itemDetailName}>{parsed.clothType}</Text>
                          </View>
                          <View style={styles.itemSpecsGrid}>
                            <View style={styles.specItem}>
                              <Text style={styles.specLabel}>Quantity</Text>
                              <Text style={styles.specVal}>{parsed.quantity} pcs</Text>
                            </View>
                            <View style={styles.specItem}>
                              <Text style={styles.specLabel}>Age Group</Text>
                              <Text style={styles.specVal}>{parsed.ageGroup}</Text>
                            </View>
                            <View style={styles.specItem}>
                              <Text style={styles.specLabel}>Size</Text>
                              <Text style={styles.specVal}>{parsed.size}</Text>
                            </View>
                            <View style={styles.specItem}>
                              <Text style={styles.specLabel}>Color</Text>
                              <Text style={styles.specVal}>{parsed.color}</Text>
                            </View>
                          </View>
                          <View style={styles.itemBottomRow}>
                            <Text style={styles.itemCategoryTag}>Category: {parsed.category}</Text>
                            <Text style={styles.itemCategoryTag}>Season: {parsed.season}</Text>
                          </View>
                        </View>
                      );
                    })
                  ) : (
                    <Text style={styles.noItemsText}>No items specified</Text>
                  )}
                </View>

                <View style={styles.infoBox}>
                  <InfoRow icon="hand-heart" label="Assistance Source" value={getAssistanceType(selectedRequest.RecipentId)} />
                  <InfoRow icon="calendar-clock" label="Submitted On" value={selectedRequest.RequestDate ? new Date(selectedRequest.RequestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Today'} />
                  <InfoRow icon="map-marker-outline" label="Location" value={selectedRequest.Latitude ? `${selectedRequest.Latitude.toFixed(4)}, ${selectedRequest.Longitude.toFixed(4)}` : 'Coordinates Hidden'} />
                  <InfoRow icon="office-building-marker-outline" label="Assigned Warehouse" value={`WH #${ selectedRequest.WareHouseId}`} />
                  <InfoRow icon="office-building-marker-outline" label="WorkerId" value={`WH #${selectedRequest.workerId}`} />
                  
                </View>

                {/* Rate Now in modal */}
                {Number(selectedRequest?.Status) === 5 && (
                  <TouchableOpacity
                    style={[styles.rateNowBtn, { marginTop: 0, marginBottom: 20 }]}
                    onPress={() => {
                      setIsDetailVisible(false);
                      navigation.navigate('RatingScreen', {
                        doneeRequestId: selectedRequest.DoneeRequestId,
                        warehouseId: selectedRequest.WareHouseId,
                        doneeRequest: selectedRequest,
                      });
                    }}
                  >
                    <MaterialCommunityIcons name="star-outline" size={18} color="#fff" />
                    <Text style={styles.rateNowText}>Rate This Delivery</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Bottom Nav */}
      <View style={styles.navWrapper}>
        <View style={styles.navBar}>
          <NavButton icon="home-outline" label="Home" onPress={() => navigation.navigate('DoneeDashboard')} />
          <NavButton icon="history" label="History" active />
          <NavButton icon="account-outline" label="Profile" onPress={() => navigation.navigate('DoneeProfile')} />
        </View>
      </View>
    </SafeAreaView>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <MaterialCommunityIcons name={icon} size={20} color="#10B981" style={styles.infoIcon} />
    <View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const NavButton = ({ icon, label, active, onPress }) => (
  <TouchableOpacity style={[styles.navBtn, active && styles.navBtnActive]} onPress={onPress}>
    <MaterialCommunityIcons name={icon} size={24} color={active ? '#fff' : '#94a3b8'} />
    {active && <Text style={styles.navLabel}>{label}</Text>}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  mainWrapper: { flex: 1, backgroundColor: '#f8fafc' },
  topHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOpacity: 0.05, elevation: 5 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerTitleBox: { marginLeft: 15 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  headerSub: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  container: { flex: 1, paddingHorizontal: 25 },
  listContent: { paddingBottom: 150, paddingTop: 15 },
  historyCard: { backgroundColor: '#fff', borderRadius: 25, padding: 20, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.04, elevation: 2, borderWidth: 1, borderColor: 'rgba(226, 232, 240, 0.5)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, gap: 5 },
  statusText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  badgesRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scheduledBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ede9fe', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  scheduledText: { fontSize: 9, fontWeight: '800', color: '#8b5cf6' },
  cardDate: { fontSize: 12, fontWeight: '800', color: '#94a3b8' },
  itemTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12, lineHeight: 22 },
  locRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locText: { fontSize: 12, color: '#94a3b8', marginLeft: 8, fontWeight: '600' },
  warehouseRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10, marginTop: 5 },
  warehouseText: { fontSize: 11, color: '#64748b', marginLeft: 8, fontWeight: '700' },
  rateNowBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f59e0b', borderRadius: 12, paddingVertical: 10, marginTop: 12, gap: 6 },
  rateNowText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  alreadyRatedBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ecfdf5', borderRadius: 12, paddingVertical: 10, marginTop: 12, gap: 6, borderWidth: 1, borderColor: '#a7f3d0' },
  alreadyRatedText: { color: '#059669', fontWeight: '800', fontSize: 13 },
  loaderBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 15, fontSize: 14, color: '#64748b', fontWeight: '600' },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 20 },
  emptySub: { textAlign: 'center', fontSize: 14, color: '#94a3b8', marginTop: 10, paddingHorizontal: 40, lineHeight: 20 },
  navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 50, height: 70, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 10, paddingHorizontal: 10 },
  navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
  navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 110, height: 50 },
  navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },
  assistanceBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start', gap: 5 },
  assistanceText: { fontSize: 11, fontWeight: '800', color: '#4f46e5' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.75)', justifyContent: 'flex-end' },
  detailCard: { backgroundColor: '#fff', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  modalImage: { width: '100%', height: 200, borderRadius: 25, marginBottom: 25 },
  scheduledBanner: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#ede9fe', borderRadius: 16, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: '#ddd6fe' },
  scheduledBannerTitle: { fontSize: 13, fontWeight: '800', color: '#6d28d9' },
  scheduledBannerSub: { fontSize: 12, color: '#7c3aed', marginTop: 2 },
  progressContainer: { marginBottom: 30, paddingHorizontal: 10 },
  progressBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressNode: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  nodeText: { fontSize: 10, fontWeight: '900', color: '#94a3b8' },
  progressLine: { flex: 1, height: 3, backgroundColor: '#e2e8f0', marginHorizontal: 2 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  pLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8' },
  infoBox: { backgroundColor: '#f8fafc', borderRadius: 25, padding: 20, borderWidth: 1, borderColor: '#f1f5f9', marginBottom: 20 },
  infoRow: { flexDirection: 'row', marginBottom: 15 },
  infoIcon: { marginTop: 2, marginRight: 15 },
  infoLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
  infoValue: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  itemsBox: { backgroundColor: '#f0fdf4', borderRadius: 25, padding: 20, borderWidth: 1, borderColor: '#dcfce7', marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '800', color: '#16a34a', textTransform: 'uppercase', marginBottom: 12 },
  noItemsText: { fontSize: 14, fontWeight: '600', color: '#94a3b8', fontStyle: 'italic' },
  itemDetailCard: { backgroundColor: '#fff', borderRadius: 20, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  itemDetailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  itemDetailName: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
  itemSpecsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10, gap: 10 },
  specItem: { width: '45%', backgroundColor: '#f8fafc', borderRadius: 10, padding: 8, borderWidth: 1, borderColor: '#f1f5f9' },
  specLabel: { fontSize: 9, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
  specVal: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  itemBottomRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
  itemCategoryTag: { fontSize: 11, fontWeight: '700', color: '#16a34a' },
});

export default DoneeHistory;