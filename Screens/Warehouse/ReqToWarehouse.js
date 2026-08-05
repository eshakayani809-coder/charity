// import React, { useState, useMemo } from 'react';
// import {
//   StyleSheet,
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   SafeAreaView,
//   Modal,
//   Dimensions,
//   Platform,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useNavigation } from '@react-navigation/native';

// const { width } = Dimensions.get('window');

// const ReqToWarehouse = () => {
//   // --- HOOKS ---
//   const navigation = useNavigation();
//   const [items , setitems] = useState('');
//   const [isMenuVisible, setIsMenuVisible] = useState(false);
//   const [selectedId, setSelectedId] = useState(null);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [isSubmitted, setIsSubmitted] = useState(false);
//     const [error, setError] = useState(null);
//   const [requestItems, setRequestItems] = useState([
//     { id: Date.now(), type: 'Shirt', category: 'Men', size: 'M', season: 'Summer', quantity: '1' }
//   ]);
//    const [loading, setLoading] = useState(false);
//    const BASE_URL = `${APIbase.BASE_URL}/api/`;

//   // Static Warehouse Data
//   const warehouses = [
//     { id: 1, name: 'Central Distribution Hub', city: 'Karachi', distance: 12.5, status: 'Active', boxes: 450 },
//     { id: 2, name: 'North Punjab Depot', city: 'Lahore', distance: 28.2, status: 'Active', boxes: 120 },
//     { id: 3, name: 'Islamabad Regional Center', city: 'Islamabad', distance: 45.0, status: 'Limited Space', boxes: 85 },
//     { id: 4, name: 'Peshawar Storage Facility', city: 'Peshawar', distance: 15.8, status: 'Active', boxes: 200 },
//     { id: 5, name: 'Quetta Collection Point', city: 'Quetta', distance: 110.4, status: 'Maintenance', boxes: 30 },
//     { id: 6, name: 'Faisalabad Textile Hub', city: 'Faisalabad', distance: 34.1, status: 'Active', boxes: 310 },
//   ];

//   // --- MENU DATA ---
//   const menuItems = [
//     { icon: "view-dashboard", label: "Dashboard", screen: "WarehouseDashboard" },
//     { icon: "bell-outline", label: "Incoming Requests", screen: "IncomingRequestsScreen" },
//     { icon: "clock-outline", label: "Requests in Process", screen: "RequestsInProcess" },
//     { icon: "package-variant-closed", label: "Inventory", screen: "Inventory" },
//     { icon: "office-building", label: "Request to Warehouse", screen: "ReqToWarehouse", active: true },
//     { icon: "bullhorn-outline", label: "Broadcast to Donor", screen: "BroadcastMessageToDonor" },
//   ];

//   // --- HANDLERS ---
//   const navigateTo = (screen) => {
//     setIsMenuVisible(false);
//     if (screen) navigation.navigate(screen);
//   };

//   const getCurrentUser = () => {
//     const userStr = localStorage.getItem('user');
//     return userStr ? JSON.parse(userStr) : null;
// };


//   const warehouseToWarehouseRequest = async (
//     requestingWarehouseId,
//     notes,
//     items
// ) => {
//     try {

//        const response = await fetch(`${BASE_URL}/Warehouse/WarehouseToWarehouseRequest',
//             {
//                 RequestingWarehouseId: requestingWarehouseId,
//                 Notes: notes,
//                 Items: items
//             }`);
      
//         return response.data;

//     } catch (error) {
//         const data = error.response?.data;

//         let msg = 'Failed to submit warehouse request';

//         if (typeof data === 'string') msg = data;
//         else if (data?.message) msg = data.message;
//         else if (data?.Message) msg = data.Message;
//         else if (data) msg = JSON.stringify(data);

//         throw new Error(msg);
//     }
// };


//   const filteredWarehouses = useMemo(() => {
//     return warehouses.filter(w =>
//       w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       w.city.toLowerCase().includes(searchQuery.toLowerCase())
//     ).sort((a, b) => a.distance - b.distance);
//   }, [searchQuery]);

//   const selectedWarehouse = warehouses.find(w => w.id === selectedId);

//   const addNewRow = () => {
//     const newItem = {
//       id: Date.now(),
//       type: 'Shirt',
//       category: 'Men',
//       size: 'M',
//       season: 'Summer',
//       quantity: '1'
//     };
//     setRequestItems([newItem, ...requestItems]);
//   };

//   const removeRow = (id) => {
//     if (requestItems.length > 1) {
//       setRequestItems(requestItems.filter(item => item.id !== id));
//     }
//   };

//   const updateItem = (id, field, value) => {
//     setRequestItems(requestItems.map(item =>
//       item.id === id ? { ...item, [field]: value } : item
//     ));
//   };

//  const handleSubmit = async () => {
//         setError(null);
//         setLoading(true);

//         try {
//             const user = getCurrentUser();
//             const requestingWarehouseId = user.WarehouseId;

//             if (!requestingWarehouseId)
//                 throw new Error('No warehouse linked to your account.');

//             const formattedItems = items.map(item => ({
//                 ItemType: item.type,
//                 Category: item.category,
//                 Size: item.size,
//                 Season: item.season,
//                 Quantity: Number(item.quantity)
//             }));
//             console.log(formattedItems, "Formatted Items");
//             const data = await warehouseToWarehouseRequest(
//                 requestingWarehouseId,
//                 comments,
//                 formattedItems
//             );

//             setResponseData(data);
//             setSubmitted(true);

//             setTimeout(() => {
//                 setSubmitted(false);
//                 setResponseData(null);
//                 setItems([makeItem()]);
//                 setComments('');
//             }, 4000);

//         } catch (err) {
//             setError(err.message || 'Something went wrong.');
//         } finally {
//             setLoading(false);
//         }
//     };

//   return (
//     <SafeAreaView style={styles.container}>
      
//       {/* SIDEBAR MODAL */}
//       <Modal
//         animationType="fade"
//         transparent={true}
//         visible={isMenuVisible}
//         onRequestClose={() => setIsMenuVisible(false)}
//       >
//         <View style={styles.modalOverlaySide}>
//           <TouchableOpacity 
//             style={styles.drawerDismiss} 
//             activeOpacity={1} 
//             onPress={() => setIsMenuVisible(false)} 
//           />
//           <View style={styles.sidebar}>
//             <View style={styles.sidebarHeader}>
//               <Text style={styles.logoText}>💚 Cloth The Poor</Text>
//             </View>
//             <ScrollView>
//               {menuItems.map((item, index) => (
//                 <TouchableOpacity 
//                   key={index} 
//                   style={[styles.sideItem, item.active && styles.sideItemActive]} 
//                   onPress={() => navigateTo(item.screen)}
//                 >
//                   <Icon 
//                     name={item.icon} 
//                     size={22} 
//                     color={item.active ? '#6366f1' : '#64748B'} 
//                     style={{ marginRight: 12 }}
//                   />
//                   <Text style={[styles.sideLabel, item.active && styles.sideTextActive]}>{item.label}</Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//             <TouchableOpacity 
//               style={styles.logoutButton} 
//               onPress={() => navigation.replace('LoginScreen')}
//             >
//               <Icon name="logout" size={22} color="#ef4444" />
//               <Text style={styles.logoutText}>Logout</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* Success Modal */}
//       <Modal visible={isSubmitted} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.successCircle}>
//               <Icon name="check-circle-outline" size={60} color="#6366f1" />
//             </View>
//             <Text style={styles.modalTitle}>Request Sent!</Text>
//             <Text style={styles.modalRef}>REF: REQ-{Date.now().toString().slice(-6)}</Text>
//             <Text style={styles.modalSub}>The partner warehouse has been notified of your stock transfer request.</Text>
//           </View>
//         </View>
//       </Modal>

//       <ScrollView stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false}>
//         {/* Header */}
//         <View style={styles.header}>
//           <View style={styles.headerTop}>
//             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
//               <TouchableOpacity onPress={() => setIsMenuVisible(true)}>
//                 <Icon name="menu" size={28} color="#111827" />
//               </TouchableOpacity>
//               <View>
//                 <View style={styles.titleRow}>
//                   <Icon name="truck-delivery" size={24} color="#6366f1" />
//                   <Text style={styles.headerTitle}>Inter-Warehouse</Text>
//                 </View>
//                 <Text style={styles.headerSub}>Network Sourcing</Text>
//               </View>
//             </View>
//             {selectedWarehouse && (
//               <View style={styles.activeBadge}>
//                 <Text style={styles.activeBadgeText}>ACTIVE PARTNER</Text>
//                 <Text style={styles.activeWarehouseName}>{selectedWarehouse.city}</Text>
//               </View>
//             )}
//           </View>
//         </View>

