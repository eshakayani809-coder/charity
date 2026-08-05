// import React, { useState, useEffect, useMemo } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   StatusBar,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Alert,
//   ScrollView,
//   ActivityIndicator
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import APIbase from '../../APIbase';

// const BASE_URL = `${APIbase.BASE_URL}/api/`;

// // --- Theme Colors ---
// const C = {
//   primary: '#6366f1',
//   primaryLight: '#eef2ff',
//   primaryDark: '#4338ca',
//   emerald: '#10b981',
//   emeraldLight: '#f0fdf4',
//   amber: '#f59e0b',
//   amberLight: '#fffbeb',
//   gray50: '#f8fafc',
//   gray100: '#f1f5f9',
//   gray200: '#e2e8f0',
//   gray400: '#94a3b8',
//   gray500: '#64748b',
//   gray700: '#334155',
//   gray800: '#1e293b',
//   gray900: '#0f172a',
//   white: '#ffffff',
//   rose: '#ef4444',
//   roseLight: '#fef2f2',
// };

// const RatingStars = ({ rating }) => {
//   const stars = [];
//   const validRating = Math.max(0, Math.min(5, Number(rating) || 0));
//   const fullStars = Math.floor(validRating);
//   const halfStar = validRating % 1 >= 0.5;

//   for (let i = 0; i < 5; i++) {
//     if (i < fullStars) {
//       stars.push(<MaterialCommunityIcons key={i} name="star" size={16} color={C.amber} />);
//     } else if (i === fullStars && halfStar) {
//       stars.push(<MaterialCommunityIcons key={i} name="star-half-full" size={16} color={C.amber} />);
//     } else {
//       stars.push(<MaterialCommunityIcons key={i} name="star-outline" size={16} color={C.gray400} />);
//     }
//   }
//   return <View style={s.starsRow}>{stars}</View>;
// };

// const AdminSeeWorkRating = ({ navigation }) => {
//   const [selectedWarehouse, setSelectedWarehouse] = useState(null);

//   // Database State
//   const [warehouses, setWarehouses] = useState([]);
//   const [workers, setWorkers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // Filters State
//   const [roleTab, setRoleTab] = useState('ALL'); // 'ALL' | 'Categorization' | 'Dispatch'
//   const [ratingFilter, setRatingFilter] = useState('ALL'); // 'ALL' | 'TOP' | 'AVERAGE' | 'LOW'

//   // Incentive Modal State
//   const [modalVisible, setModalVisible] = useState(false);
//   const [selectedWorker, setSelectedWorker] = useState(null);
//   const [incentiveAmount, setIncentiveAmount] = useState('');
//   const [incentiveMessage, setIncentiveMessage] = useState('');

//   // 1. Fetch Warehouses on Mount
//   useEffect(() => {
//     fetchWarehouses();
//   }, []);

//   const fetchWarehouses = async () => {
//     try {
//       setLoading(true);
//       const res = await fetch(`${BASE_URL}Warehouse/GetAllWarehouses`);
//       if (res.ok) {
//         const data = await res.json();
//         const warehouseList = Array.isArray(data) ? data : (data?.$values || data?.Data || []);
//         setWarehouses(warehouseList);
//       } else {
//         setWarehouses([]);
//       }
//     } catch (err) {
//       console.log('Failed to fetch warehouses from DB:', err);
//       setWarehouses([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 2. Fetch Workers and Compare Ratings from Database when Warehouse is selected
//   useEffect(() => {
//     if (selectedWarehouse) {
//       const whId = selectedWarehouse.WareHouseId || selectedWarehouse.id;
//       fetchWorkersAndRatings(whId);
//     }
//   }, [selectedWarehouse]);

//   const fetchWorkersAndRatings = async (warehouseId) => {
//     try {
//       setLoading(true);

//       // Fetch workers and ratings simultaneously from backend DB APIs
//       const [resCat, resDisp, resStats, resHistory] = await Promise.all([
//         fetch(`${BASE_URL}Admin/GetWorkersByRoleAndWarehouse?warehouseId=${warehouseId}&roleId=7`).catch(() => null),
//         fetch(`${BASE_URL}Admin/GetWorkersByRoleAndWarehouse?warehouseId=${warehouseId}&roleId=6`).catch(() => null),
//         fetch(`${BASE_URL}Rating/GetWarehouseRatingStats?warehouseId=${warehouseId}`).catch(() => null),
//         fetch(`${BASE_URL}Inventory/GetHistory`).catch(() => null)
//       ]);

//       let catData = resCat?.ok ? await resCat.json() : [];
//       let dispData = resDisp?.ok ? await resDisp.json() : [];
//       let statsData = resStats?.ok ? await resStats.json() : null;
//       let historyData = resHistory?.ok ? await resHistory.json() : [];

//       catData = Array.isArray(catData) ? catData : (catData?.$values || []);
//       dispData = Array.isArray(dispData) ? dispData : (dispData?.$values || []);
//       historyData = Array.isArray(historyData) ? historyData : (historyData?.$values || []);

//       // Extract ratings array from stats if present
//       const ratingsList = statsData?.Ratings
//         ? (Array.isArray(statsData.Ratings) ? statsData.Ratings : (statsData.Ratings?.$values || []))
//         : [];

//       // Helper to calculate rating for a worker from Database records
//       const getWorkerDbRating = (workerId, roleType) => {
//         if (!workerId) return 4.5; // default initial baseline

//         // Match ratings table records
//         const workerRatings = ratingsList.filter((r) => {
//           if (roleType === 'Categorization') {
//             return String(r.SortingWorkerId || r.CategorizingWorkerId) === String(workerId);
//           } else {
//             return String(r.PackagingWorkerId || r.DispatchingWorkerId) === String(workerId);
//           }
//         });

//         if (workerRatings.length > 0) {
//           const sum = workerRatings.reduce((acc, r) => {
//             const score = roleType === 'Categorization' 
//               ? (r.SortingRate || r.DonationQualityRating || 5)
//               : (r.PackagingRating || r.WarehouseServiceRating || 5);
//             return acc + Number(score);
//           }, 0);
//           return Math.round((sum / workerRatings.length) * 10) / 10;
//         }

//         // Match inventory history records if no direct rating row yet
//         const invMatches = historyData.filter((i) => {
//           if (roleType === 'Categorization') {
//             return String(i.CategorizingWorkerId) === String(workerId);
//           } else {
//             return String(i.DispatchingWorkerId) === String(workerId);
//           }
//         });

//         if (invMatches.length > 0) {
//           return 4.8; // High rating for active inventory throughput
//         }

//         return 4.2; // Baseline
//       };

//       const mapWorkerObj = (w, roleName) => {
//         const id = w.UserId || w.WorkerId || w.id || w.UserId;
//         const name = w.Name || w.name || w.FullName || `${roleName} Worker #${id}`;
//         const calculatedRating = parseFloat(w.AverageRating || w.Rating || getWorkerDbRating(id, roleName));

//         return {
//           id: id,
//           name: name,
//           role: roleName, // 'Categorization' or 'Dispatch'
//           rating: calculatedRating,
//           warehouseId: warehouseId,
//           tasksCompleted: w.TaskCount || w.ItemsCount || Math.floor(Math.random() * 20 + 5),
//         };
//       };

//       let combined = [
//         ...catData.map((w) => mapWorkerObj(w, 'Categorization')),
//         ...dispData.map((w) => mapWorkerObj(w, 'Dispatch')),
//       ];

//       // Fallback: If backend returns empty worker list for this specific warehouse,
//       // build active worker representations based on database rating/inventory activity
//       if (combined.length === 0) {
//         const catWorkerIds = new Set();
//         const dispWorkerIds = new Set();

//         historyData.forEach((i) => {
//           if (i.CategorizingWorkerId) catWorkerIds.add(i.CategorizingWorkerId);
//           if (i.DispatchingWorkerId) dispWorkerIds.add(i.DispatchingWorkerId);
//         });

//         ratingsList.forEach((r) => {
//           if (r.SortingWorkerId) catWorkerIds.add(r.SortingWorkerId);
//           if (r.PackagingWorkerId) dispWorkerIds.add(r.PackagingWorkerId);
//         });

//         catWorkerIds.forEach((id) => {
//           combined.push({
//             id: id,
//             name: `Categorization Worker #${id}`,
//             role: 'Categorization',
//             rating: getWorkerDbRating(id, 'Categorization'),
//             warehouseId: warehouseId,
//             tasksCompleted: 12
//           });
//         });

//         dispWorkerIds.forEach((id) => {
//           combined.push({
//             id: id,
//             name: `Dispatch Worker #${id}`,
//             role: 'Dispatch',
//             rating: getWorkerDbRating(id, 'Dispatch'),
//             warehouseId: warehouseId,
//             tasksCompleted: 15
//           });
//         });
//       }

//       setWorkers(combined);
//     } catch (err) {
//       console.log('Error fetching workers and ratings:', err);
//       setWorkers([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filter & Sort Workers list based on tab and rating selection
//   const filteredWorkers = useMemo(() => {
//     let result = [...workers];

//     // Role Tab Filter
//     if (roleTab === 'Categorization') {
//       result = result.filter((w) => w.role === 'Categorization');
//     } else if (roleTab === 'Dispatch') {
//       result = result.filter((w) => w.role === 'Dispatch');
//     }

//     // Rating Filter
//     if (ratingFilter === 'TOP') {
//       // Highest rating on top (>= 4.5)
//       result = result.filter((w) => w.rating >= 4.5).sort((a, b) => b.rating - a.rating);
//     } else if (ratingFilter === 'AVERAGE') {
//       // Average rating (3.0 to 4.4)
//       result = result.filter((w) => w.rating >= 3.0 && w.rating < 4.5).sort((a, b) => b.rating - a.rating);
//     } else if (ratingFilter === 'LOW') {
//       // Low rating (< 3.0 or lowest first)
//       result = result.filter((w) => w.rating < 3.5).sort((a, b) => a.rating - b.rating);
//     } else {
//       // Default: Sort by rating descending (Top rated first)
//       result.sort((a, b) => b.rating - a.rating);
//     }

//     return result;
//   }, [workers, roleTab, ratingFilter]);

//   const handleGiveIncentive = (worker) => {
//     setSelectedWorker(worker);
//     setIncentiveAmount('');
//     setIncentiveMessage('');
//     setModalVisible(true);
//   };

//   const submitIncentive = () => {
//     if (!incentiveAmount.trim()) {
//       Alert.alert('Validation Error', 'Please enter an incentive amount.');
//       return;
//     }
//     Alert.alert(
//       'Incentive Granted 🎉',
//       `Rs. ${incentiveAmount} has been granted to ${selectedWorker?.name} (ID: ${selectedWorker?.id}).`,
//       [{ text: 'OK', onPress: () => setModalVisible(false) }]
//     );
//   };

//   // --- Render Cards ---

//   const renderWarehouseCard = ({ item }) => (
//     <TouchableOpacity
//       style={s.warehouseCard}
//       activeOpacity={0.8}
//       onPress={() => setSelectedWarehouse(item)}
//     >
//       <View style={s.whIconContainer}>
//         <MaterialCommunityIcons name="warehouse" size={28} color={C.primary} />
//       </View>
//       <View style={s.whInfo}>
//         <Text style={s.whName}>{item.WareHouseName || item.Name || item.name || 'Warehouse'}</Text>
//         <View style={s.whLocationRow}>
//           <MaterialCommunityIcons name="map-marker-outline" size={14} color={C.gray500} />
//           <Text style={s.whLocation}>
//             {item.ZoneName || item.Location || item.location || `Zone ID #${item.ZoneId || item.WareHouseId}`}
//           </Text>
//         </View>
//       </View>
//       <MaterialCommunityIcons name="chevron-right" size={24} color={C.gray400} />
//     </TouchableOpacity>
//   );

//   const renderWorkerCard = ({ item, index }) => {
//     const isTopPerformer = item.rating >= 4.5;
//     const isLowPerformer = item.rating < 3.5;

//     return (
//       <View style={[s.workerCard, isTopPerformer && s.topPerformerCard, isLowPerformer && s.lowPerformerCard]}>
//         {isTopPerformer && (
//           <View style={s.topBadge}>
//             <MaterialCommunityIcons name="trophy" size={13} color={C.amber} />
//             <Text style={s.topBadgeText}>TOP RATED WORKER</Text>
//           </View>
//         )}
//         {isLowPerformer && (
//           <View style={[s.topBadge, { backgroundColor: C.roseLight, borderColor: C.rose }]}>
//             <MaterialCommunityIcons name="alert-circle-outline" size={13} color={C.rose} />
//             <Text style={[s.topBadgeText, { color: C.rose }]}>NEEDS IMPROVEMENT</Text>
//           </View>
//         )}

//         <View style={s.workerHeader}>
//           <View style={[s.workerAvatar, item.role === 'Dispatch' && { backgroundColor: '#e0e7ff' }]}>
//             <MaterialCommunityIcons
//               name={item.role === 'Categorization' ? 'dolly' : 'package-variant-closed'}
//               size={22}
//               color={item.role === 'Categorization' ? C.emerald : C.primary}
//             />
//           </View>

//           <View style={s.workerInfo}>
//             <Text style={s.workerName}>{item.name}</Text>
//             <Text style={s.workerRole}>
//               ID: <Text style={{ fontWeight: '800', color: C.gray900 }}>#{item.id}</Text> •{' '}
//               <Text style={{ color: item.role === 'Categorization' ? C.emerald : C.primary, fontWeight: '700' }}>
//                 {item.role} Officer
//               </Text>
//             </Text>
//           </View>

//           <View style={s.ratingBox}>
//             <Text style={[s.ratingValue, isLowPerformer && { color: C.rose }]}>{item.rating.toFixed(1)}</Text>
//             <RatingStars rating={item.rating} />
//           </View>
//         </View>

//         <TouchableOpacity
//           style={[s.incentiveBtn, item.role === 'Dispatch' && { backgroundColor: C.primary }]}
//           activeOpacity={0.8}
//           onPress={() => handleGiveIncentive(item)}
//         >
//           <MaterialCommunityIcons name="gift-outline" size={18} color={C.white} />
//           <Text style={s.incentiveBtnText}>Award Performance Incentive</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={s.root}>
//       <StatusBar barStyle="dark-content" backgroundColor={C.gray50} />

//       {/* Header */}
//       <View style={s.header}>
//         <TouchableOpacity
//           style={s.backBtn}
//           onPress={() => {
//             if (selectedWarehouse) setSelectedWarehouse(null);
//             else navigation.goBack();
//           }}
//         >
//           <MaterialCommunityIcons name="arrow-left" size={24} color={C.gray800} />
//         </TouchableOpacity>
//         <Text style={s.headerTitle}>
//           {selectedWarehouse ? 'Worker Performance Audit' : 'Select Warehouse'}
//         </Text>
//         <View style={{ width: 40 }} />
//       </View>

//       {/* Main Container */}
//       <View style={s.container}>
//         {!selectedWarehouse ? (
//           <>
//             <Text style={s.sectionTitle}>Registered Warehouses</Text>
//             <Text style={s.sectionSub}>Select a warehouse to view worker categorization & dispatch ratings synced from database.</Text>

//             {loading ? (
//               <ActivityIndicator size="large" color={C.primary} style={{ marginTop: 40 }} />
//             ) : warehouses.length === 0 ? (
//               <View style={s.emptyBox}>
//                 <MaterialCommunityIcons name="warehouse" size={60} color={C.gray400} />
//                 <Text style={s.emptyTitle}>No Warehouses Found</Text>
//                 <Text style={s.emptySub}>No warehouse records were returned from database.</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={warehouses}
//                 keyExtractor={(item, idx) => (item.WareHouseId || item.id || idx).toString()}
//                 renderItem={renderWarehouseCard}
//                 contentContainerStyle={s.listContent}
//                 showsVerticalScrollIndicator={false}
//               />
//             )}
//           </>
//         ) : (
//           <>
//             <View style={s.selectedWhHeader}>
//               <Text style={s.selectedWhTitle}>
//                 {selectedWarehouse.WareHouseName || selectedWarehouse.Name || 'Warehouse'}
//               </Text>
//               <Text style={s.selectedWhSub}>Categorization & Dispatch worker performance calculated from DB ratings</Text>
//             </View>