//         <View style={styles.content}>
//           {/* Warehouse Selection Area */}
//           <View style={styles.sectionCard}>
//             <View style={styles.sectionHeader}>
//               <Text style={styles.sectionTitle}>NEARBY FACILITIES</Text>
//               <View style={styles.onlineTag}>
//                 <Text style={styles.onlineTagText}>{filteredWarehouses.length} ONLINE</Text>
//               </View>
//             </View>

//             <View style={styles.searchContainer}>
//               <Icon name="magnify" size={20} color="#9ca3af" style={styles.searchIcon} />
//               <TextInput
//                 style={styles.searchInput}
//                 placeholder="Search city or name..."
//                 value={searchQuery}
//                 onChangeText={setSearchQuery}
//               />
//             </View>

//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.warehouseList}>
//               {filteredWarehouses.map((w) => (
//                 <TouchableOpacity
//                   key={w.id}
//                   onPress={() => setSelectedId(w.id)}
//                   style={[
//                     styles.warehouseCard,
//                     selectedId === w.id && styles.warehouseCardSelected
//                   ]}
//                 >
//                   <View style={[styles.iconBox, selectedId === w.id && styles.iconBoxSelected]}>
//                     <Icon name="warehouse" size={24} color={selectedId === w.id ? '#fff' : '#9ca3af'} />
//                   </View>
//                   <Text style={styles.wName} numberOfLines={1}>{w.name}</Text>
//                   <View style={styles.wMeta}>
//                     <Icon name="map-marker" size={10} color="#9ca3af" />
//                     <Text style={styles.wMetaText}>{w.city} • {w.distance}km</Text>
//                   </View>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>

//           {/* Form Area */}
//           {!selectedWarehouse ? (
//             <View style={styles.emptyState}>
//               <View style={styles.emptyIconCircle}>
//                 <Icon name="navigation-variant-outline" size={40} color="#6366f1" />
//               </View>
//               <Text style={styles.emptyTitle}>Select a Warehouse</Text>
//               <Text style={styles.emptySub}>Choose a facility above to start your request</Text>
//             </View>
//           ) : (
//             <View style={styles.formContainer}>
//               <View style={styles.selectedInfoCard}>
//                 <View style={styles.selectedMain}>
//                   <View style={styles.selectedIcon}>
//                     <Icon name="office-building" size={24} color="#fff" />
//                   </View>
//                   <View>
//                     <Text style={styles.destLabel}>DESTINATION</Text>
//                     <Text style={styles.destName}>{selectedWarehouse.name}</Text>
//                   </View>
//                 </View>
//                 <View style={styles.stockTag}>
//                   <Text style={styles.stockLabel}>STOCK</Text>
//                   <Text style={styles.stockValue}>{selectedWarehouse.boxes} Units</Text>
//                 </View>
//               </View>

//               <View style={styles.itemsHeader}>
//                 <View>
//                   <Text style={styles.itemsTitle}>REQUESTED ITEMS</Text>
//                   <Text style={styles.itemsSub}>
//                     Total Units: {requestItems.reduce((acc, curr) => acc + parseInt(curr.quantity || 0), 0)}
//                   </Text>
//                 </View>
//                 <TouchableOpacity style={styles.addRowBtn} onPress={addNewRow}>
//                   <Icon name="plus" size={20} color="#6366f1" />
//                   <Text style={styles.addRowText}>ADD ROW</Text>
//                 </TouchableOpacity>
//               </View>

//               {requestItems.map((item) => (
//                 <View key={item.id} style={styles.itemRow}>
//                   <View style={styles.inputRow}>
//                     <View style={[styles.inputGroup, { flex: 2 }]}>
//                       <Text style={styles.inputLabel}>TYPE</Text>
//                       <View style={styles.fakeSelect}>
//                         <Text style={styles.fakeSelectText}>{item.type}</Text>
//                         <Icon name="chevron-down" size={16} color="#9ca3af" />
//                       </View>
//                     </View>
//                     <View style={styles.inputGroup}>
//                       <Text style={styles.inputLabel}>QTY</Text>
//                       <TextInput
//                         style={styles.qtyInput}
//                         keyboardType="numeric"
//                         value={item.quantity}
//                         onChangeText={(val) => updateItem(item.id, 'quantity', val)}
//                       />
//                     </View>
//                     <TouchableOpacity 
//                       onPress={() => removeRow(item.id)}
//                       disabled={requestItems.length === 1}
//                       style={[styles.removeBtn, requestItems.length === 1 && { opacity: 0.3 }]}
//                     >
//                       <Icon name="trash-can-outline" size={20} color="#ef4444" />
//                     </TouchableOpacity>
//                   </View>
                  
//                   <View style={styles.inputRow}>
//                     {['Category', 'Size', 'Season'].map((field) => (
//                       <View key={field} style={styles.inputGroup}>
//                         <Text style={styles.inputLabel}>{field.toUpperCase()}</Text>
//                         <View style={styles.fakeSelectSmall}>
//                           <Text style={styles.fakeSelectTextSmall}>{item[field.toLowerCase()]}</Text>
//                         </View>
//                       </View>
//                     ))}
//                   </View>
//                 </View>
//               ))}


//                <TouchableOpacity 
//                         style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
//                         onPress={()=>Alert.alert("abc")}
//                         disabled={loading}
//                       >
//                         {loading ? <ActivityIndicator color="#fff" /> : (
//                           <>
//                             <Text style={styles.submitBtnText}>SEND BROADCAST</Text>
                            
//                           </>
//                         )}
//                       </TouchableOpacity>
//             </View>
//           )}
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f9fafb', marginTop:40 },
//   header: {
//     backgroundColor: '#fff',
//     paddingHorizontal: 20,
//     paddingVertical: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f3f4f6',
//   },
//   headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: '#111827' },
//   headerSub: { fontSize: 10, color: '#6b7280', fontWeight: '600', marginLeft: 32 },
//   activeBadge: { backgroundColor: '#eef2ff', padding: 8, borderRadius: 12, alignItems: 'flex-end' },
//   activeBadgeText: { fontSize: 8, fontWeight: '900', color: '#6366f1' },
//   activeWarehouseName: { fontSize: 12, fontWeight: '800', color: '#1f2937' },
//   content: { padding: 20 },
//   sectionCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
//   sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
//   sectionTitle: { fontSize: 12, fontWeight: '900', color: '#1f2937', letterSpacing: 1 },
//   onlineTag: { backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
//   unitsBadgeText: { fontSize: 10, fontWeight: '900', color: '#10B981' },
//   body: { padding: 20, paddingBottom: 100 },
//   assignedCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ecfdf5', padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: '#d1fae5' },
//   assignedIconBox: { width: 45, height: 45, borderRadius: 15, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
//   assignedTextWrap: { flex: 1 },
//   assignedTitle: { fontSize: 10, fontWeight: '900', color: '#059669', textTransform: 'uppercase', letterSpacing: 0.5 },
//   assignedName: { fontSize: 16, fontWeight: '900', color: '#064e3b', marginTop: 2 },
//   assignedDist: { fontSize: 11, color: '#059669', fontWeight: '700', marginTop: 2 },
//   errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef2f2', padding: 15, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: '#fee2e2' },
//   searchIcon: { marginRight: 8 },
//   searchInput: { flex: 1, height: 45, fontSize: 14, fontWeight: '600' },
//   warehouseList: { flexDirection: 'row' },
//   warehouseCard: { width: 140, backgroundColor: '#fff', padding: 15, borderRadius: 20, marginRight: 12, borderWidth: 2, borderColor: 'transparent' },
//   warehouseCardSelected: { borderColor: '#6366f1', backgroundColor: '#f5f7ff' },
//   iconBox: { width: 45, height: 45, borderRadius: 12, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
//   iconBoxSelected: { backgroundColor: '#6366f1' },
//   wName: { fontSize: 13, fontWeight: '800', color: '#1f2937' },
//   wMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
//   wMetaText: { fontSize: 10, color: '#9ca3af', fontWeight: '700' },
//   emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
//   emptyIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
//   emptyTitle: { fontSize: 18, fontWeight: '900', color: '#1f2937' },
//   emptySub: { fontSize: 12, color: '#9ca3af', textAlign: 'center', marginTop: 5 },
//   formContainer: { marginTop: 20 },
//   selectedInfoCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderLeftWidth: 5, borderLeftColor: '#6366f1' },
//   selectedMain: { flexDirection: 'row', alignItems: 'center', gap: 12 },
//   selectedIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#111827', alignItems: 'center', justifyContent: 'center' },
//   destLabel: { fontSize: 8, fontWeight: '900', color: '#6366f1' },
//   destName: { fontSize: 16, fontWeight: '900', color: '#1f2937' },
//   stockTag: { alignItems: 'flex-end' },
//   stockLabel: { fontSize: 8, fontWeight: '900', color: '#10b981' },
//   stockValue: { fontSize: 14, fontWeight: '900', color: '#065f46' },
//   itemsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 25, marginBottom: 15 },
//   itemsTitle: { fontSize: 14, fontWeight: '900', color: '#111827' },
//   itemsSub: { fontSize: 10, color: '#9ca3af', fontWeight: '700' },
//   addRowBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
//   addRowText: { fontSize: 10, fontWeight: '900', color: '#6366f1' },
//   itemRow: { backgroundColor: '#fff', borderRadius: 20, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#f3f4f6' },
//   inputRow: { flexDirection: 'row', gap: 8, marginBottom: 8, alignItems: 'flex-end' },
//   inputGroup: { flex: 1 },
//   inputLabel: { fontSize: 8, fontWeight: '900', color: '#9ca3af', marginBottom: 4, marginLeft: 4 },
//   fakeSelect: { height: 45, backgroundColor: '#f9fafb', borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderWidth: 1, borderColor: '#e5e7eb' },
//   fakeSelectSmall: { height: 35, backgroundColor: '#fff', borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#f3f4f6' },
//   fakeSelectText: { fontSize: 13, fontWeight: '700', color: '#1f2937' },
//   fakeSelectTextSmall: { fontSize: 11, fontWeight: '700', color: '#6b7280' },
//   qtyInput: { height: 45, backgroundColor: '#f9fafb', borderRadius: 10, textAlign: 'center', fontWeight: '900', color: '#6366f1', borderWidth: 1, borderColor: '#e5e7eb' },
//   removeBtn: { padding: 10 },
//   submitBtn: { backgroundColor: '#6366f1', height: 60, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 10, elevation: 8, shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12 },
//   submitBtnText: { color: '#fff', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
//   // Sidebar Specific Styles
//   modalOverlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row' },
//   drawerDismiss: { flex: 1 },
//   sidebar: { width: width * 0.75, backgroundColor: '#fff', padding: 20, paddingTop: 60 },
//   sidebarHeader: { marginBottom: 30 },
//   logoText: { fontSize: 24, fontWeight: 'bold', color: '#10B981' },
//   sideItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 10, borderRadius: 12, marginBottom: 5 },
//   sideItemActive: { backgroundColor: '#EEF2FF' },
//   sideLabel: { fontSize: 15, fontWeight: '600', color: '#64748B' },
//   sideTextActive: { color: '#6366f1' },
//   logoutButton: { flexDirection: 'row', alignItems: 'center', marginTop: 'auto', padding: 15, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
//   logoutText: { color: '#ef4444', fontWeight: 'bold', marginLeft: 10 },
//   // Modal Overlay
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(99, 102, 241, 0.95)', justifyContent: 'center', alignItems: 'center' },
//   modalContent: { alignItems: 'center', padding: 30 },
//   successCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
//   modalTitle: { color: '#fff', fontSize: 32, fontWeight: '900' },
//   modalRef: { color: '#eef2ff', fontSize: 12, fontWeight: '800', marginTop: 5, opacity: 0.8 },
//   modalSub: { color: '#fff', fontSize: 14, textAlign: 'center', marginTop: 20, fontWeight: '600', paddingHorizontal: 20 },
// });