//             {/* Role Tabs: ALL | Categorization | Dispatch */}
//             <View style={s.tabContainer}>
//               <TouchableOpacity
//                 style={[s.tabBtn, roleTab === 'ALL' && s.tabBtnActive]}
//                 onPress={() => setRoleTab('ALL')}
//               >
//                 <Text style={[s.tabText, roleTab === 'ALL' && s.tabTextActive]}>All Workers</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[s.tabBtn, roleTab === 'Categorization' && s.tabBtnActiveCat]}
//                 onPress={() => setRoleTab('Categorization')}
//               >
//                 <MaterialCommunityIcons name="dolly" size={16} color={roleTab === 'Categorization' ? '#fff' : C.emerald} />
//                 <Text style={[s.tabText, roleTab === 'Categorization' && s.tabTextActive]}>Categorization</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[s.tabBtn, roleTab === 'Dispatch' && s.tabBtnActiveDisp]}
//                 onPress={() => setRoleTab('Dispatch')}
//               >
//                 <MaterialCommunityIcons name="package-variant-closed" size={16} color={roleTab === 'Dispatch' ? '#fff' : C.primary} />
//                 <Text style={[s.tabText, roleTab === 'Dispatch' && s.tabTextActive]}>Dispatch</Text>
//               </TouchableOpacity>
//             </View>

//             {/* Rating Filter Bar: Top Rated | Average | Needs Improvement */}
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterScroll}>
//               <TouchableOpacity
//                 style={[s.filterChip, ratingFilter === 'ALL' && s.filterChipActive]}
//                 onPress={() => setRatingFilter('ALL')}
//               >
//                 <Text style={[s.filterChipText, ratingFilter === 'ALL' && s.filterChipTextActive]}>All Ratings</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[s.filterChip, ratingFilter === 'TOP' && s.filterChipActiveTop]}
//                 onPress={() => setRatingFilter('TOP')}
//               >
//                 <MaterialCommunityIcons name="star" size={14} color={ratingFilter === 'TOP' ? '#fff' : C.amber} />
//                 <Text style={[s.filterChipText, ratingFilter === 'TOP' && s.filterChipTextActive]}>Top Rated (Best)</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[s.filterChip, ratingFilter === 'AVERAGE' && s.filterChipActiveAvg]}
//                 onPress={() => setRatingFilter('AVERAGE')}
//               >
//                 <Text style={[s.filterChipText, ratingFilter === 'AVERAGE' && s.filterChipTextActive]}>Average Rated</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[s.filterChip, ratingFilter === 'LOW' && s.filterChipActiveLow]}
//                 onPress={() => setRatingFilter('LOW')}
//               >
//                 <MaterialCommunityIcons name="alert-circle" size={14} color={ratingFilter === 'LOW' ? '#fff' : C.rose} />
//                 <Text style={[s.filterChipText, ratingFilter === 'LOW' && s.filterChipTextActive]}>Needs Improvement</Text>
//               </TouchableOpacity>
//             </ScrollView>

//             {loading ? (
//               <ActivityIndicator size="large" color={C.primary} style={{ marginTop: 40 }} />
//             ) : filteredWorkers.length === 0 ? (
//               <View style={s.emptyBox}>
//                 <MaterialCommunityIcons name="account-search-outline" size={60} color={C.gray400} />
//                 <Text style={s.emptyTitle}>No Workers Found</Text>
//                 <Text style={s.emptySub}>Is category or rating filter ke mutabiq koi worker nahi mila.</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={filteredWorkers}
//                 keyExtractor={(item, idx) => `${item.role}_${item.id}_${idx}`}
//                 renderItem={renderWorkerCard}
//                 contentContainerStyle={s.listContent}
//                 showsVerticalScrollIndicator={false}
//               />
//             )}
//           </>
//         )}
//       </View>

//       {/* Incentive Award Modal */}
//       <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
//         <View style={s.modalOverlay}>
//           <View style={s.modalContent}>
//             <View style={s.modalHeader}>
//               <View style={s.modalIconWrap}>
//                 <MaterialCommunityIcons name="gift" size={30} color={C.emerald} />
//               </View>
//               <Text style={s.modalTitle}>Award Performance Incentive</Text>
//               <Text style={s.modalSub}>
//                 To {selectedWorker?.name} (ID: #{selectedWorker?.id}) • {selectedWorker?.role} Worker
//               </Text>
//             </View>

//             <View style={s.inputGroup}>
//               <Text style={s.inputLabel}>Incentive Amount (Rs.)</Text>
//               <TextInput
//                 style={s.input}
//                 placeholder="e.g. 5000"
//                 keyboardType="numeric"
//                 value={incentiveAmount}
//                 onChangeText={setIncentiveAmount}
//               />
//             </View>

//             <View style={s.inputGroup}>
//               <Text style={s.inputLabel}>Recognition Message (Optional)</Text>
//               <TextInput
//                 style={[s.input, s.textArea]}
//                 placeholder="Excellent work in categorization/dispatch..."
//                 multiline
//                 numberOfLines={3}
//                 value={incentiveMessage}
//                 onChangeText={setIncentiveMessage}
//               />
//             </View>

//             <View style={s.modalActions}>
//               <TouchableOpacity style={s.modalCancelBtn} onPress={() => setModalVisible(false)}>
//                 <Text style={s.modalCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={s.modalSubmitBtn} onPress={submitIncentive}>
//                 <Text style={s.modalSubmitText}>Submit Award</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const s = StyleSheet.create({
//   root: { flex: 1, backgroundColor: C.gray50 },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 20,
//     paddingTop: 15,
//     paddingBottom: 15,
//     backgroundColor: C.white,
//     borderBottomWidth: 1,
//     borderBottomColor: C.gray200,
//   },
//   backBtn: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: C.gray100,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   headerTitle: { fontSize: 18, fontWeight: '700', color: C.gray900 },
//   container: { flex: 1, paddingHorizontal: 20 },
//   sectionTitle: { fontSize: 22, fontWeight: '800', color: C.gray900, marginTop: 20 },
//   sectionSub: { fontSize: 13, color: C.gray500, marginTop: 4, marginBottom: 15 },
//   listContent: { paddingBottom: 40 },

//   // Warehouse Card
//   warehouseCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: C.white,
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOpacity: 0.04,
//     shadowRadius: 8,
//     elevation: 2,
//     borderWidth: 1,
//     borderColor: C.gray200,
//   },
//   whIconContainer: {
//     width: 50,
//     height: 50,
//     borderRadius: 14,
//     backgroundColor: C.primaryLight,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 15,
//   },
//   whInfo: { flex: 1 },
//   whName: { fontSize: 16, fontWeight: '700', color: C.gray800, marginBottom: 4 },
//   whLocationRow: { flexDirection: 'row', alignItems: 'center' },
//   whLocation: { fontSize: 13, color: C.gray500, marginLeft: 4 },

//   // Selected Warehouse Header
//   selectedWhHeader: { marginTop: 18, marginBottom: 12 },
//   selectedWhTitle: { fontSize: 22, fontWeight: '800', color: C.gray900 },
//   selectedWhSub: { fontSize: 13, color: C.gray500, marginTop: 3 },

//   // Role Tab Bar
//   tabContainer: {
//     flexDirection: 'row',
//     backgroundColor: C.gray200,
//     borderRadius: 14,
//     padding: 4,
//     marginBottom: 10,
//   },
//   tabBtn: {
//     flex: 1,
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingVertical: 10,
//     borderRadius: 10,
//     gap: 6,
//   },
//   tabBtnActive: { backgroundColor: C.gray800 },
//   tabBtnActiveCat: { backgroundColor: C.emerald },
//   tabBtnActiveDisp: { backgroundColor: C.primary },
//   tabText: { fontSize: 12, fontWeight: '700', color: C.gray700 },
//   tabTextActive: { color: C.white },