// export default ReqToWarehouse;



// import React, { useState, useMemo, useEffect } from 'react';
// import {
//   StyleSheet,
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   SafeAreaView,
//   Modal,
//   Dimensions,
//   Alert,
//   ActivityIndicator,
//   Platform,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';


// const { width } = Dimensions.get('window');

// // ─── Constants ───────────────────────────────────────────────────────────────
// const BASE_URL = `${APIbase.BASE_URL}/api/`; // ← change if needed

// const ITEM_TYPES  = ['Shirt', 'Pant', 'Jacket', 'Trouser', 'Shalwar Qameez', 'Winter Shawl', 'Blanket', 'Shoes', 'Other'];
// const CATEGORIES  = ['Male', 'Female'];
// const SIZES       = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '11-12', '8-10', '5-7', '2-4', 'Infants (up to 1y)'];
// const SEASONS     = ['Summer', 'Winter', 'Spring', 'Monsoon', 'All-Season'];
// const COLORS      = ['Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Black', 'White', 'Purple', 'Pink', 'Brown', 'Gray', 'Multicolor'];

// // ─── Dropdown Picker Component ────────────────────────────────────────────────
// const DropdownPicker = ({ label, value, options, onSelect, disabled }) => {
//   const [visible, setVisible] = useState(false);

//   return (
//     <View style={styles.inputGroup}>
//       <Text style={styles.inputLabel}>{label}</Text>
//       <TouchableOpacity 
//         style={[styles.selectBtn, disabled && { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb' }]} 
//         onPress={() => { if (!disabled) setVisible(true); }}
//         disabled={disabled}
//       >
//         <Text style={[styles.selectBtnText, disabled && { color: '#9ca3af' }]} numberOfLines={1}>{value}</Text>
//         {!disabled && <Icon name="chevron-down" size={14} color="#9ca3af" />}
//       </TouchableOpacity>

//       <Modal visible={visible} transparent animationType="fade">
//         <TouchableOpacity
//           style={styles.dropdownOverlay}
//           activeOpacity={1}
//           onPress={() => setVisible(false)}
//         >
//           <View style={styles.dropdownBox}>
//             <Text style={styles.dropdownTitle}>{label}</Text>
//             <ScrollView>
//               {options.map((opt) => (
//                 <TouchableOpacity
//                   key={opt}
//                   style={[styles.dropdownOption, value === opt && styles.dropdownOptionActive]}
//                   onPress={() => { onSelect(opt); setVisible(false); }}
//                 >
//                   <Text style={[styles.dropdownOptionText, value === opt && styles.dropdownOptionTextActive]}>
//                     {opt}
//                   </Text>
//                   {value === opt && <Icon name="check" size={16} color="#2b753c" />}
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </View>
//   );
// };

// // ─── Helper: make a blank item ────────────────────────────────────────────────
// const makeItem = () => ({
//   id: Date.now() + Math.random(),
//   type:     'Shirt',
//   category: 'Male',
//   size:     'M',
//   season:   'Summer',
//   color:    'Black',
//   quantity: '1',
// });

// // ─── Helper: Parse Prefilled Donee Item ───────────────────────────────────────
// const parsePrefilledDoneeItem = (itemTypeStr) => {
//   let type = 'Shirt';
//   let category = 'Male';
//   let season = 'All-Season';
//   let size = 'M';

//   try {
//     if (itemTypeStr) {
//       // 1. Extract Type and Category
//       const typeAndCategoryMatch = itemTypeStr.match(/^([^(]+)(?:\(([^)]+)\))?/);
//       if (typeAndCategoryMatch) {
//         type = typeAndCategoryMatch[1].trim();
//         if (typeAndCategoryMatch[2]) {
//           category = typeAndCategoryMatch[2].trim();
//         }
//       }

//       // 2. Extract parts by hyphen
//       const parts = itemTypeStr.split(/\s*-\s*/);
      
//       if (parts.length > 1) {
//         for (let i = 1; i < parts.length; i++) {
//           const val = parts[i].trim();
//           const upperVal = val.toUpperCase();
          
//           if (['SUMMER', 'WINTER', 'SPRING', 'MONSOON', 'ALL-SEASON'].includes(upperVal)) {
//             season = val;
//           } 
//           else if (
//             ['XS', 'S', 'M', 'L', 'XL', 'XXL', '11-12', '8-10', '5-7', '2-4'].includes(upperVal) ||
//             upperVal.includes('INFANT') || upperVal.includes('UP TO')
//           ) {
//             size = val;
//           }
//         }
//       }
//     }
//   } catch (err) {
//     console.log("Error parsing prefilled item:", err);
//   }

//   // Strict matching
//   const matchedType = ITEM_TYPES.includes(type) ? type : (type.toLowerCase().includes('pant') ? 'Pant' : 'Other');
//   const matchedCategory = category.toLowerCase().includes('female') ? 'Female' : 'Male';
  
//   let matchedSeason = 'All-Season';
//   if (season.toLowerCase().includes('summer')) matchedSeason = 'Summer';
//   else if (season.toLowerCase().includes('winter')) matchedSeason = 'Winter';
//   else if (season.toLowerCase().includes('spring')) matchedSeason = 'Spring';
//   else if (season.toLowerCase().includes('monsoon')) matchedSeason = 'Monsoon';

//   let matchedSize = 'M';
//   const cleanSize = size.toUpperCase();
//   if (cleanSize.includes('INFANT') || cleanSize.includes('UP TO')) {
//     matchedSize = 'Infants (up to 1y)';
//   } else if (cleanSize.includes('11-12') || cleanSize.includes('11 - 12')) {
//     matchedSize = '11-12';
//   } else if (cleanSize.includes('8-10') || cleanSize.includes('8 - 10')) {
//     matchedSize = '8-10';
//   } else if (cleanSize.includes('5-7') || cleanSize.includes('5 - 7')) {
//     matchedSize = '5-7';
//   } else if (cleanSize.includes('2-4') || cleanSize.includes('2 - 4')) {
//     matchedSize = '2-4';
//   } else if (SIZES.includes(cleanSize)) {
//     matchedSize = cleanSize;
//   }

//   return {
//     id: Date.now() + Math.random(),
//     type: matchedType,
//     category: matchedCategory,
//     size: matchedSize,
//     season: matchedSeason,
//     color: 'Black',
//     quantity: '1',
//   };
// };

// // ─── Main Screen ──────────────────────────────────────────────────────────────
// const ReqToWarehouse = () => {
//   const navigation = useNavigation();
//   const route = useRoute();

//   // State
//   const [requestItems, setRequestItems]   = useState([makeItem()]);
//   const [comments, setComments]           = useState('');
//   const [isMenuVisible, setIsMenuVisible] = useState(false);
//   const [submitted, setSubmitted]         = useState(false);
//   const [responseData, setResponseData]   = useState(null);
//   const [lastAssigned, setLastAssigned]   = useState(null);
//   const [loading, setLoading]             = useState(false);
//   const [error, setError]                 = useState(null);

//   const isFromIncoming = route.params?.isFromIncoming || false;

//   useEffect(() => {
//     if (route.params?.prefilledItems) {
//       const parsed = route.params.prefilledItems.map(item => parsePrefilledDoneeItem(item.ItemType));
//       setRequestItems(parsed);
      
//       if (route.params?.comments) {
//         setComments(route.params.comments);
//       }
//     }
//   }, [route.params?.prefilledItems, route.params?.comments]);

//   // ── Sidebar menu items ───────────────────────────────────────────────────
//   const menuItems = [
//     { icon: 'view-dashboard',           label: 'Dashboard',            screen: 'WarehouseDashboard' },
//     { icon: 'bell-outline',             label: 'Incoming Requests',    screen: 'IncomingRequestsScreen' },
//     { icon: 'clock-outline',            label: 'Requests in Process',  screen: 'RequestsInProcess' },
//     { icon: 'package-variant-closed',   label: 'Inventory',            screen: 'Inventory' },
//     { icon: 'office-building',          label: 'Request to Warehouse', screen: 'ReqToWarehouse', active: true },
//     { icon: 'bullhorn-outline',         label: 'Broadcast to Donor',   screen: 'BroadcastMessageToDonor' },
//   ];

//   const navigateTo = (screen) => {
//     setIsMenuVisible(false);
//     if (screen) navigation.navigate(screen);
//   };

//   // ── CRUD helpers ─────────────────────────────────────────────────────────
//   const addItem    = () => setRequestItems(prev => [...prev, makeItem()]);
//   const removeItem = (id) => {
//     if (requestItems.length > 1)
//       setRequestItems(prev => prev.filter(i => i.id !== id));
//   };
//   const updateItem = (id, field, val) =>
//     setRequestItems(prev => prev.map(i => i.id === id ? { ...i, [field]: val } : i));

//   const totalUnits = requestItems.reduce((s, i) => s + Number(i.quantity || 0), 0);

//   // ── API helpers ──────────────────────────────────────────────────────────
//   const getCurrentUser = async () => {
//     try {
//       const userStr = await AsyncStorage.getItem('user');
//       return userStr ? JSON.parse(userStr) : null;
//     } catch {
//       return null;
//     }
//   };

//   const warehouseToWarehouseRequest = async (requestingWarehouseId, notes, items) => {
//     const response = await fetch(`${BASE_URL}/Warehouse/WarehouseToWarehouseRequest`, {
//       method:  'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         RequestingWarehouseId: requestingWarehouseId,
//         Notes: notes,
//         Items: items,
//       }),
//     });

//     const text = await response.text();
//     let data;
//     try { data = JSON.parse(text); } catch { data = text; }

//     if (!response.ok) {
//       let msg = 'Failed to submit warehouse request';
//       if (typeof data === 'string')   msg = data;
//       else if (data?.message)         msg = data.message;
//       else if (data?.Message)         msg = data.Message;
//       else if (data)                  msg = JSON.stringify(data);
//       throw new Error(msg);
//     }

//     return data;
//   };

//   // ── Submit ───────────────────────────────────────────────────────────────
//   const handleSubmit = async () => {
//     setError(null);
//     setLoading(true);

//     try {
//       const user = await getCurrentUser();
//       if (!user) throw new Error('You are not logged in.');

//       const requestingWarehouseId = user.WarehouseId;
//       if (!requestingWarehouseId)
//         throw new Error('No warehouse linked to your account.');

//       const formattedItems = requestItems.map(item => ({
//         ItemType: item.type,
//         Category: item.category,
//         Size:     item.size,
//         Season:   item.season,
//         Color:    item.color,
//         Quantity: Number(item.quantity),
//       }));

//       const data = await warehouseToWarehouseRequest(
//         requestingWarehouseId,
//         comments,
//         formattedItems
//       );

//       setResponseData(data);
//       if (data?.fulfillingWarehouse) {
//         setLastAssigned(data.fulfillingWarehouse);
//       }
//       setSubmitted(true);

//       // Auto-reset after 4 s
//       setTimeout(() => {
//         setSubmitted(false);
//         setResponseData(null);
//         setRequestItems([makeItem()]);
//         setComments('');
//         navigation.setParams({ prefilledItems: null, isFromIncoming: false, comments: null });
//       }, 4000);

//     } catch (err) {
//       setError(err.message || 'Something went wrong.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─────────────────────────────────────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>

//       {/* ── Sidebar Modal ── */}
//       <Modal
//         animationType="fade"
//         transparent
//         visible={isMenuVisible}
//         onRequestClose={() => setIsMenuVisible(false)}
//       >
//         <View style={styles.modalOverlaySide}>
//           <TouchableOpacity
//             style={styles.drawerDismiss}
//             activeOpacity={1}
//             onPress={() => setIsMenuVisible(false)}
//           />
//           <View style={styles.sidebar}>
//             <View style={styles.sidebarHeader}>
//               <Text style={styles.logoText}>💚 Cloth The Poor</Text>
//             </View>
//             <ScrollView>
//               {menuItems.map((item, idx) => (
//                 <TouchableOpacity
//                   key={idx}
//                   style={[styles.sideItem, item.active && styles.sideItemActive]}
//                   onPress={() => navigateTo(item.screen)}
//                 >
//                   <Icon name={item.icon} size={22} color={item.active ? '#2b753c' : '#64748B'} style={{ marginRight: 12 }} />
//                   <Text style={[styles.sideLabel, item.active && styles.sideTextActive]}>{item.label}</Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//             <TouchableOpacity
//               style={styles.logoutButton}
//               onPress={() => navigation.replace('LoginScreen')}
//             >
//               <Icon name="logout" size={22} color="#ef4444" />
//               <Text style={styles.logoutText}>Logout</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ── Success Modal ── */}
//       <Modal visible={submitted} transparent animationType="fade">
//         <View style={styles.successOverlay}>
//           <View style={styles.successCard}>
//             <View style={styles.successCircle}>
//               <Icon name="check-circle-outline" size={56} color="#2b753c" />
//             </View>
//             <Text style={styles.successTitle}>Request Sent!</Text>
//             <Text style={styles.successSub}>
//               Your stock transfer request has been submitted successfully.
//             </Text>

//             {responseData && (
//               <>
//                 <View style={styles.successInfoBox}>
//                   <Text style={styles.successInfoLabel}>Fulfilling Warehouse</Text>
//                   <Text style={styles.successInfoName}>
//                     {responseData?.fulfillingWarehouse?.FulfillingWarehouseName ?? '—'}
//                   </Text>
//                   {responseData?.fulfillingWarehouse?.DistanceKm != null && (
//                     <Text style={styles.successInfoDist}>
//                       {responseData.fulfillingWarehouse.DistanceKm} km away
//                     </Text>
//                   )}
//                 </View>
//                 <View style={styles.successRefBox}>
//                   <Text style={styles.successRefText}>
//                     REQ-{responseData?.warehouseRequestId ?? '------'}
//                   </Text>
//                 </View>
//               </>
//             )}
//           </View>
//         </View>
//       </Modal>

//       <ScrollView stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false}>