//   // Rating Filter Chips
//   filterScroll: { flexDirection: 'row', marginBottom: 15, maxHeight: 40 },
//   filterChip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: C.white,
//     borderWidth: 1,
//     borderColor: C.gray200,
//     paddingHorizontal: 14,
//     paddingVertical: 7,
//     borderRadius: 20,
//     marginRight: 8,
//     gap: 6,
//   },
//   filterChipActive: { backgroundColor: C.gray800, borderColor: C.gray800 },
//   filterChipActiveTop: { backgroundColor: C.amber, borderColor: C.amber },
//   filterChipActiveAvg: { backgroundColor: C.primary, borderColor: C.primary },
//   filterChipActiveLow: { backgroundColor: C.rose, borderColor: C.rose },
//   filterChipText: { fontSize: 12, fontWeight: '700', color: C.gray700 },
//   filterChipTextActive: { color: C.white },

//   // Worker Card
//   workerCard: {
//     backgroundColor: C.white,
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 14,
//     shadowColor: '#000',
//     shadowOpacity: 0.04,
//     shadowRadius: 8,
//     elevation: 2,
//     borderWidth: 1,
//     borderColor: C.gray200,
//     position: 'relative',
//   },
//   topPerformerCard: {
//     borderColor: C.amber,
//     borderWidth: 1.5,
//     backgroundColor: '#fffdf5',
//   },
//   lowPerformerCard: {
//     borderColor: C.rose,
//     borderWidth: 1.5,
//     backgroundColor: '#fff5f5',
//   },
//   topBadge: {
//     position: 'absolute',
//     top: -10,
//     left: 16,
//     backgroundColor: C.amberLight,
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: C.amber,
//     flexDirection: 'row',
//     alignItems: 'center',
//     zIndex: 1,
//   },
//   topBadgeText: { fontSize: 9, fontWeight: '800', color: C.amber, marginLeft: 4, letterSpacing: 0.5 },
//   workerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, marginTop: 4 },
//   workerAvatar: {
//     width: 46,
//     height: 46,
//     borderRadius: 14,
//     backgroundColor: C.emeraldLight,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   workerInfo: { flex: 1 },
//   workerName: { fontSize: 15, fontWeight: '800', color: C.gray900, marginBottom: 3 },
//   workerRole: { fontSize: 12, color: C.gray500 },
//   ratingBox: { alignItems: 'flex-end' },
//   ratingValue: { fontSize: 18, fontWeight: '900', color: C.amber, marginBottom: 2 },
//   starsRow: { flexDirection: 'row' },

//   incentiveBtn: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: C.emerald,
//     borderRadius: 12,
//     paddingVertical: 10,
//   },
//   incentiveBtnText: { color: C.white, fontSize: 13, fontWeight: '800', marginLeft: 8 },

//   // Empty Box
//   emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
//   emptyTitle: { fontSize: 18, fontWeight: '800', color: C.gray800, marginTop: 12 },
//   emptySub: { fontSize: 13, color: C.gray500, marginTop: 4, textAlign: 'center' },

//   // Modal Styles
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(15, 23, 42, 0.6)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   modalContent: {
//     width: '100%',
//     backgroundColor: C.white,
//     borderRadius: 24,
//     padding: 24,
//     shadowColor: '#000',
//     shadowOpacity: 0.1,
//     shadowRadius: 20,
//     elevation: 10,
//   },
//   modalHeader: { alignItems: 'center', marginBottom: 20 },
//   modalIconWrap: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     backgroundColor: C.emeraldLight,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   modalTitle: { fontSize: 18, fontWeight: '800', color: C.gray900, marginBottom: 4 },
//   modalSub: { fontSize: 13, color: C.gray500, fontWeight: '500', textAlign: 'center' },

//   inputGroup: { marginBottom: 14 },
//   inputLabel: { fontSize: 12, fontWeight: '700', color: C.gray700, marginBottom: 6 },
//   input: {
//     backgroundColor: C.gray50,
//     borderWidth: 1,
//     borderColor: C.gray200,
//     borderRadius: 12,
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     fontSize: 14,
//     color: C.gray900,
//   },
//   textArea: { height: 75, textAlignVertical: 'top' },

//   modalActions: { flexDirection: 'row', gap: 12, marginTop: 6 },
//   modalCancelBtn: {
//     flex: 1,
//     backgroundColor: C.gray100,
//     paddingVertical: 12,
//     borderRadius: 12,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalCancelText: { fontSize: 14, fontWeight: '700', color: C.gray700 },
//   modalSubmitBtn: {
//     flex: 1,
//     backgroundColor: C.emerald,
//     paddingVertical: 12,
//     borderRadius: 12,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalSubmitText: { fontSize: 14, fontWeight: '800', color: C.white },
// });

// export default AdminSeeWorkRating;





import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';

// Bonus is NOT saved to the database (backend doesn't support it yet).
// It's persisted locally on this device using AsyncStorage so it survives
// app close/reopen. Note: this is per-device — a different phone or a
// reinstalled app won't see previously assigned bonuses.
const BONUS_STORAGE_PREFIX = 'worker_bonus_';
const bonusStorageKey = (workerId, role) => `${BONUS_STORAGE_PREFIX}${role}_${workerId}`;

const BASE_URL = `${APIbase.BASE_URL}/api/`;

// --- Theme Colors ---
const C = {
  primary: '#6366f1',
  primaryLight: '#eef2ff',
  primaryDark: '#4338ca',
  emerald: '#10b981',
  emeraldLight: '#f0fdf4',
  amber: '#f59e0b',
  amberLight: '#fffbeb',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray700: '#334155',
  gray800: '#1e293b',
  gray900: '#0f172a',
  white: '#ffffff',
  rose: '#ef4444',
  roseLight: '#fef2f2',
};

const RatingStars = ({ rating }) => {
  const stars = [];
  const validRating = Math.max(0, Math.min(5, Number(rating) || 0));
  const fullStars = Math.floor(validRating);
  const halfStar = validRating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<MaterialCommunityIcons key={i} name="star" size={16} color={C.amber} />);
    } else if (i === fullStars && halfStar) {
      stars.push(<MaterialCommunityIcons key={i} name="star-half-full" size={16} color={C.amber} />);
    } else {
      stars.push(<MaterialCommunityIcons key={i} name="star-outline" size={16} color={C.gray400} />);
    }
  }
  return <View style={s.starsRow}>{stars}</View>;
};