//         {/* ── Header ── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={styles.menuBtn}>
//             <Icon name="menu" size={26} color="#fff" />
//           </TouchableOpacity>
//           <View style={styles.headerTextWrap}>
//             <Text style={styles.headerTitle}>Stock Request</Text>
//             <Text style={styles.headerSub}>Inter-Warehouse Transfer</Text>
//           </View>
//           <View style={styles.unitsBadge}>
//             <Text style={styles.unitsBadgeText}>{totalUnits} units</Text>
//           </View>
//         </View>

//         <View style={styles.body}>

//           {isFromIncoming && (
//             <View style={styles.prefilledBanner}>
//               <Icon name="information" size={18} color="#b45309" style={{ marginRight: 6 }} />
//               <Text style={styles.prefilledBannerText}>
//                 Prefilled from Donee Request #{route.params?.doneeRequestId}. Items are locked to match requirements.
//               </Text>
//             </View>
//           )}

//           {/* ── Last Assigned Warehouse Card ── */}
//           {lastAssigned && (
//             <View style={styles.assignedCard}>
//               <View style={styles.assignedIconBox}>
//                 <Icon name="truck-fast" size={24} color="#10b981" />
//               </View>
//               <View style={styles.assignedTextWrap}>
//                 <Text style={styles.assignedTitle}>Last Network Match</Text>
//                 <Text style={styles.assignedName}>{lastAssigned.FulfillingWarehouseName || 'Central Hub'}</Text>
//                 {lastAssigned.DistanceKm != null && (
//                   <Text style={styles.assignedDist}>{lastAssigned.DistanceKm} km away • Preparing for transit</Text>
//                 )}
//               </View>
//               <TouchableOpacity onPress={() => setLastAssigned(null)}>
//                 <Icon name="close" size={20} color="#94a3b8" />
//               </TouchableOpacity>
//             </View>
//           )}

//           {/* ── Error Banner ── */}
//           {error && (
//             <View style={styles.errorBanner}>
//               <Icon name="alert-circle-outline" size={18} color="#ef4444" />
//               <View style={{ flex: 1, marginLeft: 8 }}>
//                 <Text style={styles.errorTitle}>Request Failed</Text>
//                 <Text style={styles.errorMsg}>{error}</Text>
//               </View>
//               <TouchableOpacity onPress={() => setError(null)}>
//                 <Icon name="close" size={16} color="#ef4444" />
//               </TouchableOpacity>
//             </View>
//           )}

//           {/* ── Stats Row ── */}
//           <View style={styles.statsRow}>
//             {[
//               { num: requestItems.length,                             label: 'Line Items' },
//               { num: totalUnits,                                      label: 'Total Units' },
//               { num: new Set(requestItems.map(i => i.type)).size,    label: 'Item Types' },
//             ].map(({ num, label }) => (
//               <View key={label} style={styles.statCard}>
//                 <Text style={styles.statNum}>{num}</Text>
//                 <Text style={styles.statLabel}>{label}</Text>
//               </View>
//             ))}
//           </View>

//           {/* ── Items Card ── */}
//           <View style={styles.card}>
//             <View style={styles.cardHeader}>
//               <View style={styles.cardIconWrap}>
//                 <Icon name="package-variant-closed" size={17} color="#6b7280" />
//               </View>
//               <View>
//                 <Text style={styles.cardTitle}>Requested Items</Text>
//                 <Text style={styles.cardSub}>Specify type, size, and quantity</Text>
//               </View>
//             </View>

//             {requestItems.map((item) => (
//               <View key={item.id} style={styles.itemRow}>

//                 {/* Row 1: Type + Color */}
//                 <View style={styles.fieldsRow}>
//                   <View style={{ flex: 2 }}>
//                     <DropdownPicker
//                       label="ITEM TYPE"
//                       value={item.type}
//                       options={ITEM_TYPES}
//                       onSelect={(v) => updateItem(item.id, 'type', v)}
//                       disabled={isFromIncoming}
//                     />
//                   </View>
//                   <View style={{ flex: 1 }}>
//                     <DropdownPicker
//                       label="COLOR"
//                       value={item.color}
//                       options={COLORS}
//                       onSelect={(v) => updateItem(item.id, 'color', v)}
//                       disabled={isFromIncoming}
//                     />
//                   </View>
//                 </View>

//                 {/* Row 2: Category + Size + Season */}
//                 <View style={styles.fieldsRow}>
//                   <DropdownPicker
//                     label="CATEGORY"
//                     value={item.category}
//                     options={CATEGORIES}
//                     onSelect={(v) => updateItem(item.id, 'category', v)}
//                     disabled={isFromIncoming}
//                   />
//                   <DropdownPicker
//                     label="SIZE"
//                     value={item.size}
//                     options={SIZES}
//                     onSelect={(v) => updateItem(item.id, 'size', v)}
//                     disabled={isFromIncoming}
//                   />
//                   <DropdownPicker
//                     label="SEASON"
//                     value={item.season}
//                     options={SEASONS}
//                     onSelect={(v) => updateItem(item.id, 'season', v)}
//                     disabled={isFromIncoming}
//                   />
//                 </View>

//                 {/* Row 3: Qty + Delete */}
//                 <View style={[styles.fieldsRow, { alignItems: 'flex-end' }]}>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.inputLabel}>QTY</Text>
//                     <TextInput
//                       style={[styles.qtyInput, isFromIncoming && { backgroundColor: '#f3f4f6', color: '#9ca3af' }]}
//                       keyboardType="numeric"
//                       value={String(item.quantity)}
//                       onChangeText={(v) => updateItem(item.id, 'quantity', v)}
//                       editable={!isFromIncoming}
//                     />
//                   </View>
//                   <TouchableOpacity
//                     onPress={() => removeItem(item.id)}
//                     disabled={requestItems.length === 1 || isFromIncoming}
//                     style={[styles.removeBtn, (requestItems.length === 1 || isFromIncoming) && { opacity: 0.3 }]}
//                   >
//                     <Icon name="trash-can-outline" size={20} color="#ef4444" />
//                   </TouchableOpacity>
//                 </View>

//               </View>
//             ))}
//           </View>

//           {/* ── Comments ── */}
//           <View style={styles.card}>
//             <Text style={styles.cardTitle}>Additional Comments</Text>
//             <Text style={styles.cardSub}>Optional notes for the fulfilling warehouse</Text>
//             <TextInput
//               style={styles.commentInput}
//               multiline
//               numberOfLines={4}
//               placeholder="Example: Urgent winter stock required for Zone B..."
//               placeholderTextColor="#9ca3af"
//               value={comments}
//               onChangeText={setComments}
//               textAlignVertical="top"
//             />
//           </View>

//           {/* ── Action Bar ── */}
//           <View style={styles.actionBar}>
//             {!isFromIncoming ? (
//               <TouchableOpacity style={styles.addRowBtn} onPress={addItem}>
//                 <Icon name="plus" size={16} color="#fff" />
//                 <Text style={styles.addRowText}>Add Row</Text>
//               </TouchableOpacity>
//             ) : (
//               <View style={{ flex: 1 }} />
//             )}

//             <TouchableOpacity
//               style={[styles.submitBtn, (loading || totalUnits === 0) && { opacity: 0.5 }]}
//               onPress={handleSubmit}
//               disabled={loading || totalUnits === 0}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#1f2937" size="small" />
//               ) : (
//                 <>
//                   <Icon name="send" size={16} color="#1f2937" />
//                   <Text style={styles.submitBtnText}>Send Request</Text>
//                 </>
//               )}
//             </TouchableOpacity>
//           </View>

//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// // ─── Styles ───────────────────────────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f3f4f6',
//     marginTop: Platform.OS === 'android' ? 40 : 0,
//   },

//   // Header
//   header: {
//     backgroundColor: '#2b753c',
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     gap: 12,
//   },
//   menuBtn: { padding: 4 },
//   headerTextWrap: { flex: 1 },
//   headerTitle: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: -0.3 },
//   headerSub:   { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 2 },
//   unitsBadge:  { backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
//   unitsBadgeText: { color: '#2b753c', fontSize: 12, fontWeight: '900' },

//   // Body
//   body: { padding: 16, gap: 14 },

//   // Error
//   errorBanner: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     backgroundColor: '#fef2f2',
//     borderWidth: 1,
//     borderColor: '#fecaca',
//     borderRadius: 16,
//     padding: 14,
//   },
//   errorTitle: { fontSize: 12, fontWeight: '900', color: '#b91c1c' },
//   errorMsg:   { fontSize: 11, color: '#ef4444', fontWeight: '600', marginTop: 2 },

//   // Stats
//   statsRow: { flexDirection: 'row', gap: 10 },
//   statCard: {
//     flex: 1,
//     backgroundColor: '#fff',
//     borderRadius: 18,
//     paddingVertical: 14,
//     paddingHorizontal: 12,
//     borderWidth: 1,
//     borderColor: '#f3f4f6',
//   },
//   statNum:   { fontSize: 28, fontWeight: '900', color: '#111827', lineHeight: 32 },
//   statLabel: { fontSize: 9, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },

//   // Card
//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 24,
//     padding: 18,
//     borderWidth: 1,
//     borderColor: '#f3f4f6',
//     gap: 12,
//   },
//   cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
//   cardIconWrap: {
//     width: 36, height: 36,
//     borderRadius: 12,
//     backgroundColor: '#f9fafb',
//     alignItems: 'center', justifyContent: 'center',
//   },
//   cardTitle: { fontSize: 13, fontWeight: '900', color: '#111827' },
//   cardSub:   { fontSize: 10, fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },

//   // Item Row
//   itemRow: {
//     backgroundColor: '#f9fafb',
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: '#f3f4f6',
//     padding: 12,
//     gap: 10,
//   },
//   fieldsRow: { flexDirection: 'row', gap: 8 },

//   // Input / Dropdown
//   inputGroup: { flex: 1 },
//   inputLabel: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
//   selectBtn: {
//     height: 40,
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 10,
//   },
//   selectBtnText: { fontSize: 12, fontWeight: '700', color: '#1f2937', flex: 1, marginRight: 4 },
//   qtyInput: {
//     height: 40,
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     textAlign: 'center',
//     fontWeight: '900',
//     fontSize: 14,
//     color: '#111827',
//   },
//   removeBtn: {
//     width: 40, height: 40,
//     borderRadius: 10,
//     backgroundColor: '#fef2f2',
//     borderWidth: 1,
//     borderColor: '#fecaca',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   // Dropdown Modal
//   dropdownOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },
//   dropdownBox: {
//     backgroundColor: '#fff',
//     borderRadius: 20,
//     padding: 16,
//     width: '100%',
//     maxHeight: 400,
//   },
//   dropdownTitle: { fontSize: 13, fontWeight: '900', color: '#111827', marginBottom: 12, textAlign: 'center' },
//   dropdownOption: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingVertical: 12,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//   },
//   dropdownOptionActive: { backgroundColor: '#f0fdf4' },
//   dropdownOptionText:   { fontSize: 14, fontWeight: '600', color: '#374151' },
//   dropdownOptionTextActive: { color: '#2b753c', fontWeight: '800' },

//   // Comment
//   commentInput: {
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     borderRadius: 14,
//     padding: 12,
//     fontSize: 13,
//     fontWeight: '500',
//     color: '#374151',
//     minHeight: 90,
//   },

//   // Action Bar
//   actionBar: {
//     backgroundColor: '#2b753c',
//     borderRadius: 18,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     gap: 12,
//     marginBottom: 20,
//   },
//   addRowBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     borderWidth: 1,
//     borderColor: '#fff',
//     borderRadius: 10,
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//   },
//   addRowText:  { color: '#fff', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
//   submitBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//   },
//   submitBtnText: { color: '#111827', fontSize: 13, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },

//   // Success Modal
//   successOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.8)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },
//   successCard: {
//     backgroundColor: '#fff',
//     borderRadius: 28,
//     padding: 32,
//     alignItems: 'center',
//     width: '100%',
//     maxWidth: 360,
//   },
//   successCircle: {
//     width: 80, height: 80,
//     borderRadius: 40,
//     backgroundColor: '#f0fdf4',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 20,
//   },
//   successTitle: { fontSize: 24, fontWeight: '900', color: '#111827', marginBottom: 8 },
//   successSub:   { fontSize: 13, color: '#6b7280', fontWeight: '500', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
//   successInfoBox: {
//     backgroundColor: '#f9fafb',
//     borderRadius: 16,
//     padding: 16,
//     width: '100%',
//     marginBottom: 12,
//   },
//   successInfoLabel: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 },
//   successInfoName:  { fontSize: 15, fontWeight: '900', color: '#111827' },
//   successInfoDist:  { fontSize: 11, color: '#9ca3af', fontWeight: '600', marginTop: 2 },
//   successRefBox: {
//     backgroundColor: '#f3f4f6',
//     borderRadius: 10,
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//   },
//   successRefText: { fontSize: 11, fontWeight: '900', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 3 },

//   // Sidebar
//   modalOverlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row' },
//   drawerDismiss:    { flex: 1 },
//   sidebar:          { width: width * 0.75, backgroundColor: '#fff', padding: 20, paddingTop: 60 },
//   sidebarHeader:    { marginBottom: 30 },
//   logoText:         { fontSize: 22, fontWeight: '900', color: '#10B981' },
//   sideItem:         { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10, borderRadius: 12, marginBottom: 4 },
//   sideItemActive:   { backgroundColor: '#f0fdf4' },
//   sideLabel:        { fontSize: 14, fontWeight: '600', color: '#64748B' },
//   sideTextActive:   { color: '#2b753c', fontWeight: '800' },
//   logoutButton:     { flexDirection: 'row', alignItems: 'center', padding: 15, borderTopWidth: 1, borderTopColor: '#f3f4f6', marginTop: 10 },
//   logoutText:       { color: '#ef4444', fontWeight: '700', marginLeft: 10 },
  
//   prefilledBanner: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#fffbeb',
//     borderWidth: 1,
//     borderColor: '#fef3c7',
//     borderRadius: 16,
//     padding: 14,
//     marginBottom: 10,
//   },
//   prefilledBannerText: {
//     flex: 1,
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#b45309',
//   },
// });

// export default ReqToWarehouse;




import React, { useState, useMemo, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  Dimensions,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// ─── Constants ────────────────────────────────────────────────────────────────
const BASE_URL = `${APIbase.BASE_URL}/api/`; // ← change IP as needed

const ITEM_TYPES = ['Shirt', 'Pant', 'Jacket', 'Trouser', 'Shalwar Qameez', 'Winter Shawl', 'Blanket', 'Shoes', 'Other'];
const CATEGORIES = ['Male', 'Female'];
const SIZES      = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '11-12', '8-10', '5-7', '2-4', 'Infants (up to 1y)'];
const SEASONS    = ['Summer', 'Winter', 'Spring', 'Monsoon', 'All-Season'];
const COLORS     = ['Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Black', 'White', 'Purple', 'Pink', 'Brown', 'Gray', 'Multicolor'];

// ─── Dropdown Picker ──────────────────────────────────────────────────────────
const DropdownPicker = ({ label, value, options, onSelect, disabled }) => {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TouchableOpacity
        style={[styles.selectBtn, disabled && { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb' }]}
        onPress={() => { if (!disabled) setVisible(true); }}
        disabled={disabled}
      >
        <Text style={[styles.selectBtnText, disabled && { color: '#9ca3af' }]} numberOfLines={1}>
          {value}
        </Text>
        {!disabled && <Icon name="chevron-down" size={14} color="#9ca3af" />}
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity style={styles.dropdownOverlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={styles.dropdownBox}>
            <Text style={styles.dropdownTitle}>{label}</Text>
            <ScrollView>
              {options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.dropdownOption, value === opt && styles.dropdownOptionActive]}
                  onPress={() => { onSelect(opt); setVisible(false); }}
                >
                  <Text style={[styles.dropdownOptionText, value === opt && styles.dropdownOptionTextActive]}>
                    {opt}
                  </Text>
                  {value === opt && <Icon name="check" size={16} color="#2b753c" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

// ─── Blank item factory ───────────────────────────────────────────────────────
const makeItem = () => ({
  id: Date.now() + Math.random(),
  type:     'Shirt',
  category: 'Male',
  size:     'M',
  season:   'Summer',
  color:    'Black',
  quantity: '1',
});

// ─── Map structured DoneeRequestedItem → local item row ──────────────────────
// Backend fields: ItemType, Category, Season, Age (= size), Quantity
// This replaces the old string-parser — no regex needed.
const mapPrefilledItem = (backendItem) => {
  // ── ItemType: try exact match, fallback to raw value, then 'Other'
  const rawType = (backendItem.ItemType || '').trim();
  const matchedType =
    ITEM_TYPES.find(t => t.toLowerCase() === rawType.toLowerCase()) ||
    (rawType || 'Other');

  // ── Category
  const rawCat = (backendItem.Category || '').trim().toLowerCase();
  const matchedCategory = rawCat.includes('female') ? 'Female' : 'Male';

  // ── Season
  const rawSeason = (backendItem.Season || '').trim().toLowerCase();
  const matchedSeason =
    rawSeason.includes('winter')  ? 'Winter'     :
    rawSeason.includes('spring')  ? 'Spring'     :
    rawSeason.includes('monsoon') ? 'Monsoon'    :
    rawSeason.includes('summer')  ? 'Summer'     :
    'All-Season';

  // ── Size — backend stores it in the "Age" column
  const rawSize = (backendItem.Age || backendItem.Size || '').trim();
  const upperSize = rawSize.toUpperCase();
  let matchedSize = 'M';
  if (upperSize.includes('INFANT') || upperSize.includes('UP TO')) {
    matchedSize = 'Infants (up to 1y)';
  } else {
    matchedSize =
      SIZES.find(s => s.toUpperCase() === upperSize) ||
      SIZES.find(s => upperSize.startsWith(s.toUpperCase())) ||
      'M';
  }

  // ── Quantity
  const qty = Number(backendItem.Quantity) > 0 ? String(backendItem.Quantity) : '1';

  return {
    id: Date.now() + Math.random(),
    type:     matchedType,
    category: matchedCategory,
    size:     matchedSize,
    season:   matchedSeason,
    color:    'Black',
    quantity: qty,
  };
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
const ReqToWarehouse = () => {
  const navigation = useNavigation();
  const route      = useRoute();

  const [requestItems, setRequestItems] = useState([makeItem()]);
  const [comments, setComments]         = useState('');
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [submitted, setSubmitted]       = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [lastAssigned, setLastAssigned] = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  const isFromIncoming  = route.params?.isFromIncoming  || false;
  const doneeRequestId  = route.params?.doneeRequestId  || null;

  // ── Prefill from donee request ────────────────────────────────────────────
  useEffect(() => {
    const prefilledItems = route.params?.prefilledItems;
    if (prefilledItems && Array.isArray(prefilledItems) && prefilledItems.length > 0) {
      // Each item already has structured fields from the backend
      const mapped = prefilledItems.map(mapPrefilledItem);
      setRequestItems(mapped);
    }
    if (route.params?.comments) {
      setComments(route.params.comments);
    }
  }, [route.params?.prefilledItems, route.params?.comments]);

  // ── Sidebar menu ──────────────────────────────────────────────────────────
  const menuItems = [
    { icon: 'view-dashboard',         label: 'Dashboard',            screen: 'WarehouseDashboard' },
    { icon: 'bell-outline',           label: 'Incoming Requests',    screen: 'IncomingRequestsScreen' },
    { icon: 'clock-outline',          label: 'Requests in Process',  screen: 'RequestsInProcess' },
    { icon: 'package-variant-closed', label: 'Inventory',            screen: 'Inventory' },
    { icon: 'office-building',        label: 'Request to Warehouse', screen: 'ReqToWarehouse', active: true },
    { icon: 'bullhorn-outline',       label: 'Broadcast to Donor',   screen: 'BroadcastMessageToDonor' },
  ];

  const navigateTo = (screen) => { setIsMenuVisible(false); if (screen) navigation.navigate(screen); };

  // ── Item CRUD ─────────────────────────────────────────────────────────────
  const addItem    = () => setRequestItems(prev => [...prev, makeItem()]);
  const removeItem = (id) => {
    if (requestItems.length > 1) setRequestItems(prev => prev.filter(i => i.id !== id));
  };
  const updateItem = (id, field, val) =>
    setRequestItems(prev => prev.map(i => i.id === id ? { ...i, [field]: val } : i));

  const totalUnits = requestItems.reduce((s, i) => s + Number(i.quantity || 0), 0);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (!user) throw new Error('You are not logged in.');

      const requestingWarehouseId = user.WarehouseId || user.WareHouseId;
      if (!requestingWarehouseId) throw new Error('No warehouse linked to your account.');

      const formattedItems = requestItems.map(item => ({
        ItemType: item.type,
        Category: item.category,
        Size:     item.size,
        Season:   item.season,
        Color:    item.color,
        Quantity: Number(item.quantity),
      }));

      const response = await fetch(`${BASE_URL}/Api/Warehouse/WarehouseToWarehouseRequest`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          RequestingWarehouseId: requestingWarehouseId,
          Notes: comments,
          Items: formattedItems,
        }),
      });

      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { data = text; }

      if (!response.ok) {
        throw new Error(
          (typeof data === 'string' ? data : data?.Message || data?.message) ||
          'Failed to submit warehouse request'
        );
      }

      setResponseData(data);
      if (data?.fulfillingWarehouse) setLastAssigned(data.fulfillingWarehouse);
      setSubmitted(true);

      setTimeout(() => {
        setSubmitted(false);
        setResponseData(null);
        setRequestItems([makeItem()]);
        setComments('');
        navigation.setParams({ prefilledItems: null, isFromIncoming: false, comments: null });
      }, 4000);

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>

      {/* Sidebar Modal */}
      <Modal animationType="fade" transparent visible={isMenuVisible} onRequestClose={() => setIsMenuVisible(false)}>
        <View style={styles.modalOverlaySide}>
          <TouchableOpacity style={styles.drawerDismiss} activeOpacity={1} onPress={() => setIsMenuVisible(false)} />
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.logoText}>💚 Cloth The Poor</Text>
            </View>
            <ScrollView>
              {menuItems.map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.sideItem, item.active && styles.sideItemActive]}
                  onPress={() => navigateTo(item.screen)}
                >
                  <Icon name={item.icon} size={22} color={item.active ? '#2b753c' : '#64748B'} style={{ marginRight: 12 }} />
                  <Text style={[styles.sideLabel, item.active && styles.sideTextActive]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.logoutButton} onPress={() => navigation.replace('LoginScreen')}>
              <Icon name="logout" size={22} color="#ef4444" />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={submitted} transparent animationType="fade">
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successCircle}>
              <Icon name="check-circle-outline" size={56} color="#2b753c" />
            </View>
            <Text style={styles.successTitle}>Request Sent!</Text>
            <Text style={styles.successSub}>Your stock transfer request has been submitted successfully.</Text>
            {responseData && (
              <>
                <View style={styles.successInfoBox}>
                  <Text style={styles.successInfoLabel}>Fulfilling Warehouse</Text>
                  <Text style={styles.successInfoName}>
                    {responseData?.fulfillingWarehouse?.FulfillingWarehouseName ?? '—'}
                  </Text>
                  {responseData?.fulfillingWarehouse?.DistanceKm != null && (
                    <Text style={styles.successInfoDist}>
                      {responseData.fulfillingWarehouse.DistanceKm} km away
                    </Text>
                  )}
                </View>
                <View style={styles.successRefBox}>
                  <Text style={styles.successRefText}>
                    REQ-{responseData?.warehouseRequestId ?? '------'}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <ScrollView stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={styles.menuBtn}>
            <Icon name="menu" size={26} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Stock Request</Text>
            <Text style={styles.headerSub}>Inter-Warehouse Transfer</Text>
          </View>
          <View style={styles.unitsBadge}>
            <Text style={styles.unitsBadgeText}>{totalUnits} units</Text>
          </View>
        </View>

        <View style={styles.body}>

          {/* Prefill banner */}
          {isFromIncoming && doneeRequestId && (
            <View style={styles.prefilledBanner}>
              <Icon name="information" size={18} color="#b45309" style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.prefilledBannerTitle}>
                  Prefilled from Donee Request #{doneeRequestId}
                </Text>
                <Text style={styles.prefilledBannerSub}>
                  Items are locked to match requirements. Quantity can still be adjusted.
                </Text>
              </View>
            </View>
          )}

          {/* Last assigned warehouse */}
          {lastAssigned && (
            <View style={styles.assignedCard}>
              <View style={styles.assignedIconBox}>
                <Icon name="truck-fast" size={24} color="#10b981" />
              </View>
              <View style={styles.assignedTextWrap}>
                <Text style={styles.assignedTitle}>Last Network Match</Text>
                <Text style={styles.assignedName}>{lastAssigned.FulfillingWarehouseName || 'Central Hub'}</Text>
                {lastAssigned.DistanceKm != null && (
                  <Text style={styles.assignedDist}>{lastAssigned.DistanceKm} km away • Preparing for transit</Text>
                )}
              </View>
              <TouchableOpacity onPress={() => setLastAssigned(null)}>
                <Icon name="close" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          )}

          {/* Error banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Icon name="alert-circle-outline" size={18} color="#ef4444" />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.errorTitle}>Request Failed</Text>
                <Text style={styles.errorMsg}>{error}</Text>
              </View>
              <TouchableOpacity onPress={() => setError(null)}>
                <Icon name="close" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          )}

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { num: requestItems.length,                          label: 'Line Items' },
              { num: totalUnits,                                   label: 'Total Units' },
              { num: new Set(requestItems.map(i => i.type)).size, label: 'Item Types' },
            ].map(({ num, label }) => (
              <View key={label} style={styles.statCard}>
                <Text style={styles.statNum}>{num}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Items card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIconWrap}>
                <Icon name="package-variant-closed" size={17} color="#6b7280" />
              </View>
              <View>
                <Text style={styles.cardTitle}>Requested Items</Text>
                <Text style={styles.cardSub}>Specify type, size, and quantity</Text>
              </View>
            </View>

            {requestItems.map((item) => (
              <View key={item.id} style={styles.itemRow}>

                {/* Row 1: Type + Color */}
                <View style={styles.fieldsRow}>
                  <View style={{ flex: 2 }}>
                    <DropdownPicker
                      label="ITEM TYPE"
                      value={item.type}
                      options={ITEM_TYPES}
                      onSelect={(v) => updateItem(item.id, 'type', v)}
                      disabled={isFromIncoming}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <DropdownPicker
                      label="COLOR"
                      value={item.color}
                      options={COLORS}
                      onSelect={(v) => updateItem(item.id, 'color', v)}
                      disabled={false}
                    />
                  </View>
                </View>

                {/* Row 2: Category + Size + Season */}
                <View style={styles.fieldsRow}>
                  <DropdownPicker
                    label="CATEGORY"
                    value={item.category}
                    options={CATEGORIES}
                    onSelect={(v) => updateItem(item.id, 'category', v)}
                    disabled={isFromIncoming}
                  />
                  <DropdownPicker
                    label="SIZE"
                    value={item.size}
                    options={SIZES}
                    onSelect={(v) => updateItem(item.id, 'size', v)}
                    disabled={isFromIncoming}
                  />
                  <DropdownPicker
                    label="SEASON"
                    value={item.season}
                    options={SEASONS}
                    onSelect={(v) => updateItem(item.id, 'season', v)}
                    disabled={isFromIncoming}
                  />
                </View>

                {/* Row 3: Qty + Delete */}
                <View style={[styles.fieldsRow, { alignItems: 'flex-end' }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>QTY</Text>
                    {/* Quantity is always editable even when prefilled */}
                    <TextInput
                      style={styles.qtyInput}
                      keyboardType="numeric"
                      value={String(item.quantity)}
                      onChangeText={(v) => updateItem(item.id, 'quantity', v)}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => removeItem(item.id)}
                    disabled={requestItems.length === 1 || isFromIncoming}
                    style={[
                      styles.removeBtn,
                      (requestItems.length === 1 || isFromIncoming) && { opacity: 0.3 },
                    ]}
                  >
                    <Icon name="trash-can-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>

              </View>
            ))}
          </View>

          {/* Comments */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Additional Comments</Text>
            <Text style={styles.cardSub}>Optional notes for the fulfilling warehouse</Text>
            <TextInput
              style={styles.commentInput}
              multiline
              numberOfLines={4}
              placeholder="Example: Urgent winter stock required for Zone B..."
              placeholderTextColor="#9ca3af"
              value={comments}
              onChangeText={setComments}
              textAlignVertical="top"
            />
          </View>

          {/* Action bar */}
          <View style={styles.actionBar}>
            {!isFromIncoming ? (
              <TouchableOpacity style={styles.addRowBtn} onPress={addItem}>
                <Icon name="plus" size={16} color="#fff" />
                <Text style={styles.addRowText}>Add Row</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flex: 1 }} />
            )}

            <TouchableOpacity
              style={[styles.submitBtn, (loading || totalUnits === 0) && { opacity: 0.5 }]}
              onPress={handleSubmit}
              disabled={loading || totalUnits === 0}
            >
              {loading ? (
                <ActivityIndicator color="#1f2937" size="small" />
              ) : (
                <>
                  <Icon name="send" size={16} color="#1f2937" />
                  <Text style={styles.submitBtnText}>Send Request</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', marginTop: Platform.OS === 'android' ? 40 : 0 },

  header: { backgroundColor: '#2b753c', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  menuBtn: { padding: 4 },
  headerTextWrap: { flex: 1 },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: -0.3 },
  headerSub:   { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 2 },
  unitsBadge:  { backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  unitsBadgeText: { color: '#2b753c', fontSize: 12, fontWeight: '900' },

  body: { padding: 16, gap: 14 },

  // Prefill banner
  prefilledBanner: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fef3c7', borderRadius: 16, padding: 14 },
  prefilledBannerTitle: { fontSize: 13, fontWeight: '900', color: '#b45309' },
  prefilledBannerSub:   { fontSize: 11, fontWeight: '600', color: '#d97706', marginTop: 2 },

  // Error
  errorBanner: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca', borderRadius: 16, padding: 14 },
  errorTitle: { fontSize: 12, fontWeight: '900', color: '#b91c1c' },
  errorMsg:   { fontSize: 11, color: '#ef4444', fontWeight: '600', marginTop: 2 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: '#f3f4f6' },
  statNum:   { fontSize: 28, fontWeight: '900', color: '#111827', lineHeight: 32 },
  statLabel: { fontSize: 9, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },

  // Card
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#f3f4f6', gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIconWrap: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '900', color: '#111827' },
  cardSub:   { fontSize: 10, fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },

  // Item row
  itemRow: { backgroundColor: '#f9fafb', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6', padding: 12, gap: 10 },
  fieldsRow: { flexDirection: 'row', gap: 8 },

  // Inputs
  inputGroup: { flex: 1 },
  inputLabel: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  selectBtn: { height: 40, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  selectBtnText: { fontSize: 12, fontWeight: '700', color: '#1f2937', flex: 1, marginRight: 4 },
  qtyInput: { height: 40, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', textAlign: 'center', fontWeight: '900', fontSize: 14, color: '#111827' },
  removeBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca', alignItems: 'center', justifyContent: 'center' },

  // Dropdown modal
  dropdownOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  dropdownBox: { backgroundColor: '#fff', borderRadius: 20, padding: 16, width: '100%', maxHeight: 400 },
  dropdownTitle: { fontSize: 13, fontWeight: '900', color: '#111827', marginBottom: 12, textAlign: 'center' },
  dropdownOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 12, borderRadius: 10 },
  dropdownOptionActive: { backgroundColor: '#f0fdf4' },
  dropdownOptionText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  dropdownOptionTextActive: { color: '#2b753c', fontWeight: '800' },

  // Comment
  commentInput: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 14, padding: 12, fontSize: 13, fontWeight: '500', color: '#374151', minHeight: 90 },

  // Action bar
  actionBar: { backgroundColor: '#2b753c', borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, gap: 12, marginBottom: 20 },
  addRowBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#fff', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  addRowText: { color: '#fff', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12 },
  submitBtnText: { color: '#111827', fontSize: 13, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },

  // Success modal
  successOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  successCard: { backgroundColor: '#fff', borderRadius: 28, padding: 32, alignItems: 'center', width: '100%', maxWidth: 360 },
  successCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#f0fdf4', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  successTitle: { fontSize: 24, fontWeight: '900', color: '#111827', marginBottom: 8 },
  successSub:   { fontSize: 13, color: '#6b7280', fontWeight: '500', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  successInfoBox: { backgroundColor: '#f9fafb', borderRadius: 16, padding: 16, width: '100%', marginBottom: 12 },
  successInfoLabel: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 },
  successInfoName:  { fontSize: 15, fontWeight: '900', color: '#111827' },
  successInfoDist:  { fontSize: 11, color: '#9ca3af', fontWeight: '600', marginTop: 2 },
  successRefBox: { backgroundColor: '#f3f4f6', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 20 },
  successRefText: { fontSize: 11, fontWeight: '900', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 3 },

  // Assigned card
  assignedCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#bbf7d0', gap: 14 },
  assignedIconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#dcfce7', alignItems: 'center', justifyContent: 'center' },
  assignedTextWrap: { flex: 1 },
  assignedTitle: { fontSize: 10, fontWeight: '900', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1 },
  assignedName:  { fontSize: 15, fontWeight: '900', color: '#111827', marginTop: 2 },
  assignedDist:  { fontSize: 11, color: '#6b7280', fontWeight: '600', marginTop: 2 },

  // Sidebar
  modalOverlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row' },
  drawerDismiss:    { flex: 1 },
  sidebar:          { width: width * 0.75, backgroundColor: '#fff', padding: 20, paddingTop: 60 },
  sidebarHeader:    { marginBottom: 30 },
  logoText:         { fontSize: 22, fontWeight: '900', color: '#10B981' },
  sideItem:         { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10, borderRadius: 12, marginBottom: 4 },
  sideItemActive:   { backgroundColor: '#f0fdf4' },
  sideLabel:        { fontSize: 14, fontWeight: '600', color: '#64748B' },
  sideTextActive:   { color: '#2b753c', fontWeight: '800' },
  logoutButton:     { flexDirection: 'row', alignItems: 'center', padding: 15, borderTopWidth: 1, borderTopColor: '#f3f4f6', marginTop: 10 },
  logoutText:       { color: '#ef4444', fontWeight: '700', marginLeft: 10 },
});

export default ReqToWarehouse;