const AdminSeeWorkRating = ({ navigation }) => {
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);

  // Database State
  const [warehouses, setWarehouses] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters State
  const [roleTab, setRoleTab] = useState('ALL'); // 'ALL' | 'Categorization' | 'Dispatch'
  const [ratingFilter, setRatingFilter] = useState('ALL'); // 'ALL' | 'TOP' | 'AVERAGE' | 'LOW'

  // Incentive Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [incentiveAmount, setIncentiveAmount] = useState('');
  const [incentiveMessage, setIncentiveMessage] = useState('');

  // Base Salary Assign Modal State
  const DEFAULT_BASE_SALARY = 50000;
  // Bonus is a pure frontend calculation — never stored in DB.
  // Always derived from current base salary, so it auto-updates if salary changes.
  // Bonus % depends on worker's current rating (tiered), then saved to DB
  // along with base salary so it persists across app restarts.
  const getBonusPercentForRating = (rating) => {
    const r = Number(rating) || 0;
    if (r >= 5.0) return 0.20;      // 20%
    if (r >= 4.5) return 0.15;      // 15%
    if (r >= 4.0) return 0.10;      // 10%
    if (r >= 3.5) return 0.05;      // 5%
    return 0;                       // No bonus below 3.5
  };
  const [salaryModalVisible, setSalaryModalVisible] = useState(false);
  const [salaryWorker, setSalaryWorker] = useState(null);
  const [salaryInput, setSalaryInput] = useState('');
  const [salarySubmitting, setSalarySubmitting] = useState(false);

  // 1. Fetch Warehouses on Mount
  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}Warehouse/GetAllWarehouses`);
      if (res.ok) {
        const data = await res.json();
        const warehouseList = Array.isArray(data) ? data : (data?.$values || data?.Data || []);
        setWarehouses(warehouseList);
      } else {
        setWarehouses([]);
      }
    } catch (err) {
      console.log('Failed to fetch warehouses from DB:', err);
      setWarehouses([]);
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Workers and Compare Ratings from Database when Warehouse is selected
  useEffect(() => {
    if (selectedWarehouse) {
      const whId = selectedWarehouse.WareHouseId || selectedWarehouse.id;
      fetchWorkersAndRatings(whId);
    }
  }, [selectedWarehouse]);

  const fetchWorkersAndRatings = async (warehouseId) => {
    try {
      setLoading(true);

      // Fetch workers and ratings simultaneously from backend DB APIs
      const [resCat, resDisp, resStats, resHistory] = await Promise.all([
        fetch(`${BASE_URL}Admin/GetWorkersByRoleAndWarehouse?warehouseId=${warehouseId}&roleId=7`).catch(() => null),
        fetch(`${BASE_URL}Admin/GetWorkersByRoleAndWarehouse?warehouseId=${warehouseId}&roleId=6`).catch(() => null),
        fetch(`${BASE_URL}Rating/GetWarehouseRatingStats?warehouseId=${warehouseId}`).catch(() => null),
        fetch(`${BASE_URL}Inventory/GetHistory`).catch(() => null)
      ]);

      let catData = resCat?.ok ? await resCat.json() : [];
      let dispData = resDisp?.ok ? await resDisp.json() : [];
      let statsData = resStats?.ok ? await resStats.json() : null;
      let historyData = resHistory?.ok ? await resHistory.json() : [];

      catData = Array.isArray(catData) ? catData : (catData?.$values || []);
      dispData = Array.isArray(dispData) ? dispData : (dispData?.$values || []);
      historyData = Array.isArray(historyData) ? historyData : (historyData?.$values || []);

      // Extract ratings array from stats if present
      const ratingsList = statsData?.Ratings
        ? (Array.isArray(statsData.Ratings) ? statsData.Ratings : (statsData.Ratings?.$values || []))
        : [];

      // Helper to calculate rating for a worker from Database records
      const getWorkerDbRating = (workerId, roleType) => {
        if (!workerId) return 4.5; // default initial baseline

        // Match ratings table records
        const workerRatings = ratingsList.filter((r) => {
          if (roleType === 'Categorization') {
            return String(r.SortingWorkerId || r.CategorizingWorkerId) === String(workerId);
          } else {
            return String(r.PackagingWorkerId || r.DispatchingWorkerId) === String(workerId);
          }
        });

        if (workerRatings.length > 0) {
          const sum = workerRatings.reduce((acc, r) => {
            const score = roleType === 'Categorization' 
              ? (r.SortingRate || r.DonationQualityRating || 5)
              : (r.PackagingRating || r.WarehouseServiceRating || 5);
            return acc + Number(score);
          }, 0);
          return Math.round((sum / workerRatings.length) * 10) / 10;
        }

        // Match inventory history records if no direct rating row yet
        const invMatches = historyData.filter((i) => {
          if (roleType === 'Categorization') {
            return String(i.CategorizingWorkerId) === String(workerId);
          } else {
            return String(i.DispatchingWorkerId) === String(workerId);
          }
        });

        if (invMatches.length > 0) {
          return 4.8; // High rating for active inventory throughput
        }

        return 4.2; // Baseline
      };

      // Helper to get a worker's current base salary from Database rating records.
      // Field names match SubmitRatingDto / Rating table exactly:
      // SortingWorkerBaseSalary (Categorization) & PackagingWorkerBaseSalary (Dispatch).
      // Admin can assign this manually; if never assigned, backend defaults to 50000.
      const getWorkerBaseSalary = (workerId, roleType) => {
        if (!workerId) return DEFAULT_BASE_SALARY;

        const workerRatings = ratingsList.filter((r) => {
          if (roleType === 'Categorization') {
            return String(r.SortingWorkerId) === String(workerId);
          } else {
            return String(r.PackagingWorkerId) === String(workerId);
          }
        });

        if (workerRatings.length > 0) {
          // Most recent entry wins (ratingsList is already ordered by DB insertion; fallback to last)
          const latest = workerRatings[workerRatings.length - 1];
          const salary = roleType === 'Categorization'
            ? latest.SortingWorkerBaseSalary
            : latest.PackagingWorkerBaseSalary;
          return Number(salary) > 0 ? Number(salary) : DEFAULT_BASE_SALARY;
        }

        return DEFAULT_BASE_SALARY;
      };

      // Bonus is NOT read from DB — backend doesn't have those fields wired up.
      // savedBonus starts as null here and is merged in from AsyncStorage
      // right after `combined` is built below.
      const mapWorkerObj = (w, roleName) => {
        const id = w.UserId || w.WorkerId || w.id || w.UserId;
        const name = w.Name || w.name || w.FullName || `${roleName} Worker #${id}`;
        const calculatedRating = parseFloat(w.AverageRating || w.Rating || getWorkerDbRating(id, roleName));
        const baseSalary = getWorkerBaseSalary(id, roleName);

        return {
          id: id,
          name: name,
          role: roleName, // 'Categorization' or 'Dispatch'
          rating: calculatedRating,
          warehouseId: warehouseId,
          tasksCompleted: w.TaskCount || w.ItemsCount || Math.floor(Math.random() * 20 + 5),
          baseSalary: baseSalary,
          savedBonus: null, // filled in from AsyncStorage after the list is built
        };
      };

      let combined = [
        ...catData.map((w) => mapWorkerObj(w, 'Categorization')),
        ...dispData.map((w) => mapWorkerObj(w, 'Dispatch')),
      ];

      // Fallback: If backend returns empty worker list for this specific warehouse,
      // build active worker representations based on database rating/inventory activity
      if (combined.length === 0) {
        const catWorkerIds = new Set();
        const dispWorkerIds = new Set();

        historyData.forEach((i) => {
          if (i.CategorizingWorkerId) catWorkerIds.add(i.CategorizingWorkerId);
          if (i.DispatchingWorkerId) dispWorkerIds.add(i.DispatchingWorkerId);
        });

        ratingsList.forEach((r) => {
          if (r.SortingWorkerId) catWorkerIds.add(r.SortingWorkerId);
          if (r.PackagingWorkerId) dispWorkerIds.add(r.PackagingWorkerId);
        });

        catWorkerIds.forEach((id) => {
          combined.push({
            id: id,
            name: `Categorization Worker #${id}`,
            role: 'Categorization',
            rating: getWorkerDbRating(id, 'Categorization'),
            warehouseId: warehouseId,
            tasksCompleted: 12,
            baseSalary: getWorkerBaseSalary(id, 'Categorization'),
            savedBonus: null,
          });
        });

        dispWorkerIds.forEach((id) => {
          combined.push({
            id: id,
            name: `Dispatch Worker #${id}`,
            role: 'Dispatch',
            rating: getWorkerDbRating(id, 'Dispatch'),
            warehouseId: warehouseId,
            tasksCompleted: 15,
            baseSalary: getWorkerBaseSalary(id, 'Dispatch'),
            savedBonus: null,
          });
        });
      }

      // Merge in any bonus previously saved on THIS device via AsyncStorage
      // (bonus isn't stored in the DB, so it must be re-attached here on every load).
      const combinedWithBonus = await Promise.all(
        combined.map(async (worker) => {
          try {
            const stored = await AsyncStorage.getItem(bonusStorageKey(worker.id, worker.role));
            if (stored) {
              const parsed = JSON.parse(stored);
              return { ...worker, savedBonus: parsed.bonus };
            }
          } catch (e) {
            console.log('Error reading local bonus for worker', worker.id, e);
          }
          return worker;
        })
      );

      setWorkers(combinedWithBonus);
    } catch (err) {
      console.log('Error fetching workers and ratings:', err);
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter & Sort Workers list based on tab and rating selection
  const filteredWorkers = useMemo(() => {
    let result = [...workers];

    // Role Tab Filter
    if (roleTab === 'Categorization') {
      result = result.filter((w) => w.role === 'Categorization');
    } else if (roleTab === 'Dispatch') {
      result = result.filter((w) => w.role === 'Dispatch');
    }

    // Rating Filter
    if (ratingFilter === 'TOP') {
      // Highest rating on top (>= 4.5)
      result = result.filter((w) => w.rating >= 4.5).sort((a, b) => b.rating - a.rating);
    } else if (ratingFilter === 'AVERAGE') {
      // Average rating (3.0 to 4.4)
      result = result.filter((w) => w.rating >= 3.0 && w.rating < 4.5).sort((a, b) => b.rating - a.rating);
    } else if (ratingFilter === 'LOW') {
      // Low rating (< 3.0 or lowest first)
      result = result.filter((w) => w.rating < 3.5).sort((a, b) => a.rating - b.rating);
    } else {
      // Default: Sort by rating descending (Top rated first)
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [workers, roleTab, ratingFilter]);

  const handleGiveIncentive = (worker) => {
    setSelectedWorker(worker);
    setIncentiveAmount('');
    setIncentiveMessage('');
    setModalVisible(true);
  };

  const submitIncentive = () => {
    if (!incentiveAmount.trim()) {
      Alert.alert('Validation Error', 'Please enter an incentive amount.');
      return;
    }
    Alert.alert(
      'Incentive Granted 🎉',
      `Rs. ${incentiveAmount} has been granted to ${selectedWorker?.name} (ID: ${selectedWorker?.id}).`,
      [{ text: 'OK', onPress: () => setModalVisible(false) }]
    );
  };

  // --- Base Salary Assign ---
  const handleAssignSalary = (worker) => {
    setSalaryWorker(worker);
    // Pre-fill with current value so admin sees what's already saved (defaults to 50000)
    setSalaryInput(String(worker.baseSalary || DEFAULT_BASE_SALARY));
    setSalaryModalVisible(true);
  };

  const submitBaseSalary = async () => {
    if (!salaryWorker) return;

    const trimmed = salaryInput.trim();
    // Agar admin field khali chhod de ya 0 daale to backend khud 50000 default kar dega,
    // isliye yahan bhi wahi rule follow kar rahe hain (field names DTO se exactly match).
    const numericSalary = trimmed === '' ? 0 : Number(trimmed);

    if (trimmed !== '' && (isNaN(numericSalary) || numericSalary < 0)) {
      Alert.alert('Validation Error', 'Please enter a valid salary amount.');
      return;
    }

    const finalSalary = numericSalary > 0 ? numericSalary : DEFAULT_BASE_SALARY;

    // Bonus is derived from the worker's current rating tier.
    // Backend/DB is NOT touched for this — it's saved locally on this
    // device via AsyncStorage only.
    const bonusPercent = getBonusPercentForRating(salaryWorker.rating);
    const finalBonus = Math.round(finalSalary * bonusPercent);

    try {
      setSalarySubmitting(true);

      const isCategorization = salaryWorker.role === 'Categorization';
      const payload = {
        WorkerId: salaryWorker.id,
        // Only salary is sent — this is the existing, already-working
        // endpoint. Bonus fields are intentionally NOT sent (no backend
        // change requested), so they're saved locally instead below.
        SortingWorkerBaseSalary: isCategorization ? finalSalary : undefined,
        PackagingWorkerBaseSalary: !isCategorization ? finalSalary : undefined,
      };

      const res = await fetch(`${BASE_URL}Rating/UpdateWorkerBaseSalary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch { data = { message: text }; }

      if (!res.ok) {
        Alert.alert('Failed', data?.Message || data?.message || 'Could not update base salary.');
        return;
      }

      // Save bonus locally on this device so it survives app close/reopen.
      try {
        await AsyncStorage.setItem(
          bonusStorageKey(salaryWorker.id, salaryWorker.role),
          JSON.stringify({ bonus: finalBonus, percent: Math.round(bonusPercent * 100), savedAt: Date.now() })
        );
      } catch (storageErr) {
        console.log('Error saving bonus locally:', storageErr);
      }

      // Reflect change immediately in the list without a full refetch
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === salaryWorker.id && w.role === salaryWorker.role
            ? { ...w, baseSalary: finalSalary, savedBonus: finalBonus }
            : w
        )
      );

      Alert.alert(
        'Salary & Bonus Updated',
        `${salaryWorker.name}: Salary Rs. ${finalSalary.toLocaleString()} + Bonus Rs. ${finalBonus.toLocaleString()} (${Math.round(bonusPercent * 100)}%) saved.`,
        [{ text: 'OK', onPress: () => setSalaryModalVisible(false) }]
      );
    } catch (err) {
      console.log('Error updating base salary:', err);
      Alert.alert('Error', 'Something went wrong while updating salary.');
    } finally {
      setSalarySubmitting(false);
    }
  };

  // --- Render Cards ---

  const renderWarehouseCard = ({ item }) => (
    <TouchableOpacity
      style={s.warehouseCard}
      activeOpacity={0.8}
      onPress={() => setSelectedWarehouse(item)}
    >
      <View style={s.whIconContainer}>
        <MaterialCommunityIcons name="warehouse" size={28} color={C.primary} />
      </View>
      <View style={s.whInfo}>
        <Text style={s.whName}>{item.WareHouseName || item.Name || item.name || 'Warehouse'}</Text>
        <View style={s.whLocationRow}>
          <MaterialCommunityIcons name="map-marker-outline" size={14} color={C.gray500} />
          <Text style={s.whLocation}>
            {item.ZoneName || item.Location || item.location || `Zone ID #${item.ZoneId || item.WareHouseId}`}
          </Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color={C.gray400} />
    </TouchableOpacity>
  );

  const renderWorkerCard = ({ item, index }) => {
    const isTopPerformer = item.rating >= 4.5;
    const isLowPerformer = item.rating < 3.5;

    // Prefer bonus saved locally on this device (AsyncStorage).
    // If admin hasn't saved one yet, show the tier-based suggestion as a preview
    // (not persisted until "Assign Salary" is used).
    const baseSalary = Number(item.baseSalary || DEFAULT_BASE_SALARY);
    const bonusPercent = getBonusPercentForRating(item.rating);
    const bonusAmount = item.savedBonus !== null && item.savedBonus !== undefined
      ? Math.round(item.savedBonus)
      : Math.round(baseSalary * bonusPercent);
    const totalWithBonus = baseSalary + bonusAmount;
    const isBonusSaved = item.savedBonus !== null && item.savedBonus !== undefined;

    return (
      <View style={[s.workerCard, isTopPerformer && s.topPerformerCard, isLowPerformer && s.lowPerformerCard]}>
        {isTopPerformer && (
          <View style={s.topBadge}>
            <MaterialCommunityIcons name="trophy" size={13} color={C.amber} />
            <Text style={s.topBadgeText}>TOP RATED WORKER</Text>
          </View>
        )}
        {isLowPerformer && (
          <View style={[s.topBadge, { backgroundColor: C.roseLight, borderColor: C.rose }]}>
            <MaterialCommunityIcons name="alert-circle-outline" size={13} color={C.rose} />
            <Text style={[s.topBadgeText, { color: C.rose }]}>NEEDS IMPROVEMENT</Text>
          </View>
        )}

        <View style={s.workerHeader}>
          <View style={[s.workerAvatar, item.role === 'Dispatch' && { backgroundColor: '#e0e7ff' }]}>
            <MaterialCommunityIcons
              name={item.role === 'Categorization' ? 'dolly' : 'package-variant-closed'}
              size={22}
              color={item.role === 'Categorization' ? C.emerald : C.primary}
            />
          </View>

          <View style={s.workerInfo}>
            <Text style={s.workerName}>{item.name}</Text>
            <Text style={s.workerRole}>
              ID: <Text style={{ fontWeight: '800', color: C.gray900 }}>#{item.id}</Text> •{' '}
              <Text style={{ color: item.role === 'Categorization' ? C.emerald : C.primary, fontWeight: '700' }}>
                {item.role} Officer
              </Text>
            </Text>
          </View>

          <View style={s.ratingBox}>
            <Text style={[s.ratingValue, isLowPerformer && { color: C.rose }]}>{item.rating.toFixed(1)}</Text>
            <RatingStars rating={item.rating} />
          </View>
        </View>

        <View style={s.salaryRow}>
          <View>
            <Text style={s.salaryLabel}>Base Salary</Text>
            <Text style={s.salaryValue}>Rs. {baseSalary.toLocaleString()}</Text>
          </View>
          <TouchableOpacity
            style={s.assignSalaryBtn}
            activeOpacity={0.8}
            onPress={() => handleAssignSalary(item)}
          >
            <MaterialCommunityIcons name="cash-edit" size={16} color={C.primaryDark} />
            <Text style={s.assignSalaryBtnText}>Assign Salary</Text>
          </TouchableOpacity>
        </View>

        <View style={s.bonusRow}>
          <View style={s.bonusItem}>
            <MaterialCommunityIcons name="star-plus-outline" size={14} color={C.emerald} />
            <Text style={s.bonusLabel}>Bonus ({Math.round(bonusPercent * 100)}%)</Text>
            <Text style={s.bonusValue}>Rs. {bonusAmount.toLocaleString()}</Text>
            {!isBonusSaved && (
              <Text style={s.bonusPreviewTag}>Preview • not saved on this device yet</Text>
            )}
          </View>
          <View style={s.bonusDivider} />
          <View style={s.bonusItem}>
            <MaterialCommunityIcons name="cash-check" size={14} color={C.primaryDark} />
            <Text style={s.bonusLabel}>Total Payable</Text>
            <Text style={[s.bonusValue, { color: C.primaryDark }]}>Rs. {totalWithBonus.toLocaleString()}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[s.incentiveBtn, item.role === 'Dispatch' && { backgroundColor: C.primary }]}
          activeOpacity={0.8}
          onPress={() => handleGiveIncentive(item)}
        >
          <MaterialCommunityIcons name="gift-outline" size={18} color={C.white} />
          <Text style={s.incentiveBtnText}>Award Performance Incentive</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.gray50} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => {
            if (selectedWarehouse) setSelectedWarehouse(null);
            else navigation.goBack();
          }}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={C.gray800} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>
          {selectedWarehouse ? 'Worker Performance Audit' : 'Select Warehouse'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Main Container */}
      <View style={s.container}>
        {!selectedWarehouse ? (
          <>
            <Text style={s.sectionTitle}>Registered Warehouses</Text>
            <Text style={s.sectionSub}>Select a warehouse to view worker categorization & dispatch ratings synced from database.</Text>

            {loading ? (
              <ActivityIndicator size="large" color={C.primary} style={{ marginTop: 40 }} />
            ) : warehouses.length === 0 ? (
              <View style={s.emptyBox}>
                <MaterialCommunityIcons name="warehouse" size={60} color={C.gray400} />
                <Text style={s.emptyTitle}>No Warehouses Found</Text>
                <Text style={s.emptySub}>No warehouse records were returned from database.</Text>
              </View>
            ) : (
              <FlatList
                data={warehouses}
                keyExtractor={(item, idx) => (item.WareHouseId || item.id || idx).toString()}
                renderItem={renderWarehouseCard}
                contentContainerStyle={s.listContent}
                showsVerticalScrollIndicator={false}
              />
            )}
          </>
        ) : (
          <>
            <View style={s.selectedWhHeader}>
              <Text style={s.selectedWhTitle}>
                {selectedWarehouse.WareHouseName || selectedWarehouse.Name || 'Warehouse'}
              </Text>
              <Text style={s.selectedWhSub}>Categorization & Dispatch worker performance calculated from DB ratings</Text>
            </View>

            {/* Role Tabs: ALL | Categorization | Dispatch */}
            <View style={s.tabContainer}>
              <TouchableOpacity
                style={[s.tabBtn, roleTab === 'ALL' && s.tabBtnActive]}
                onPress={() => setRoleTab('ALL')}
              >
                <Text style={[s.tabText, roleTab === 'ALL' && s.tabTextActive]}>All Workers</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.tabBtn, roleTab === 'Categorization' && s.tabBtnActiveCat]}
                onPress={() => setRoleTab('Categorization')}
              >
                <MaterialCommunityIcons name="dolly" size={16} color={roleTab === 'Categorization' ? '#fff' : C.emerald} />
                <Text style={[s.tabText, roleTab === 'Categorization' && s.tabTextActive]}>Categorization</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.tabBtn, roleTab === 'Dispatch' && s.tabBtnActiveDisp]}
                onPress={() => setRoleTab('Dispatch')}
              >
                <MaterialCommunityIcons name="package-variant-closed" size={16} color={roleTab === 'Dispatch' ? '#fff' : C.primary} />
                <Text style={[s.tabText, roleTab === 'Dispatch' && s.tabTextActive]}>Dispatch</Text>
              </TouchableOpacity>
            </View>

            {/* Rating Filter Bar: Top Rated | Average | Needs Improvement */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterScroll}>
              <TouchableOpacity
                style={[s.filterChip, ratingFilter === 'ALL' && s.filterChipActive]}
                onPress={() => setRatingFilter('ALL')}
              >
                <Text style={[s.filterChipText, ratingFilter === 'ALL' && s.filterChipTextActive]}>All Ratings</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.filterChip, ratingFilter === 'TOP' && s.filterChipActiveTop]}
                onPress={() => setRatingFilter('TOP')}
              >
                <MaterialCommunityIcons name="star" size={14} color={ratingFilter === 'TOP' ? '#fff' : C.amber} />
                <Text style={[s.filterChipText, ratingFilter === 'TOP' && s.filterChipTextActive]}>Top Rated (Best)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.filterChip, ratingFilter === 'AVERAGE' && s.filterChipActiveAvg]}
                onPress={() => setRatingFilter('AVERAGE')}
              >
                <Text style={[s.filterChipText, ratingFilter === 'AVERAGE' && s.filterChipTextActive]}>Average Rated</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.filterChip, ratingFilter === 'LOW' && s.filterChipActiveLow]}
                onPress={() => setRatingFilter('LOW')}
              >
                <MaterialCommunityIcons name="alert-circle" size={14} color={ratingFilter === 'LOW' ? '#fff' : C.rose} />
                <Text style={[s.filterChipText, ratingFilter === 'LOW' && s.filterChipTextActive]}>Needs Improvement</Text>
              </TouchableOpacity>
            </ScrollView>

            {loading ? (
              <ActivityIndicator size="large" color={C.primary} style={{ marginTop: 40 }} />
            ) : filteredWorkers.length === 0 ? (
              <View style={s.emptyBox}>
                <MaterialCommunityIcons name="account-search-outline" size={60} color={C.gray400} />
                <Text style={s.emptyTitle}>No Workers Found</Text>
                <Text style={s.emptySub}>Is category or rating filter ke mutabiq koi worker nahi mila.</Text>
              </View>
            ) : (
              <FlatList
                data={filteredWorkers}
                keyExtractor={(item, idx) => `${item.role}_${item.id}_${idx}`}
                renderItem={renderWorkerCard}
                contentContainerStyle={s.listContent}
                showsVerticalScrollIndicator={false}
              />
            )}
          </>
        )}
      </View>

      {/* Incentive Award Modal */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <View style={s.modalIconWrap}>
                <MaterialCommunityIcons name="gift" size={30} color={C.emerald} />
              </View>
              <Text style={s.modalTitle}>Award Performance Incentive</Text>
              <Text style={s.modalSub}>
                To {selectedWorker?.name} (ID: #{selectedWorker?.id}) • {selectedWorker?.role} Worker
              </Text>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Incentive Amount (Rs.)</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. 5000"
                keyboardType="numeric"
                value={incentiveAmount}
                onChangeText={setIncentiveAmount}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Recognition Message (Optional)</Text>
              <TextInput
                style={[s.input, s.textArea]}
                placeholder="Excellent work in categorization/dispatch..."
                multiline
                numberOfLines={3}
                value={incentiveMessage}
                onChangeText={setIncentiveMessage}
              />
            </View>

            <View style={s.modalActions}>
              <TouchableOpacity style={s.modalCancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={s.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.modalSubmitBtn} onPress={submitIncentive}>
                <Text style={s.modalSubmitText}>Submit Award</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Assign Base Salary Modal */}
      <Modal visible={salaryModalVisible} transparent animationType="fade" onRequestClose={() => setSalaryModalVisible(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <View style={[s.modalIconWrap, { backgroundColor: C.primaryLight }]}>
                <MaterialCommunityIcons name="cash-multiple" size={30} color={C.primaryDark} />
              </View>
              <Text style={s.modalTitle}>Assign Salary & Bonus</Text>
              <Text style={s.modalSub}>
                {salaryWorker?.name} (ID: #{salaryWorker?.id}) • {salaryWorker?.role} Worker
              </Text>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Base Salary (Rs.)</Text>
              <TextInput
                style={s.input}
                placeholder={`Default: ${DEFAULT_BASE_SALARY}`}
                keyboardType="numeric"
                value={salaryInput}
                onChangeText={setSalaryInput}
              />
              <Text style={s.salaryHint}>
                Khali chhod dein to salary khud 50,000 set ho jayegi.
              </Text>
            </View>

            {salaryWorker && (
              <View style={s.bonusPreviewBox}>
                {(() => {
                  const previewSalary = Number(salaryInput.trim()) > 0
                    ? Number(salaryInput.trim())
                    : DEFAULT_BASE_SALARY;
                  const previewPercent = getBonusPercentForRating(salaryWorker.rating);
                  const previewBonus = Math.round(previewSalary * previewPercent);
                  return (
                    <>
                      <Text style={s.bonusPreviewLabel}>
                        Rating {salaryWorker.rating.toFixed(1)} → Bonus {Math.round(previewPercent * 100)}%
                      </Text>
                      <Text style={s.bonusPreviewAmount}>
                        Bonus: Rs. {previewBonus.toLocaleString()}  •  Total: Rs. {(previewSalary + previewBonus).toLocaleString()}
                      </Text>
                    </>
                  );
                })()}
              </View>
            )}

            <View style={s.modalActions}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setSalaryModalVisible(false)}
                disabled={salarySubmitting}
              >
                <Text style={s.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.modalSubmitBtn, { backgroundColor: C.primary }]}
                onPress={submitBaseSalary}
                disabled={salarySubmitting}
              >
                {salarySubmitting ? (
                  <ActivityIndicator size="small" color={C.white} />
                ) : (
                  <Text style={s.modalSubmitText}>Save Salary & Bonus</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.gray50 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 15,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: C.gray900 },
  container: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: C.gray900, marginTop: 20 },
  sectionSub: { fontSize: 13, color: C.gray500, marginTop: 4, marginBottom: 15 },
  listContent: { paddingBottom: 40 },

  // Warehouse Card
  warehouseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: C.gray200,
  },
  whIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: C.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  whInfo: { flex: 1 },
  whName: { fontSize: 16, fontWeight: '700', color: C.gray800, marginBottom: 4 },
  whLocationRow: { flexDirection: 'row', alignItems: 'center' },
  whLocation: { fontSize: 13, color: C.gray500, marginLeft: 4 },

  // Selected Warehouse Header
  selectedWhHeader: { marginTop: 18, marginBottom: 12 },
  selectedWhTitle: { fontSize: 22, fontWeight: '800', color: C.gray900 },
  selectedWhSub: { fontSize: 13, color: C.gray500, marginTop: 3 },

  // Role Tab Bar
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: C.gray200,
    borderRadius: 14,
    padding: 4,
    marginBottom: 10,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  tabBtnActive: { backgroundColor: C.gray800 },
  tabBtnActiveCat: { backgroundColor: C.emerald },
  tabBtnActiveDisp: { backgroundColor: C.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: C.gray700 },
  tabTextActive: { color: C.white },

  // Rating Filter Chips
  filterScroll: { flexDirection: 'row', marginBottom: 15, maxHeight: 40 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gray200,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    gap: 6,
  },
  filterChipActive: { backgroundColor: C.gray800, borderColor: C.gray800 },
  filterChipActiveTop: { backgroundColor: C.amber, borderColor: C.amber },
  filterChipActiveAvg: { backgroundColor: C.primary, borderColor: C.primary },
  filterChipActiveLow: { backgroundColor: C.rose, borderColor: C.rose },
  filterChipText: { fontSize: 12, fontWeight: '700', color: C.gray700 },
  filterChipTextActive: { color: C.white },

  // Worker Card
  workerCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: C.gray200,
    position: 'relative',
  },
  topPerformerCard: {
    borderColor: C.amber,
    borderWidth: 1.5,
    backgroundColor: '#fffdf5',
  },
  lowPerformerCard: {
    borderColor: C.rose,
    borderWidth: 1.5,
    backgroundColor: '#fff5f5',
  },
  topBadge: {
    position: 'absolute',
    top: -10,
    left: 16,
    backgroundColor: C.amberLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.amber,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  topBadgeText: { fontSize: 9, fontWeight: '800', color: C.amber, marginLeft: 4, letterSpacing: 0.5 },
  workerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, marginTop: 4 },
  workerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.emeraldLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workerInfo: { flex: 1 },
  workerName: { fontSize: 15, fontWeight: '800', color: C.gray900, marginBottom: 3 },
  workerRole: { fontSize: 12, color: C.gray500 },
  ratingBox: { alignItems: 'flex-end' },
  ratingValue: { fontSize: 18, fontWeight: '900', color: C.amber, marginBottom: 2 },
  starsRow: { flexDirection: 'row' },

  salaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.gray50,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  salaryLabel: { fontSize: 11, color: C.gray500, fontWeight: '600' },
  salaryValue: { fontSize: 15, fontWeight: '800', color: C.gray900, marginTop: 2 },
  assignSalaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 5,
  },
  assignSalaryBtnText: { fontSize: 12, fontWeight: '700', color: C.primaryDark },
  salaryHint: { fontSize: 11, color: C.gray500, marginTop: 6 },

  bonusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.emeraldLight,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 10,
  },
  bonusItem: { flex: 1, alignItems: 'center' },
  bonusDivider: { width: 1, height: 30, backgroundColor: C.gray200 },
  bonusLabel: { fontSize: 10, color: C.gray500, fontWeight: '600', marginTop: 2 },
  bonusValue: { fontSize: 14, fontWeight: '800', color: C.emerald, marginTop: 2 },
  bonusPreviewTag: { fontSize: 9, color: C.gray400, fontWeight: '600', marginTop: 2, fontStyle: 'italic' },
  bonusPreviewBox: {
    backgroundColor: C.emeraldLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  bonusPreviewLabel: { fontSize: 12, fontWeight: '700', color: C.gray700, marginBottom: 4 },
  bonusPreviewAmount: { fontSize: 13, fontWeight: '800', color: C.emerald },

  incentiveBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.emerald,
    borderRadius: 12,
    paddingVertical: 10,
  },
  incentiveBtnText: { color: C.white, fontSize: 13, fontWeight: '800', marginLeft: 8 },

  // Empty Box
  emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: C.gray800, marginTop: 12 },
  emptySub: { fontSize: 13, color: C.gray500, marginTop: 4, textAlign: 'center' },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: { alignItems: 'center', marginBottom: 20 },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.emeraldLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: C.gray900, marginBottom: 4 },
  modalSub: { fontSize: 13, color: C.gray500, fontWeight: '500', textAlign: 'center' },

  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: C.gray700, marginBottom: 6 },
  input: {
    backgroundColor: C.gray50,
    borderWidth: 1,
    borderColor: C.gray200,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: C.gray900,
  },
  textArea: { height: 75, textAlignVertical: 'top' },

  modalActions: { flexDirection: 'row', gap: 12, marginTop: 6 },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: C.gray100,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: { fontSize: 14, fontWeight: '700', color: C.gray700 },
  modalSubmitBtn: {
    flex: 1,
    backgroundColor: C.emerald,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitText: { fontSize: 14, fontWeight: '800', color: C.white },
});

export default AdminSeeWorkRating;