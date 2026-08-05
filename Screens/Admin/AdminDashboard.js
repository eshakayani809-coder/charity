// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   StatusBar,
//   Animated,
//   Dimensions,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
// } from 'react-native';
// import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import APIbase from '../../APIbase';


// const BASE_URL = `${APIbase.BASE_URL}/api/`; // ← replace
// const { width, height } = Dimensions.get('window');
// const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

// const generateWarehouseAuth = (name) => {
//   const cleanName = name.replace(/\s+/g, '').toLowerCase();
//   // Email: main@warehouse.com | Password: Main@Warehouse
//   const email = `${cleanName}@warehouse.com`;
//   const password = name.trim().charAt(0).toUpperCase() + name.trim().slice(1).replace(/\s+/g, '') + "@Warehouse";
  
//   return { email, password };
// };

// // ✅ Correct: Add 'const' before the name
// // ─── API ─────────────────────────────────────────────────────────────────────
// const api = {
//  getAllZones: async () => {
//   try {
//     const res = await fetch(`${BASE_URL}/Zones/GetAllZones`);
//     console.log("STATUS:", res.status);

//     const text = await res.text();
//     console.log("RAW RESPONSE:", text);

//     return JSON.parse(text);
//   } catch (err) {
//     console.log("API ERROR:", err);
//     throw err;
//   }
// },

//   createZone: body =>
//     fetch(`${BASE_URL}/Zones/CreateZone`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(body),
//     }).then(r => r.json()),

//   updateZone: (zoneId, body) =>
//     fetch(`${BASE_URL}/Zones/UpdateZone?zoneId=${zoneId}`, {
//       method: 'PUT',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(body),
//     }).then(r => r.json()),

//   // ✅ FIXED: use r.text() first — C# returns plain string on 400/404, not JSON
//   deleteZone: zoneId =>
//     fetch(`${BASE_URL}/Zones/DeleteZone?zoneId=${zoneId}`, {
//       method: 'DELETE',
//     }).then(async r => {
//       const text = await r.text(); // always read as text first
//       let data;
//       try {
//         data = JSON.parse(text); // try to parse as JSON
//       } catch {
//         data = text; // plain string (e.g. "Cannot delete zone. 2 warehouse(s) assigned.")
//       }
//       if (!r.ok) {
//         return {
//           success: false,
//           message: typeof data === 'string' ? data : (data?.message || JSON.stringify(data)),
//         };
//       }
//       // On success C# returns { success: true, message: "Zone deleted successfully." }
//       return typeof data === 'object' ? data : { success: true, message: data };
//     }),

//   // ✅ FIXED: validate response and surface errors clearly
//   getAllWarehouses: () =>
//     fetch(`${BASE_URL}/Warehouse/GetAllWarehouses`).then(async r => {
//       if (!r.ok) {
//         const text = await r.text();
//         throw new Error(`Failed to load warehouses: ${text}`);
//       }
//       return r.json();
//     }),

//   // ✅ FIXED: check r.ok and normalize error response
//   createWarehouse: body =>
//   fetch(`${BASE_URL}/Warehouse/CreateWarehouse`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(body),
//   }).then(async r => {
//     const text = await r.text();

//     let data;
//     try {
//       data = JSON.parse(text);
//     } catch {
//       data = { success: false, message: text };
//     }

//     if (!r.ok) {
//       return {
//         success: false,
//         message:
//           data?.message ||
//           data?.Message ||
//           'Failed to create warehouse.',
//       };
//     }

//     return data;
//   }),


//   updateWarehouse: (wareHouseId, body) =>
//     fetch(`${BASE_URL}/Warehouse/UpdateWarehouse?wareHouseId=${wareHouseId}`, {
//       method: 'PUT',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(body),
//     }).then(async r => {
//       const data = await r.json();
//       if (!r.ok) {
//         return {
//           success: false,
//           message: typeof data === 'string' ? data : JSON.stringify(data),
//         };
//       }
//       return data;
//     }),

//   deleteWarehouse: wareHouseId =>
//     fetch(`${BASE_URL}/Warehouse/DeleteWarehouse?wareHouseId=${wareHouseId}`, {
//       method: 'DELETE',
//     }).then(async r => {
//       const data = await r.json();
//       if (!r.ok) {
//         return {
//           success: false,
//           message: typeof data === 'string' ? data : JSON.stringify(data),
//         };
//       }
//       return data;
//     }),
// };

// // ─── GEOCODING (Nominatim / OpenStreetMap — no key needed) ───────────────────
// const geocodeSearch = async query => {
//   const url = `${NOMINATIM}?q=${encodeURIComponent(query)}&format=json&limit=5`;
//   const res = await fetch(url, {
//     headers: { 'Accept-Language': 'en', 'User-Agent': 'AdminDashboardApp/1.0' },
//   });
//   return res.json(); // [{lat, lon, display_name}, ...]
// };

// // ─── THEME ───────────────────────────────────────────────────────────────────
// const T = {
//   bg: '#0D0F14',
//   surface: '#161A23',
//   card: '#1E2330',
//   border: '#2A3040',
//   accent: '#4F8EF7',
//   accentSoft: '#1A2A4A',
//   teal: '#38C9B0',
//   tealSoft: '#112B26',
//   danger: '#F7567C',
//   dangerSoft: '#2A1220',
//   warning: '#F7C948',
//   text: '#EAEDF3',
//   textMuted: '#7A849A',
//   textDim: '#3E4759',
//   white: '#FFFFFF',
// };

// // ─── SMALL COMPONENTS ────────────────────────────────────────────────────────
// const Tag = ({ label, color = T.accent, bg }) => (
//   <View style={[S.tag, { backgroundColor: bg || T.accentSoft }]}>
//     <View style={[S.tagDot, { backgroundColor: color }]} />
//     <Text style={[S.tagText, { color }]}>{label}</Text>
//   </View>
// );

// const StatCard = ({ label, value, icon, color }) => (
//   <View style={[S.statCard, { borderLeftColor: color }]}>
//     <Text style={S.statIcon}>{icon}</Text>
//     <Text style={[S.statValue, { color }]}>{value}</Text>
//     <Text style={S.statLabel}>{label}</Text>
//   </View>
// );

// const EmptyState = ({ icon, title, subtitle }) => (
//   <View style={S.emptyState}>
//     <Text style={S.emptyIcon}>{icon}</Text>
//     <Text style={S.emptyTitle}>{title}</Text>
//     <Text style={S.emptySubtitle}>{subtitle}</Text>
//   </View>
// );

// // ─── ZONE PICKER (warehouse modal) ───────────────────────────────────────────
// const ZonePicker = ({ zones, selectedId, onSelect }) => (
//   <View style={S.pickerContainer}>
//     <Text style={S.inputLabel}>Assign Zone *</Text>
//     <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
//       {zones.map(z => {
//         const active = selectedId === z.ZoneId;
//         return (
//           <TouchableOpacity
//             key={z.ZoneId}
//             onPress={() => onSelect(z.ZoneId)}
//             style={[S.zoneChip, active && S.zoneChipActive]}>
//             <Text style={[S.zoneChipText, active && S.zoneChipTextActive]}>
//               📍 {z.ZoneName}
//             </Text>
//           </TouchableOpacity>
//         );
//       })}
//     </ScrollView>
//   </View>
// );

// // ─── MAP PICKER MODAL ────────────────────────────────────────────────────────
// const MapPickerModal = ({ visible, initialCoord, onConfirm, onClose }) => {
//   const [pin, setPin] = useState(
//     initialCoord || { latitude: 33.7294, longitude: 73.0931 }
//   );
//   const [region, setRegion] = useState({
//     latitude: initialCoord?.latitude ?? 33.7294,
//     longitude: initialCoord?.longitude ?? 73.0931,
//     latitudeDelta: 0.05,
//     longitudeDelta: 0.05,
//   });
//   const [searchQuery, setSearchQuery] = useState('');
//   const [suggestions, setSuggestions] = useState([]);
//   const [searching, setSearching] = useState(false);
//   const [showSuggestions, setShowSuggestions] = useState(false);

//   const mapRef = useRef(null);
//   const searchTimer = useRef(null);

//   useEffect(() => {
//     if (visible && initialCoord) {
//       const coord = {
//         latitude: initialCoord.latitude,
//         longitude: initialCoord.longitude,
//       };
//       setPin(coord);
//       setRegion({ ...coord, latitudeDelta: 0.05, longitudeDelta: 0.05 });
//     }
//   }, [visible, initialCoord]);

//   const handleSearchChange = useCallback(text => {
//     setSearchQuery(text);
//     setShowSuggestions(false);
//     if (searchTimer.current) clearTimeout(searchTimer.current);
//     if (!text.trim()) { setSuggestions([]); return; }
//     searchTimer.current = setTimeout(async () => {
//       setSearching(true);
//       try {
//         const results = await geocodeSearch(text);
//         setSuggestions(results || []);
//         setShowSuggestions(true);
//       } catch (_) {
//         setSuggestions([]);
//       } finally {
//         setSearching(false);
//       }
//     }, 600);
//   }, []);

//   const selectSuggestion = useCallback(item => {
//     const lat = parseFloat(item.lat);
//     const lng = parseFloat(item.lon);
//     const newRegion = {
//       latitude: lat,
//       longitude: lng,
//       latitudeDelta: 0.03,
//       longitudeDelta: 0.03,
//     };
//     setPin({ latitude: lat, longitude: lng });
//     setRegion(newRegion);
//     setSearchQuery(item.display_name);
//     setSuggestions([]);
//     setShowSuggestions(false);
//     mapRef.current?.animateToRegion(newRegion, 600);
//   }, []);

//   const handleMapPress = useCallback(e => {
//     setPin(e.nativeEvent.coordinate);
//     setShowSuggestions(false);
//   }, []);

//   const handleConfirm = useCallback(() => {
//     onConfirm({ latitude: pin.latitude, longitude: pin.longitude });
//   }, [pin, onConfirm]);

//   return (
//     <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
//       <View style={S.mapModal}>
//         <StatusBar barStyle="light-content" backgroundColor="#000" />

//         <MapView
//           ref={mapRef}
//           provider={PROVIDER_GOOGLE}
//           style={S.map}
//           region={region}
//           onPress={handleMapPress}
//           showsUserLocation
//           showsMyLocationButton={false}>
//           {pin && (
//             <Marker coordinate={pin} pinColor={T.accent} title="Zone Location" />
//           )}
//         </MapView>

//         {/* Top: back + search bar */}
//         <View style={S.mapTopOverlay}>
//           <TouchableOpacity onPress={onClose} style={S.mapBackBtn}>
//             <Text style={S.mapBackIcon}>←</Text>
//           </TouchableOpacity>
//           <View style={S.mapSearchWrap}>
//             <Text style={S.mapSearchIcon}>🔍</Text>
//             <TextInput
//               style={S.mapSearchInput}
//               value={searchQuery}
//               onChangeText={handleSearchChange}
//               placeholder="Search location…"
//               placeholderTextColor={T.textMuted}
//               returnKeyType="search"
//               onSubmitEditing={() => {
//                 if (suggestions.length > 0) selectSuggestion(suggestions[0]);
//               }}
//             />
//             {searching && (
//               <ActivityIndicator size="small" color={T.accent} style={{ marginRight: 10 }} />
//             )}
//             {searchQuery.length > 0 && !searching && (
//               <TouchableOpacity
//                 onPress={() => {
//                   setSearchQuery('');
//                   setSuggestions([]);
//                   setShowSuggestions(false);
//                 }}
//                 style={S.mapSearchClear}>
//                 <Text style={S.mapSearchClearText}>✕</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>

//         {/* Suggestions dropdown */}
//         {showSuggestions && suggestions.length > 0 && (
//           <View style={S.suggestionsBox}>
//             <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 240 }}>
//               {suggestions.map((item, idx) => (
//                 <TouchableOpacity
//                   key={idx}
//                   style={[S.suggestionItem, idx < suggestions.length - 1 && S.suggestionBorder]}
//                   onPress={() => selectSuggestion(item)}>
//                   <Text style={S.suggestionIcon}>📍</Text>
//                   <Text style={S.suggestionText} numberOfLines={2}>
//                     {item.display_name}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>
//         )}

//         {/* Hint label */}
//         <View pointerEvents="none" style={S.mapHintWrap}>
//           <Text style={S.mapHint}>Tap anywhere on the map to drop a pin</Text>
//         </View>

//         {/* Bottom confirm bar */}
//         <View style={S.mapBottomBar}>
//           {pin && (
//             <View style={S.mapCoordRow}>
//               <Text style={S.mapCoordLabel}>Pinned Location</Text>
//               <Text style={S.mapCoordValue}>
//                 {pin.latitude.toFixed(6)},{'  '}{pin.longitude.toFixed(6)}
//               </Text>
//             </View>
//           )}
//           <TouchableOpacity
//             onPress={handleConfirm}
//             style={[S.mapConfirmBtn, !pin && { opacity: 0.4 }]}
//             disabled={!pin}>
//             <Text style={S.mapConfirmText}>✓  Confirm Location</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// // ─── ZONE FORM MODAL ─────────────────────────────────────────────────────────
// const ZoneFormModal = ({
//   visible, title, values, onChange, onSubmit, onClose, loading, submitLabel,
// }) => {
//   const [mapVisible, setMapVisible] = useState(false);

//   const initialCoord =
//     values.Latitude && values.Longitude
//       ? { latitude: parseFloat(values.Latitude), longitude: parseFloat(values.Longitude) }
//       : null;

//   const handleMapConfirm = useCallback(
//     coord => {
//       onChange('Latitude', String(coord.latitude.toFixed(6)));
//       onChange('Longitude', String(coord.longitude.toFixed(6)));
//       setMapVisible(false);
//     },
//     [onChange]
//   );

//   const hasPinned = !!(values.Latitude && values.Longitude);

//   return (
//     <>
//       <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
//         <KeyboardAvoidingView
//           style={S.modalOverlay}
//           behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//           <View style={S.modalSheet}>
//             {/* Header */}
//             <View style={S.modalHeader}>
//               <Text style={S.modalTitle}>{title}</Text>
//               <TouchableOpacity onPress={onClose} style={S.modalClose}>
//                 <Text style={S.modalCloseText}>✕</Text>
//               </TouchableOpacity>
//             </View>

//             <ScrollView showsVerticalScrollIndicator={false}>
//               {/* Zone Name */}
//               <View style={S.inputGroup}>
//                 <Text style={S.inputLabel}>Zone Name *</Text>
//                 <TextInput
//                   style={S.input}
//                   value={values.ZoneName}
//                   onChangeText={v => onChange('ZoneName', v)}
//                   placeholder="e.g. North District"
//                   placeholderTextColor={T.textDim}
//                 />
//               </View>

//               {/* Map pick button */}
//               <View style={S.inputGroup}>
//                 <Text style={S.inputLabel}>Location *</Text>
//                 <TouchableOpacity
//                   style={[S.mapPickBtn, hasPinned && S.mapPickBtnActive]}
//                   onPress={() => setMapVisible(true)}
//                   activeOpacity={0.8}>
//                   <Text style={S.mapPickBtnIcon}>{hasPinned ? '📍' : '🗺️'}</Text>
//                   <View style={{ flex: 1 }}>
//                     {hasPinned ? (
//                       <>
//                         <Text style={[S.mapPickBtnLabel, { color: T.accent }]}>
//                           Location Pinned
//                         </Text>
//                         <Text style={S.mapPickBtnCoord}>
//                           {parseFloat(values.Latitude).toFixed(5)},{'  '}
//                           {parseFloat(values.Longitude).toFixed(5)}
//                         </Text>
//                       </>
//                     ) : (
//                       <Text style={S.mapPickBtnLabel}>Tap to pick on map</Text>
//                     )}
//                   </View>
//                   <Text style={S.mapPickBtnArrow}>›</Text>
//                 </TouchableOpacity>
//               </View>

//               {/* Manual lat/lng override */}
//               <View style={S.latLngRow}>
//                 <View style={[S.inputGroup, { flex: 1, marginRight: 8 }]}>
//                   <Text style={S.inputLabel}>Latitude</Text>
//                   <TextInput
//                     style={S.input}
//                     value={values.Latitude}
//                     onChangeText={v => onChange('Latitude', v)}
//                     placeholder="33.7294"
//                     placeholderTextColor={T.textDim}
//                     keyboardType="decimal-pad"
//                   />
//                 </View>
//                 <View style={[S.inputGroup, { flex: 1 }]}>
//                   <Text style={S.inputLabel}>Longitude</Text>
//                   <TextInput
//                     style={S.input}
//                     value={values.Longitude}
//                     onChangeText={v => onChange('Longitude', v)}
//                     placeholder="73.0931"
//                     placeholderTextColor={T.textDim}
//                     keyboardType="decimal-pad"
//                   />
//                 </View>
//               </View>
//             </ScrollView>

//             {/* Footer */}
//             <View style={S.modalFooter}>
//               <TouchableOpacity onPress={onClose} style={S.btnCancel}>
//                 <Text style={S.btnCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={onSubmit}
//                 style={[S.btnSubmit, loading && { opacity: 0.6 }]}
//                 disabled={loading}>
//                 {loading
//                   ? <ActivityIndicator color={T.white} size="small" />
//                   : <Text style={S.btnSubmitText}>{submitLabel}</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </KeyboardAvoidingView>
//       </Modal>

//       <MapPickerModal
//         visible={mapVisible}
//         initialCoord={initialCoord}
//         onConfirm={handleMapConfirm}
//         onClose={() => setMapVisible(false)}
//       />
//     </>
//   );
// };

// // ─── WAREHOUSE FORM MODAL ─────────────────────────────────────────────────────
// const WarehouseFormModal = ({
//   visible, title, values, onChange, onSubmit,
//   onClose, loading, submitLabel, zones, selectedZoneId, onZoneSelect,
// }) => (
//   <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
//     <KeyboardAvoidingView
//       style={S.modalOverlay}
//       behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//       <View style={S.modalSheet}>
//         <View style={S.modalHeader}>
//           <Text style={S.modalTitle}>{title}</Text>
//           <TouchableOpacity onPress={onClose} style={S.modalClose}>
//             <Text style={S.modalCloseText}>✕</Text>
//           </TouchableOpacity>
//         </View>
//         <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
//           <View style={S.inputGroup}>
//             <Text style={S.inputLabel}>Warehouse Name *</Text>
//             <TextInput
//               style={S.input}
//               value={values.WareHouseName}
//               onChangeText={v => onChange('WareHouseName', v)}
//               placeholder="e.g. Main Storage"
//               placeholderTextColor={T.textDim}
//             />
//           </View>
//           <ZonePicker zones={zones} selectedId={selectedZoneId} onSelect={onZoneSelect} />
//         </ScrollView>
//         <View style={S.modalFooter}>
//           <TouchableOpacity onPress={onClose} style={S.btnCancel}>
//             <Text style={S.btnCancelText}>Cancel</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             onPress={onSubmit}
//             style={[S.btnSubmit, loading && { opacity: 0.6 }]}
//             disabled={loading}>
//             {loading
//               ? <ActivityIndicator color={T.white} size="small" />
//               : <Text style={S.btnSubmitText}>{submitLabel}</Text>}
//           </TouchableOpacity>
//         </View>
//       </View>
//     </KeyboardAvoidingView>
//   </Modal>
// );

// // ─── ZONE CARD ────────────────────────────────────────────────────────────────
// const ZoneCard = ({ item, onEdit, onDelete }) => (
//   <View style={S.card}>
//     <View style={S.cardLeft}>
//       <View style={S.cardIconWrap}>
//         <Text style={S.cardIcon}>🗺️</Text>
//       </View>
//       <View style={{ flex: 1 }}>
//         <Text style={S.cardTitle}>{item.ZoneName}</Text>
//         <Text style={S.cardSub}>
//           {item.Latitude != null ? Number(item.Latitude).toFixed(5) : '—'},{'  '}
//           {item.Longitude != null ? Number(item.Longitude).toFixed(5) : '—'}
//         </Text>
//         <Tag
//           label={`${item.WarehouseCount} warehouse${item.WarehouseCount !== 1 ? 's' : ''}`}
//           color={item.WarehouseCount > 0 ? T.teal : T.textMuted}
//           bg={item.WarehouseCount > 0 ? T.tealSoft : T.surface}
//         />
//       </View>
//     </View>
//     <View style={S.cardActions}>
//       <TouchableOpacity onPress={() => onEdit(item)} style={S.actionBtn}>
//         <Text style={S.actionEdit}>✏️</Text>
//       </TouchableOpacity>
//       <TouchableOpacity onPress={() => onDelete(item)} style={S.actionBtn}>
//         <Text style={S.actionDelete}>🗑️</Text>
//       </TouchableOpacity>
//     </View>
//   </View>
// );

// // ─── WAREHOUSE CARD ───────────────────────────────────────────────────────────
// const WarehouseCard = ({ item, onEdit, onDelete }) => (
//   <View style={S.card}>
//     <View style={S.cardLeft}>
//       <View style={[S.cardIconWrap, { backgroundColor: '#1A2A1A' }]}>
//         <Text style={S.cardIcon}>🏭</Text>
//       </View>
//       <View style={{ flex: 1 }}>
//         <Text style={S.cardTitle}>{item.WareHouseName}</Text>
//         <Text style={S.cardSub}>
//           Created {new Date(item.CreatedAt).toLocaleDateString()}
//         </Text>
//         {item.ZoneName
//           ? <Tag label={`📍 ${item.ZoneName}`} color={T.accent} bg={T.accentSoft} />
//           : <Tag label="No Zone Assigned" color={T.warning} bg="#221E10" />}
//       </View>
//     </View>
//     <View style={S.cardActions}>
//       <TouchableOpacity onPress={() => onEdit(item)} style={S.actionBtn}>
//         <Text style={S.actionEdit}>✏️</Text>
//       </TouchableOpacity>
//       <TouchableOpacity onPress={() => onDelete(item)} style={S.actionBtn}>
//         <Text style={S.actionDelete}>🗑️</Text>
//       </TouchableOpacity>
//     </View>
//   </View>
// );

// // ─── MAIN SCREEN ─────────────────────────────────────────────────────────────
// export default function AdminDashboard({ navigation }) {
//   const [tab, setTab] = useState('zones');
//   const [zones, setZones] = useState([]);
//   const [warehouses, setWarehouses] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [zoneModal, setZoneModal] = useState(false);
//   const [warehouseModal, setWarehouseModal] = useState(false);
//   const [editingZone, setEditingZone] = useState(null);
//   const [editingWarehouse, setEditingWarehouse] = useState(null);
//   const [zoneForm, setZoneForm] = useState({ ZoneName: '', Latitude: '', Longitude: '' });
//   const [whForm, setWhForm] = useState({ WareHouseName: '' });
//   const [selectedZoneId, setSelectedZoneId] = useState(null);
//   const [submitting, setSubmitting] = useState(false);

//   const tabAnim = useRef(new Animated.Value(0)).current;

//   const loadAll = useCallback(async () => {
//     setLoading(true);
//     try {
//       const [z, w] = await Promise.all([
//         api.getAllZones(),
//         api.getAllWarehouses(),
//       ]);
//       setZones(Array.isArray(z) ? z : []);
//       setWarehouses(Array.isArray(w) ? w : []);
//     } catch (e) {
//       Alert.alert('Network Error', e.message);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => { loadAll(); }, [loadAll]);

//   useEffect(() => {
//     Animated.spring(tabAnim, {
//       toValue: tab === 'zones' ? 0 : 1,
//       useNativeDriver: true,
//       tension: 80,
//       friction: 10,
//     }).start();
//   }, [tab, tabAnim]);

//   // ── Zone CRUD ──
//   const openAddZone = useCallback(() => {
//     setEditingZone(null);
//     setZoneForm({ ZoneName: '', Latitude: '', Longitude: '' });
//     setZoneModal(true);
//   }, []);

//   const openEditZone = useCallback(zone => {
//     setEditingZone(zone);
//     setZoneForm({
//       ZoneName: zone.ZoneName,
//       Latitude: zone.Latitude != null ? String(zone.Latitude) : '',
//       Longitude: zone.Longitude != null ? String(zone.Longitude) : '',
//     });
//     setZoneModal(true);
//   }, []);

//   const submitZone = useCallback(async () => {
//     if (!zoneForm.ZoneName.trim()) {
//       Alert.alert('Validation', 'Zone name is required.');
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const body = {
//         ZoneName: zoneForm.ZoneName.trim(),
//         Latitude: zoneForm.Latitude ? parseFloat(zoneForm.Latitude) : null,
//         Longitude: zoneForm.Longitude ? parseFloat(zoneForm.Longitude) : null,
//       };
//       let result;
//       if (editingZone) {
//         result = await api.updateZone(editingZone.ZoneId, body);
//       } else {
//         result = await api.createZone(body);
//       }

//       if (result?.success === false) {
//         Alert.alert('Error', result.message || 'Operation failed.');
//         return;
//       }

//       setZoneModal(false);
//       await loadAll();

//       // ✅ Show success message
//       Alert.alert(
//         editingZone ? '✅ Zone Updated' : '✅ Zone Created',
//         result?.message || `Zone "${body.ZoneName}" saved successfully.`
//       );
//     } catch (e) {
//       Alert.alert('Error', e.message);
//     } finally {
//       setSubmitting(false);
//     }
//   }, [zoneForm, editingZone, loadAll]);

//   // ✅ FIXED: unassign all warehouses first, then delete zone (assigned or not)
//   const confirmDeleteZone = useCallback(zone => {
//     const hasWarehouses = zone.WarehouseCount > 0;
//     const message = hasWarehouses
//       ? `"${zone.ZoneName}" has ${zone.WarehouseCount} warehouse(s) assigned.\n\nDeleting this zone will unassign all its warehouses. Continue?`
//       : `Are you sure you want to delete "${zone.ZoneName}"?`;

//     Alert.alert('Delete Zone', message, [
//       { text: 'Cancel', style: 'cancel' },
//       {
//         text: 'Delete',
//         style: 'destructive',
//         onPress: async () => {
//           try {
//             // Step 1: unassign all warehouses belonging to this zone
//             if (hasWarehouses) {
//               const assigned = warehouses.filter(w => w.ZoneId === zone.ZoneId);
//               await Promise.all(
//                 assigned.map(wh =>
//                   api.updateWarehouse(wh.WareHouseId, {
//                     WareHouseName: wh.WareHouseName,
//                     ZoneId: null,
//                   })
//                 )
//               );
//             }
//             // Step 2: delete the zone — no warehouses blocking it now
//             const result = await api.deleteZone(zone.ZoneId);
//             if (result?.success) {
//               Alert.alert('✅ Deleted', result.message || 'Zone deleted successfully.');
//               await loadAll();
//             } else {
//               Alert.alert('Cannot Delete Zone', result?.message || 'Unknown error.');
//             }
//           } catch (e) {
//             Alert.alert('Error', e.message);
//           }
//         },
//       },
//     ]);
//   }, [loadAll, warehouses]);

//   // ── Warehouse CRUD ──
//   const openAddWarehouse = useCallback(() => {
//     setEditingWarehouse(null);
//     setWhForm({ WareHouseName: '' });
//     setSelectedZoneId(null);
//     setWarehouseModal(true);
//   }, []);

//   const openEditWarehouse = useCallback(wh => {
//     setEditingWarehouse(wh);
//     setWhForm({ WareHouseName: wh.WareHouseName });
//     setSelectedZoneId(wh.ZoneId ?? null);
//     setWarehouseModal(true);
//   }, []);

//   // ✅ FIXED: show success message after create/update
// // FRONTEND (React Native) - Replace submitWarehouse function

// // ONLY replace your submitWarehouse function with this code.
// // Do NOT change styling, components, UI, modal, or anything else.

// const submitWarehouse = useCallback(async () => {
//   if (!whForm.WareHouseName?.trim()) {
//     Alert.alert('Validation', 'Warehouse name is required.');
//     return;
//   }
//   if (!selectedZoneId) {
//     Alert.alert('Validation', 'Please select a zone to assign.');
//     return;
//   }

//   setSubmitting(true);

//   try {
//     const body = {
//       WareHouseName: whForm.WareHouseName.trim(),
//       ZoneId: selectedZoneId,
//     };

//     const result = await api.createWarehouse(body);

//     if (result.success) {
//       Alert.alert(
//         '✅ Success',
//         `Warehouse Created Successfully\n\nID: ${result.wareHouseId}\nName: ${result.wareHouseName}\nZone: ${result.zoneName || 'Assigned'}`
//       );

//       setWarehouseModal(false);
//       setWhForm({ WareHouseName: '' });
//       setSelectedZoneId(null);

//       await loadAll();
//     } else {
//       Alert.alert(
//         'Error',
//         result.message || result.Message || 'Failed to create warehouse.'
//       );
//     }

//   } catch (error) {
//     Alert.alert('Error', error.message);
//   } finally {
//     setSubmitting(false);
//   }
// }, [whForm, selectedZoneId, loadAll]);
//   // ✅ FIXED: read API response for delete warehouse too
//   const confirmDeleteWarehouse = useCallback(wh => {
//     Alert.alert(
//       'Delete Warehouse',
//       `Are you sure you want to delete "${wh.WareHouseName}"?`,
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Delete',
//           style: 'destructive',
//           onPress: async () => {
//             try {
//               const result = await api.deleteWarehouse(wh.WareHouseId);
//               if (result?.success) {
//                 Alert.alert('✅ Deleted', result.message || 'Warehouse deleted successfully.');
//                 await loadAll();
//               } else {
//                 const msg =
//                   typeof result === 'string'
//                     ? result
//                     : result?.message || 'Cannot delete this warehouse.';
//                 Alert.alert('Cannot Delete Warehouse', msg);
//               }
//             } catch (e) {
//               Alert.alert('Error', e.message);
//             }
//           },
//         },
//       ]
//     );
//   }, [loadAll]);

//   const tabUnderlineX = tabAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: [0, (width - 40) / 2],
//   });

//   return (
//     <View style={S.root}>
//       <StatusBar barStyle="light-content" backgroundColor={T.bg} />

//       {/* Header */}
//       <View style={S.header}>
//         <View style={{ flex: 1 }}>
//           <Text style={S.headerSub}>Admin Panel</Text>
//           <Text style={S.headerTitle}>Zone & Warehouse</Text>
//         </View>
//         <View style={S.headerActions}>
//           <TouchableOpacity
//             onPress={() => { setRefreshing(true); loadAll(); }}
//             style={S.refreshBtn}>
//             <Text style={S.refreshIcon}>↻</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             onPress={() => {
//               Alert.alert('Logout', 'Are you sure you want to logout?', [
//                 { text: 'Cancel', style: 'cancel' },
//                 {
//                   text: 'Logout',
//                   style: 'destructive',
//                   onPress: () => navigation.navigate('LoginScreen'),
//                 },
//               ]);
//             }}
//             style={S.logoutBtn}>
//             <Text style={S.logoutIcon}>🚪</Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Stats */}
//       <View style={S.statsRow}>
//         <StatCard icon="🗺️" label="Total Zones" value={zones.length} color={T.accent} />
//         <StatCard icon="🏭" label="Warehouses" value={warehouses.length} color={T.teal} />
//         <StatCard
//           icon="🔗"
//           label="Assigned"
//           value={warehouses.filter(w => w.ZoneId).length}
//           color={T.warning}
//         />
//       </View>

//       {/* Tabs */}
//       <View style={S.tabBar}>
//         <TouchableOpacity style={S.tabBtn} onPress={() => setTab('zones')}>
//           <Text style={[S.tabText, tab === 'zones' && S.tabTextActive]}>🗺️  Zones</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={S.tabBtn} onPress={() => setTab('warehouses')}>
//           <Text style={[S.tabText, tab === 'warehouses' && S.tabTextActive]}>
//             🏭  Warehouses
//           </Text>
//         </TouchableOpacity>
//         <Animated.View
//           style={[S.tabUnderline, { transform: [{ translateX: tabUnderlineX }] }]}
//         />
//       </View>

//       {/* List */}
//       {loading ? (
//         <View style={S.loadingWrap}>
//           <ActivityIndicator color={T.accent} size="large" />
//           <Text style={S.loadingText}>Loading data…</Text>
//         </View>
//       ) : tab === 'zones' ? (
//         <FlatList
//           data={zones}
//           keyExtractor={item => String(item.ZoneId)}
//           renderItem={({ item }) => (
//             <ZoneCard item={item} onEdit={openEditZone} onDelete={confirmDeleteZone} />
//           )}
//           contentContainerStyle={S.listContent}
//           onRefresh={() => { setRefreshing(true); loadAll(); }}
//           refreshing={refreshing}
//           ListEmptyComponent={
//             <EmptyState icon="🗺️" title="No Zones Yet" subtitle="Tap + to add your first zone" />
//           }
//         />
//       ) : (
//         <FlatList
//           data={warehouses}
//           keyExtractor={item => String(item.WareHouseId)}
//           renderItem={({ item }) => (
//             <WarehouseCard
//               item={item}
//               onEdit={openEditWarehouse}
//               onDelete={confirmDeleteWarehouse}
//             />
//           )}
//           contentContainerStyle={S.listContent}
//           onRefresh={() => { setRefreshing(true); loadAll(); }}
//           refreshing={refreshing}
//           ListEmptyComponent={
//             <EmptyState
//               icon="🏭"
//               title="No Warehouses Yet"
//               subtitle="Tap + to add your first warehouse"
//             />
//           }
//         />
//       )}

//       {/* FAB */}
//       <TouchableOpacity
//         style={S.fab}
//         onPress={tab === 'zones' ? openAddZone : openAddWarehouse}
//         activeOpacity={0.85}>
//         <Text style={S.fabIcon}>＋</Text>
//         <Text style={S.fabLabel}>Add {tab === 'zones' ? 'Zone' : 'Warehouse'}</Text>
//       </TouchableOpacity>

//       {/* Zone Form (contains its own MapPickerModal) */}
//       <ZoneFormModal
//         visible={zoneModal}
//         title={editingZone ? '✏️ Edit Zone' : '➕ New Zone'}
//         values={zoneForm}
//         onChange={(key, val) => setZoneForm(prev => ({ ...prev, [key]: val }))}
//         onSubmit={submitZone}
//         onClose={() => setZoneModal(false)}
//         loading={submitting}
//         submitLabel={editingZone ? 'Update Zone' : 'Create Zone'}
//       />

//       {/* Warehouse Form */}
//      <>
//   {/* Add Button */}
//  <TouchableOpacity 
//   style={S.addButton} 
//   onPress={() => {
//     setEditingWarehouse(null);
//     setWhForm({ WareHouseName: '', Location: '' }); // Form clear
//     setWarehouseModal(true); // Modal open
//   }}
// >
//   <Text style={S.buttonText}>+ Add New Warehouse</Text>
// </TouchableOpacity>
//   {/* Warehouse Modal */}
//   <WarehouseFormModal
//     visible={warehouseModal}
//     title={editingWarehouse ? '✏️ Edit Warehouse' : '➕ New Warehouse'}
//     values={whForm}
//     onChange={(key, val) => setWhForm(prev => ({ ...prev, [key]: val }))}
//     onSubmit={submitWarehouse}
//     onClose={() => setWarehouseModal(false)}
//     loading={submitting}
//     submitLabel={editingWarehouse ? 'Update' : 'Create'}
//     zones={zones}
//     selectedZoneId={selectedZoneId}
//     onZoneSelect={setSelectedZoneId}
//   />
// </>
//     </View>
//   );
// }

// // ─── STYLES ──────────────────────────────────────────────────────────────────
// const S = StyleSheet.create({
//   root: { flex: 1, backgroundColor: T.bg },

//   // Header
//   header: {
//     flexDirection: 'row',
//     marginTop:40,
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingTop: Platform.OS === 'ios' ? 56 : 36,
//     paddingBottom: 16,
//     backgroundColor: T.surface,
//     borderBottomWidth: 1,
//     borderBottomColor: T.border,
    
//   },
//   headerSub: {
//     fontSize: 11, fontWeight: '600', color: T.accent,
//     letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2,
//   },
//   headerTitle: { fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5 },
//   refreshBtn: {
//     width: 40, height: 40, borderRadius: 20,
//     backgroundColor: T.card, alignItems: 'center', justifyContent: 'center',
//     borderWidth: 1, borderColor: T.border,
//   },
//   refreshIcon: { fontSize: 20, color: T.accent, fontWeight: '700' },

//   // Stats
//   statsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
//   statCard: {
//     flex: 1, backgroundColor: T.card, borderRadius: 12,
//     padding: 12, borderLeftWidth: 3, alignItems: 'flex-start',
//   },
//   statIcon: { fontSize: 18, marginBottom: 4 },
//   statValue: { fontSize: 22, fontWeight: '800', letterSpacing: -1 },
//   statLabel: { fontSize: 11, color: T.textMuted, marginTop: 2 },

//   // Tabs
//   tabBar: {
//     flexDirection: 'row', marginHorizontal: 16,
//     backgroundColor: T.card, borderRadius: 12,
//     padding: 4, marginBottom: 12, position: 'relative',
//   },
//   tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
//   tabText: { fontSize: 13, fontWeight: '600', color: T.textMuted },
//   tabTextActive: { color: T.text },
//   tabUnderline: {
//     position: 'absolute', bottom: 4, left: 4,
//     width: (width - 40) / 2, height: 3,
//     backgroundColor: T.accent, borderRadius: 2,
//   },

//   // List
//   listContent: { paddingHorizontal: 16, paddingBottom: 100 },

//   // Card
//   card: {
//     backgroundColor: T.card, borderRadius: 14, padding: 14, marginBottom: 10,
//     flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
//     borderWidth: 1, borderColor: T.border,
//   },
//   cardLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1, gap: 12 },
//   cardIconWrap: {
//     width: 44, height: 44, borderRadius: 12,
//     backgroundColor: T.accentSoft, alignItems: 'center', justifyContent: 'center', marginTop: 2,
//   },
//   cardIcon: { fontSize: 20 },
//   cardTitle: { fontSize: 15, fontWeight: '700', color: T.text, marginBottom: 3 },
//   cardSub: { fontSize: 12, color: T.textMuted, marginBottom: 6 },
//   cardActions: { flexDirection: 'column', gap: 6, marginLeft: 8 },
//   actionBtn: {
//     width: 34, height: 34, borderRadius: 8,
//     backgroundColor: T.surface, alignItems: 'center', justifyContent: 'center',
//     borderWidth: 1, borderColor: T.border,
//   },
//   actionEdit: { fontSize: 15 },
//   actionDelete: { fontSize: 15 },

//   // Tag
//   tag: {
//     flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
//     paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, gap: 5,
//   },
//   tagDot: { width: 6, height: 6, borderRadius: 3 },
//   tagText: { fontSize: 11, fontWeight: '600' },

//   // FAB
//   fab: {
//     position: 'absolute', bottom: 28, right: 20,
//     backgroundColor: T.accent, flexDirection: 'row', alignItems: 'center',
//     paddingHorizontal: 20, paddingVertical: 14, borderRadius: 30,
//     shadowColor: T.accent, shadowOpacity: 0.5, shadowRadius: 12,
//     shadowOffset: { width: 0, height: 4 }, elevation: 8, gap: 8,
//   },
//   fabIcon: { fontSize: 20, color: T.white, fontWeight: '700' },
//   fabLabel: { fontSize: 14, fontWeight: '700', color: T.white },

//   // Modal
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
//   modalSheet: {
//     backgroundColor: T.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
//     paddingHorizontal: 20, paddingTop: 20,
//     paddingBottom: Platform.OS === 'ios' ? 36 : 24,
//     borderTopWidth: 1, borderTopColor: T.border,
//   },
//   modalHeader: {
//     flexDirection: 'row', justifyContent: 'space-between',
//     alignItems: 'center', marginBottom: 20,
//   },
//   modalTitle: { fontSize: 18, fontWeight: '800', color: T.text, letterSpacing: -0.3 },
//   modalClose: {
//     width: 30, height: 30, borderRadius: 15,
//     backgroundColor: T.card, alignItems: 'center', justifyContent: 'center',
//   },
//   modalCloseText: { color: T.textMuted, fontSize: 13, fontWeight: '700' },

//   // Inputs
//   inputGroup: { marginBottom: 14 },
//   inputLabel: {
//     fontSize: 12, fontWeight: '600', color: T.textMuted,
//     marginBottom: 6, letterSpacing: 0.5, textTransform: 'uppercase',
//   },
//   input: {
//     backgroundColor: T.card, borderRadius: 10,
//     paddingHorizontal: 14, paddingVertical: 12,
//     fontSize: 15, color: T.text, borderWidth: 1, borderColor: T.border,
//   },
//   latLngRow: { flexDirection: 'row' },

//   // Map pick button (inside zone form modal)
//   mapPickBtn: {
//     flexDirection: 'row', alignItems: 'center',
//     backgroundColor: T.card, borderRadius: 12,
//     borderWidth: 1, borderColor: T.border,
//     paddingHorizontal: 14, paddingVertical: 14, gap: 10,
//   },
//   mapPickBtnActive: { borderColor: T.accent, backgroundColor: T.accentSoft },
//   mapPickBtnIcon: { fontSize: 22 },
//   mapPickBtnLabel: { fontSize: 14, fontWeight: '600', color: T.textMuted },
//   mapPickBtnCoord: { fontSize: 12, color: T.textMuted, marginTop: 2 },
//   mapPickBtnArrow: { fontSize: 20, color: T.textMuted },

//   // Zone Picker (warehouse)
//   pickerContainer: { marginBottom: 16 },
//   zoneChip: {
//     paddingHorizontal: 14, paddingVertical: 8, backgroundColor: T.card,
//     borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: T.border,
//   },
  

//   zoneChipActive: { backgroundColor: T.accentSoft, borderColor: T.accent },
//   zoneChipText: { fontSize: 13, color: T.textMuted, fontWeight: '600' },
//   zoneChipTextActive: { color: T.accent },

//   // Modal footer
//   modalFooter: { flexDirection: 'row', gap: 10, marginTop: 16 },
//   btnCancel: {
//     flex: 1, paddingVertical: 14, borderRadius: 12,
//     backgroundColor: T.card, alignItems: 'center',
//     borderWidth: 1, borderColor: T.border,
//   },
//   btnCancelText: { fontSize: 14, fontWeight: '700', color: T.textMuted },
//   btnSubmit: {
//     flex: 2, paddingVertical: 14, borderRadius: 12,
//     backgroundColor: T.accent, alignItems: 'center',
//   },
//   btnSubmitText: { fontSize: 14, fontWeight: '800', color: T.white },

//   // Loading / Empty
//   loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
//   loadingText: { color: T.textMuted, fontSize: 14 },
//   emptyState: { alignItems: 'center', paddingVertical: 60, gap: 8 },
//   emptyIcon: { fontSize: 48 },
//   emptyTitle: { fontSize: 17, fontWeight: '700', color: T.text },
//   emptySubtitle: { fontSize: 13, color: T.textMuted },

//   // ── MAP MODAL ────────────────────────────────────────────────────────────
//   mapModal: { flex: 1, backgroundColor: '#000' },
//   map: { width, height },

//   mapTopOverlay: {
//     position: 'absolute',
//     top: Platform.OS === 'ios' ? 56 : 36,
//     left: 12, right: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//     zIndex: 10,
//   },
//   mapBackBtn: {
//     width: 44, height: 44, borderRadius: 22,
//     backgroundColor: 'rgba(13,15,20,0.92)',
//     alignItems: 'center', justifyContent: 'center',
//     borderWidth: 1, borderColor: T.border,
//   },
//   mapBackIcon: { fontSize: 20, color: T.text, fontWeight: '700' },
//   mapSearchWrap: {
//     flex: 1, flexDirection: 'row', alignItems: 'center',
//     backgroundColor: 'rgba(13,15,20,0.95)',
//     borderRadius: 14, borderWidth: 1, borderColor: T.border,
//     paddingHorizontal: 12, height: 46,
//   },
//   mapSearchIcon: { fontSize: 16, marginRight: 8 },
//   mapSearchInput: { flex: 1, fontSize: 14, color: T.text, paddingVertical: 0 },
//   mapSearchClear: { paddingLeft: 8, paddingRight: 4 },
//   mapSearchClearText: { color: T.textMuted, fontSize: 13, fontWeight: '700' },

//   suggestionsBox: {
//     position: 'absolute',
//     top: Platform.OS === 'ios' ? 112 : 92,
//     left: 66, right: 12,
//     backgroundColor: 'rgba(22,26,35,0.98)',
//     borderRadius: 14, borderWidth: 1, borderColor: T.border,
//     zIndex: 20, overflow: 'hidden',
//   },
//   suggestionItem: {
//     flexDirection: 'row', alignItems: 'flex-start',
//     paddingHorizontal: 14, paddingVertical: 12, gap: 10,
//   },
//   suggestionBorder: { borderBottomWidth: 1, borderBottomColor: T.border },
//   suggestionIcon: { fontSize: 14, marginTop: 1 },
//   suggestionText: { flex: 1, fontSize: 13, color: T.text, lineHeight: 18 },

//   mapHintWrap: {
//     position: 'absolute', bottom: 130,
//     left: 0, right: 0, alignItems: 'center',
//   },
//   mapHint: {
//     backgroundColor: 'rgba(13,15,20,0.75)',
//     color: T.textMuted, fontSize: 12,
//     paddingHorizontal: 14, paddingVertical: 6,
//     borderRadius: 20, overflow: 'hidden',
//   },

//   mapBottomBar: {
//     position: 'absolute', bottom: 0, left: 0, right: 0,
//     backgroundColor: 'rgba(13,15,20,0.97)',
//     borderTopLeftRadius: 24, borderTopRightRadius: 24,
//     borderTopWidth: 1, borderTopColor: T.border,
//     paddingHorizontal: 20, paddingTop: 18,
//     paddingBottom: Platform.OS === 'ios' ? 36 : 24,
//   },
//   mapCoordRow: { marginBottom: 14 },
//   mapCoordLabel: {
//     fontSize: 11, fontWeight: '600', color: T.textMuted,
//     textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4,
//   },
//   mapCoordValue: { fontSize: 14, fontWeight: '700', color: T.accent },
//   mapConfirmBtn: {
//     backgroundColor: T.accent, paddingVertical: 15,
//     borderRadius: 14, alignItems: 'center',
//   },
//   mapConfirmText: { fontSize: 15, fontWeight: '800', color: T.white },

//   headerActions: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//   },
//   logoutBtn: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: T.dangerSoft,
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1,
//     borderColor: T.danger,
//   },
//   logoutIcon: {
//     fontSize: 16,
//   },
// });

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
  Animated,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const BASE_URL = `${APIbase.BASE_URL}/api/`; // ← replace
const { width, height } = Dimensions.get('window');
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

const generateWarehouseAuth = (name) => {
  const cleanName = name.replace(/\s+/g, '').toLowerCase();
  // Email: main@warehouse.com | Password: Main@Warehouse
  const email = `${cleanName}@warehouse.com`;
  const password = name.trim().charAt(0).toUpperCase() + name.trim().slice(1).replace(/\s+/g, '') + "@Warehouse";
  
  return { email, password };
};

// ✅ Correct: Add 'const' before the name
// ─── API ─────────────────────────────────────────────────────────────────────
const api = {
 getAllZones: async () => {
  try {
    const res = await fetch(`${BASE_URL}/Zones/GetAllZones`);
    console.log("STATUS:", res.status);

    const text = await res.text();
    console.log("RAW RESPONSE:", text);

    return JSON.parse(text);
  } catch (err) {
    console.log("API ERROR:", err);
    throw err;
  }
},

  createZone: body =>
    fetch(`${BASE_URL}/Zones/CreateZone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(r => r.json()),

  updateZone: (zoneId, body) =>
    fetch(`${BASE_URL}/Zones/UpdateZone?zoneId=${zoneId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(r => r.json()),

  // ✅ FIXED: use r.text() first — C# returns plain string on 400/404, not JSON
  deleteZone: zoneId =>
    fetch(`${BASE_URL}/Zones/DeleteZone?zoneId=${zoneId}`, {
      method: 'DELETE',
    }).then(async r => {
      const text = await r.text(); // always read as text first
      let data;
      try {
        data = JSON.parse(text); // try to parse as JSON
      } catch {
        data = text; // plain string (e.g. "Cannot delete zone. 2 warehouse(s) assigned.")
      }
      if (!r.ok) {
        return {
          success: false,
          message: typeof data === 'string' ? data : (data?.message || JSON.stringify(data)),
        };
      }
      // On success C# returns { success: true, message: "Zone deleted successfully." }
      return typeof data === 'object' ? data : { success: true, message: data };
    }),

  // ✅ FIXED: validate response and surface errors clearly
  getAllWarehouses: () =>
    fetch(`${BASE_URL}/Warehouse/GetAllWarehouses`).then(async r => {
      if (!r.ok) {
        const text = await r.text();
        throw new Error(`Failed to load warehouses: ${text}`);
      }
      return r.json();
    }),

  // ✅ FIXED: check r.ok and normalize error response
  createWarehouse: body =>
  fetch(`${BASE_URL}/Warehouse/CreateWarehouse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(async r => {
    const text = await r.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { success: false, message: text };
    }

    if (!r.ok) {
      return {
        success: false,
        message:
          data?.message ||
          data?.Message ||
          'Failed to create warehouse.',
      };
    }

    return data;
  }),


  updateWarehouse: (wareHouseId, body) =>
    fetch(`${BASE_URL}/Warehouse/UpdateWarehouse?wareHouseId=${wareHouseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(async r => {
      const data = await r.json();
      if (!r.ok) {
        return {
          success: false,
          message: typeof data === 'string' ? data : JSON.stringify(data),
        };
      }
      return data;
    }),

  deleteWarehouse: wareHouseId =>
    fetch(`${BASE_URL}/Warehouse/DeleteWarehouse?wareHouseId=${wareHouseId}`, {
      method: 'DELETE',
    }).then(async r => {
      const data = await r.json();
      if (!r.ok) {
        return {
          success: false,
          message: typeof data === 'string' ? data : JSON.stringify(data),
        };
      }
      return data;
    }),
};

// ─── GEOCODING (Nominatim / OpenStreetMap — no key needed) ───────────────────
const geocodeSearch = async query => {
  const url = `${NOMINATIM}?q=${encodeURIComponent(query)}&format=json&limit=5`;
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'AdminDashboardApp/1.0' },
  });
  return res.json(); // [{lat, lon, display_name}, ...]
};

// ─── THEME ───────────────────────────────────────────────────────────────────
const T = {
  bg: '#0D0F14',
  surface: '#161A23',
  card: '#1E2330',
  border: '#2A3040',
  accent: '#4F8EF7',
  accentSoft: '#1A2A4A',
  teal: '#38C9B0',
  tealSoft: '#112B26',
  danger: '#F7567C',
  dangerSoft: '#2A1220',
  warning: '#F7C948',
  text: '#EAEDF3',
  textMuted: '#7A849A',
  textDim: '#3E4759',
  white: '#FFFFFF',
};

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────
const Tag = ({ label, color = T.accent, bg }) => (
  <View style={[S.tag, { backgroundColor: bg || T.accentSoft }]}>
    <View style={[S.tagDot, { backgroundColor: color }]} />
    <Text style={[S.tagText, { color }]}>{label}</Text>
  </View>
);

const StatCard = ({ label, value, icon, color }) => (
  <View style={[S.statCard, { borderLeftColor: color }]}>
    <Text style={S.statIcon}>{icon}</Text>
    <Text style={[S.statValue, { color }]}>{value}</Text>
    <Text style={S.statLabel}>{label}</Text>
  </View>
);

const EmptyState = ({ icon, title, subtitle }) => (
  <View style={S.emptyState}>
    <Text style={S.emptyIcon}>{icon}</Text>
    <Text style={S.emptyTitle}>{title}</Text>
    <Text style={S.emptySubtitle}>{subtitle}</Text>
  </View>
);

// ─── ZONE PICKER (warehouse modal) ───────────────────────────────────────────
const ZonePicker = ({ zones, selectedId, onSelect }) => (
  <View style={S.pickerContainer}>
    <Text style={S.inputLabel}>Assign Zone *</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
      {zones.map(z => {
        const active = selectedId === z.ZoneId;
        return (
          <TouchableOpacity
            key={z.ZoneId}
            onPress={() => onSelect(z.ZoneId)}
            style={[S.zoneChip, active && S.zoneChipActive]}>
            <Text style={[S.zoneChipText, active && S.zoneChipTextActive]}>
              📍 {z.ZoneName}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  </View>
);

// ─── MAP PICKER MODAL ────────────────────────────────────────────────────────
const MapPickerModal = ({ visible, initialCoord, onConfirm, onClose }) => {
  const [pin, setPin] = useState(
    initialCoord || { latitude: 33.7294, longitude: 73.0931 }
  );
  const [region, setRegion] = useState({
    latitude: initialCoord?.latitude ?? 33.7294,
    longitude: initialCoord?.longitude ?? 73.0931,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const mapRef = useRef(null);
  const searchTimer = useRef(null);

  useEffect(() => {
    if (visible && initialCoord) {
      const coord = {
        latitude: initialCoord.latitude,
        longitude: initialCoord.longitude,
      };
      setPin(coord);
      setRegion({ ...coord, latitudeDelta: 0.05, longitudeDelta: 0.05 });
    }
  }, [visible, initialCoord]);

  const handleSearchChange = useCallback(text => {
    setSearchQuery(text);
    setShowSuggestions(false);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (!text.trim()) { setSuggestions([]); return; }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await geocodeSearch(text);
        setSuggestions(results || []);
        setShowSuggestions(true);
      } catch (_) {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 600);
  }, []);

  const selectSuggestion = useCallback(item => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const newRegion = {
      latitude: lat,
      longitude: lng,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03,
    };
    setPin({ latitude: lat, longitude: lng });
    setRegion(newRegion);
    setSearchQuery(item.display_name);
    setSuggestions([]);
    setShowSuggestions(false);
    mapRef.current?.animateToRegion(newRegion, 600);
  }, []);

  const handleMapPress = useCallback(e => {
    setPin(e.nativeEvent.coordinate);
    setShowSuggestions(false);
  }, []);

  const handleConfirm = useCallback(() => {
    onConfirm({ latitude: pin.latitude, longitude: pin.longitude });
  }, [pin, onConfirm]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={S.mapModal}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />

        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={S.map}
          region={region}
          onPress={handleMapPress}
          showsUserLocation
          showsMyLocationButton={false}>
          {pin && (
            <Marker coordinate={pin} pinColor={T.accent} title="Zone Location" />
          )}
        </MapView>

        {/* Top: back + search bar */}
        <View style={S.mapTopOverlay}>
          <TouchableOpacity onPress={onClose} style={S.mapBackBtn}>
            <Text style={S.mapBackIcon}>←</Text>
          </TouchableOpacity>
          <View style={S.mapSearchWrap}>
            <Text style={S.mapSearchIcon}>🔍</Text>
            <TextInput
              style={S.mapSearchInput}
              value={searchQuery}
              onChangeText={handleSearchChange}
              placeholder="Search location…"
              placeholderTextColor={T.textMuted}
              returnKeyType="search"
              onSubmitEditing={() => {
                if (suggestions.length > 0) selectSuggestion(suggestions[0]);
              }}
            />
            {searching && (
              <ActivityIndicator size="small" color={T.accent} style={{ marginRight: 10 }} />
            )}
            {searchQuery.length > 0 && !searching && (
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setSuggestions([]);
                  setShowSuggestions(false);
                }}
                style={S.mapSearchClear}>
                <Text style={S.mapSearchClearText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <View style={S.suggestionsBox}>
            <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 240 }}>
              {suggestions.map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[S.suggestionItem, idx < suggestions.length - 1 && S.suggestionBorder]}
                  onPress={() => selectSuggestion(item)}>
                  <Text style={S.suggestionIcon}>📍</Text>
                  <Text style={S.suggestionText} numberOfLines={2}>
                    {item.display_name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Hint label */}
        <View pointerEvents="none" style={S.mapHintWrap}>
          <Text style={S.mapHint}>Tap anywhere on the map to drop a pin</Text>
        </View>

        {/* Bottom confirm bar */}
        <View style={S.mapBottomBar}>
          {pin && (
            <View style={S.mapCoordRow}>
              <Text style={S.mapCoordLabel}>Pinned Location</Text>
              <Text style={S.mapCoordValue}>
                {pin.latitude.toFixed(6)},{'  '}{pin.longitude.toFixed(6)}
              </Text>
            </View>
          )}
          <TouchableOpacity
            onPress={handleConfirm}
            style={[S.mapConfirmBtn, !pin && { opacity: 0.4 }]}
            disabled={!pin}>
            <Text style={S.mapConfirmText}>✓  Confirm Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ─── ZONE FORM MODAL ─────────────────────────────────────────────────────────
const ZoneFormModal = ({
  visible, title, values, onChange, onSubmit, onClose, loading, submitLabel,
}) => {
  const [mapVisible, setMapVisible] = useState(false);

  const initialCoord =
    values.Latitude && values.Longitude
      ? { latitude: parseFloat(values.Latitude), longitude: parseFloat(values.Longitude) }
      : null;

  const handleMapConfirm = useCallback(
    coord => {
      onChange('Latitude', String(coord.latitude.toFixed(6)));
      onChange('Longitude', String(coord.longitude.toFixed(6)));
      setMapVisible(false);
    },
    [onChange]
  );

  const hasPinned = !!(values.Latitude && values.Longitude);

  return (
    <>
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <KeyboardAvoidingView
          style={S.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={S.modalSheet}>
            {/* Header */}
            <View style={S.modalHeader}>
              <Text style={S.modalTitle}>{title}</Text>
              <TouchableOpacity onPress={onClose} style={S.modalClose}>
                <Text style={S.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Zone Name */}
              <View style={S.inputGroup}>
                <Text style={S.inputLabel}>Zone Name *</Text>
                <TextInput
                  style={S.input}
                  value={values.ZoneName}
                  onChangeText={v => onChange('ZoneName', v)}
                  placeholder="e.g. North District"
                  placeholderTextColor={T.textDim}
                />
              </View>

              {/* Map pick button */}
              <View style={S.inputGroup}>
                <Text style={S.inputLabel}>Location *</Text>
                <TouchableOpacity
                  style={[S.mapPickBtn, hasPinned && S.mapPickBtnActive]}
                  onPress={() => setMapVisible(true)}
                  activeOpacity={0.8}>
                  <Text style={S.mapPickBtnIcon}>{hasPinned ? '📍' : '🗺️'}</Text>
                  <View style={{ flex: 1 }}>
                    {hasPinned ? (
                      <>
                        <Text style={[S.mapPickBtnLabel, { color: T.accent }]}>
                          Location Pinned
                        </Text>
                        <Text style={S.mapPickBtnCoord}>
                          {parseFloat(values.Latitude).toFixed(5)},{'  '}
                          {parseFloat(values.Longitude).toFixed(5)}
                        </Text>
                      </>
                    ) : (
                      <Text style={S.mapPickBtnLabel}>Tap to pick on map</Text>
                    )}
                  </View>
                  <Text style={S.mapPickBtnArrow}>›</Text>
                </TouchableOpacity>
              </View>

              {/* Manual lat/lng override */}
              <View style={S.latLngRow}>
                <View style={[S.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={S.inputLabel}>Latitude</Text>
                  <TextInput
                    style={S.input}
                    value={values.Latitude}
                    onChangeText={v => onChange('Latitude', v)}
                    placeholder="33.7294"
                    placeholderTextColor={T.textDim}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[S.inputGroup, { flex: 1 }]}>
                  <Text style={S.inputLabel}>Longitude</Text>
                  <TextInput
                    style={S.input}
                    value={values.Longitude}
                    onChangeText={v => onChange('Longitude', v)}
                    placeholder="73.0931"
                    placeholderTextColor={T.textDim}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </ScrollView>

            {/* Footer */}
            <View style={S.modalFooter}>
              <TouchableOpacity onPress={onClose} style={S.btnCancel}>
                <Text style={S.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onSubmit}
                style={[S.btnSubmit, loading && { opacity: 0.6 }]}
                disabled={loading}>
                {loading
                  ? <ActivityIndicator color={T.white} size="small" />
                  : <Text style={S.btnSubmitText}>{submitLabel}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <MapPickerModal
        visible={mapVisible}
        initialCoord={initialCoord}
        onConfirm={handleMapConfirm}
        onClose={() => setMapVisible(false)}
      />
    </>
  );
};

// ─── WAREHOUSE FORM MODAL ─────────────────────────────────────────────────────
const WarehouseFormModal = ({
  visible, title, values, onChange, onSubmit,
  onClose, loading, submitLabel, zones, selectedZoneId, onZoneSelect,
}) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <KeyboardAvoidingView
      style={S.modalOverlay}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={S.modalSheet}>
        <View style={S.modalHeader}>
          <Text style={S.modalTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={S.modalClose}>
            <Text style={S.modalCloseText}>✕</Text>
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
          <View style={S.inputGroup}>
            <Text style={S.inputLabel}>Warehouse Name *</Text>
            <TextInput
              style={S.input}
              value={values.WareHouseName}
              onChangeText={v => onChange('WareHouseName', v)}
              placeholder="e.g. Main Storage"
              placeholderTextColor={T.textDim}
            />
          </View>
          <ZonePicker zones={zones} selectedId={selectedZoneId} onSelect={onZoneSelect} />
        </ScrollView>
        <View style={S.modalFooter}>
          <TouchableOpacity onPress={onClose} style={S.btnCancel}>
            <Text style={S.btnCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onSubmit}
            style={[S.btnSubmit, loading && { opacity: 0.6 }]}
            disabled={loading}>
            {loading
              ? <ActivityIndicator color={T.white} size="small" />
              : <Text style={S.btnSubmitText}>{submitLabel}</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  </Modal>
);

// ─── ZONE CARD ────────────────────────────────────────────────────────────────
const ZoneCard = ({ item, onEdit, onDelete }) => (
  <View style={S.card}>
    <View style={S.cardLeft}>
      <View style={S.cardIconWrap}>
        <Text style={S.cardIcon}>🗺️</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={S.cardTitle}>{item.ZoneName}</Text>
        <Text style={S.cardSub}>
          {item.Latitude != null ? Number(item.Latitude).toFixed(5) : '—'},{'  '}
          {item.Longitude != null ? Number(item.Longitude).toFixed(5) : '—'}
        </Text>
        <Tag
          label={`${item.WarehouseCount} warehouse${item.WarehouseCount !== 1 ? 's' : ''}`}
          color={item.WarehouseCount > 0 ? T.teal : T.textMuted}
          bg={item.WarehouseCount > 0 ? T.tealSoft : T.surface}
        />
      </View>
    </View>
    <View style={S.cardActions}>
      <TouchableOpacity onPress={() => onEdit(item)} style={S.actionBtn}>
        <Text style={S.actionEdit}>✏️</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => onDelete(item)} style={S.actionBtn}>
        <Text style={S.actionDelete}>🗑️</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ─── WAREHOUSE CARD ───────────────────────────────────────────────────────────
const WarehouseCard = ({ item, onEdit, onDelete }) => (
  <View style={S.card}>
    <View style={S.cardLeft}>
      <View style={[S.cardIconWrap, { backgroundColor: '#1A2A1A' }]}>
        <Text style={S.cardIcon}>🏭</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={S.cardTitle}>{item.WareHouseName}</Text>
        <Text style={S.cardSub}>
          Created {new Date(item.CreatedAt).toLocaleDateString()}
        </Text>
        {item.ZoneName
          ? <Tag label={`📍 ${item.ZoneName}`} color={T.accent} bg={T.accentSoft} />
          : <Tag label="No Zone Assigned" color={T.warning} bg="#221E10" />}
      </View>
    </View>
    <View style={S.cardActions}>
      <TouchableOpacity onPress={() => onEdit(item)} style={S.actionBtn}>
        <Text style={S.actionEdit}>✏️</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => onDelete(item)} style={S.actionBtn}>
        <Text style={S.actionDelete}>🗑️</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ─── MAIN SCREEN ─────────────────────────────────────────────────────────────
export default function AdminDashboard({ navigation }) {
  const [tab, setTab] = useState('zones');
  const [zones, setZones] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [zoneModal, setZoneModal] = useState(false);
  const [warehouseModal, setWarehouseModal] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [zoneForm, setZoneForm] = useState({ ZoneName: '', Latitude: '', Longitude: '' });
  const [whForm, setWhForm] = useState({ WareHouseName: '' });
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // ── User Management State ──
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [blockModal, setBlockModal] = useState(false);
  const [blockTarget, setBlockTarget] = useState(null);
  const [blockReason, setBlockReason] = useState('');
  const [fraudExemptLoading, setFraudExemptLoading] = useState(null);

  const tabAnim = useRef(new Animated.Value(0)).current;

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [z, w] = await Promise.all([
        api.getAllZones(),
        api.getAllWarehouses(),
      ]);
      setZones(Array.isArray(z) ? z : []);
      setWarehouses(Array.isArray(w) ? w : []);
    } catch (e) {
      Alert.alert('Network Error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    Animated.spring(tabAnim, {
      toValue: tab === 'zones' ? 0 : tab === 'warehouses' ? 1 : 2,
      useNativeDriver: true,
      tension: 80,
      friction: 10,
    }).start();
  }, [tab, tabAnim]);

  // ── Zone CRUD ──
  const openAddZone = useCallback(() => {
    setEditingZone(null);
    setZoneForm({ ZoneName: '', Latitude: '', Longitude: '' });
    setZoneModal(true);
  }, []);

  const openEditZone = useCallback(zone => {
    setEditingZone(zone);
    setZoneForm({
      ZoneName: zone.ZoneName,
      Latitude: zone.Latitude != null ? String(zone.Latitude) : '',
      Longitude: zone.Longitude != null ? String(zone.Longitude) : '',
    });
    setZoneModal(true);
  }, []);

  const submitZone = useCallback(async () => {
    if (!zoneForm.ZoneName.trim()) {
      Alert.alert('Validation', 'Zone name is required.');
      return;
    }
    setSubmitting(true);
    try {
      const body = {
        ZoneName: zoneForm.ZoneName.trim(),
        Latitude: zoneForm.Latitude ? parseFloat(zoneForm.Latitude) : null,
        Longitude: zoneForm.Longitude ? parseFloat(zoneForm.Longitude) : null,
      };
      let result;
      if (editingZone) {
        result = await api.updateZone(editingZone.ZoneId, body);
      } else {
        result = await api.createZone(body);
      }

      if (result?.success === false) {
        Alert.alert('Error', result.message || 'Operation failed.');
        return;
      }

      setZoneModal(false);
      await loadAll();

      // ✅ Show success message
      Alert.alert(
        editingZone ? '✅ Zone Updated' : '✅ Zone Created',
        result?.message || `Zone "${body.ZoneName}" saved successfully.`
      );
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSubmitting(false);
    }
  }, [zoneForm, editingZone, loadAll]);

  // ✅ FIXED: unassign all warehouses first, then delete zone (assigned or not)
  const confirmDeleteZone = useCallback(zone => {
    const hasWarehouses = zone.WarehouseCount > 0;
    const message = hasWarehouses
      ? `"${zone.ZoneName}" has ${zone.WarehouseCount} warehouse(s) assigned.\n\nDeleting this zone will unassign all its warehouses. Continue?`
      : `Are you sure you want to delete "${zone.ZoneName}"?`;

    Alert.alert('Delete Zone', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            // Step 1: unassign all warehouses belonging to this zone
            if (hasWarehouses) {
              const assigned = warehouses.filter(w => w.ZoneId === zone.ZoneId);
              await Promise.all(
                assigned.map(wh =>
                  api.updateWarehouse(wh.WareHouseId, {
                    WareHouseName: wh.WareHouseName,
                    ZoneId: null,
                  })
                )
              );
            }
            // Step 2: delete the zone — no warehouses blocking it now
            const result = await api.deleteZone(zone.ZoneId);
            if (result?.success) {
              Alert.alert('✅ Deleted', result.message || 'Zone deleted successfully.');
              await loadAll();
            } else {
              Alert.alert('Cannot Delete Zone', result?.message || 'Unknown error.');
            }
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  }, [loadAll, warehouses]);

  // ── Warehouse CRUD ──
  const openAddWarehouse = useCallback(() => {
    setEditingWarehouse(null);
    setWhForm({ WareHouseName: '' });
    setSelectedZoneId(null);
    setWarehouseModal(true);
  }, []);

  const openEditWarehouse = useCallback(wh => {
    setEditingWarehouse(wh);
    setWhForm({ WareHouseName: wh.WareHouseName });
    setSelectedZoneId(wh.ZoneId ?? null);
    setWarehouseModal(true);
  }, []);

  // ✅ FIXED: show success message after create/update
// FRONTEND (React Native) - Replace submitWarehouse function

// ONLY replace your submitWarehouse function with this code.
// Do NOT change styling, components, UI, modal, or anything else.

const submitWarehouse = useCallback(async () => {
  if (!whForm.WareHouseName?.trim()) {
    Alert.alert('Validation', 'Warehouse name is required.');
    return;
  }
  if (!selectedZoneId) {
    Alert.alert('Validation', 'Please select a zone to assign.');
    return;
  }

  setSubmitting(true);

  try {
    const body = {
      WareHouseName: whForm.WareHouseName.trim(),
      ZoneId: selectedZoneId,
    };

    const result = await api.createWarehouse(body);

    if (result.success) {
      Alert.alert(
        '✅ Success',
        `Warehouse Created Successfully\n\nID: ${result.wareHouseId}\nName: ${result.wareHouseName}\nZone: ${result.zoneName || 'Assigned'}`
      );

      setWarehouseModal(false);
      setWhForm({ WareHouseName: '' });
      setSelectedZoneId(null);

      await loadAll();
    } else {
      Alert.alert(
        'Error',
        result.message || result.Message || 'Failed to create warehouse.'
      );
    }

  } catch (error) {
    Alert.alert('Error', error.message);
  } finally {
    setSubmitting(false);
  }
}, [whForm, selectedZoneId, loadAll]);
  // ✅ FIXED: read API response for delete warehouse too
  const confirmDeleteWarehouse = useCallback(wh => {
    Alert.alert(
      'Delete Warehouse',
      `Are you sure you want to delete "${wh.WareHouseName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await api.deleteWarehouse(wh.WareHouseId);
              if (result?.success) {
                Alert.alert('✅ Deleted', result.message || 'Warehouse deleted successfully.');
                await loadAll();
              } else {
                const msg =
                  typeof result === 'string'
                    ? result
                    : result?.message || 'Cannot delete this warehouse.';
                Alert.alert('Cannot Delete Warehouse', msg);
              }
            } catch (e) {
              Alert.alert('Error', e.message);
            }
          },
        },
      ]
    );
  }, [loadAll]);

  const tabUnderlineX = tabAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, (width - 40) / 3, ((width - 40) / 3) * 2],
  });

  // ── User Management API calls ──
  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await fetch(`${BASE_URL}Admin/GetAllUsers`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data?.$values || data?.Data || []);
      setUsers(list);
    } catch (e) {
      Alert.alert('Error', 'Failed to load users: ' + e.message);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab, loadUsers]);

  const handleBlockDonor = useCallback(async () => {
    if (!blockReason.trim()) {
      Alert.alert('Validation', 'Please enter a block reason.');
      return;
    }
    try {
      const adminId = 1;
      const res = await fetch(`${BASE_URL}Admin/BlockDonor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ UserId: blockTarget?.UserId, Reason: blockReason, AdminId: adminId }),
      });
      const data = await res.json();
      setBlockModal(false);
      setBlockReason('');
      Alert.alert('Done', data?.Message || 'User blocked successfully.');
      loadUsers();
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  }, [blockTarget, blockReason, loadUsers]);

  const handleUnblockDonor = useCallback(async (userId) => {
    try {
      const res = await fetch(`${BASE_URL}Admin/UnblockDonor?userId=${userId}`, { method: 'POST' });
      const data = await res.json();
      Alert.alert('Done', data?.Message || 'User unblocked.');
      loadUsers();
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  }, [loadUsers]);

  const handleVerifyUser = useCallback(async (userId) => {
    Alert.prompt(
      'Verify User',
      'Enter document path (e.g. /uploads/docs/cnic.jpg):',
      async (docPath) => {
        if (!docPath) return;
        try {
          const res = await fetch(`${BASE_URL}Admin/VerifyUser`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ UserId: userId, DocPath: docPath }),
          });
          const data = await res.json();
          Alert.alert('Done', data?.Message || 'User verified.');
          loadUsers();
        } catch (e) {
          Alert.alert('Error', e.message);
        }
      },
      'plain-text'
    );
  }, [loadUsers]);

  const handleFraudExempt = useCallback(async (userId, currentExempt) => {
    setFraudExemptLoading(userId);
    try {
      const res = await fetch(`${BASE_URL}Admin/SetFraudExempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ UserId: userId, Exempt: !currentExempt }),
      });
      const data = await res.json();
      Alert.alert('Done', data?.Message || 'Fraud exempt updated.');
      loadUsers();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setFraudExemptLoading(null);
    }
  }, [loadUsers]);

  return (
    <View style={S.root}>
      <StatusBar barStyle="light-content" backgroundColor={T.bg} />

      {/* Header */}
      <View style={S.header}>
        <View style={{ flex: 1 }}>
          <Text style={S.headerSub}>Admin Panel</Text>
          <Text style={S.headerTitle}>Zone & Warehouse</Text>
        </View>

        <View style={S.headerActions}>
          <TouchableOpacity
            onPress={() => { setRefreshing(true); loadAll(); }}
            style={S.refreshBtn}>
            <Text style={S.refreshIcon}>↻</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Logout', 'Are you sure you want to logout?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Logout',
                  style: 'destructive',
                  onPress: () => navigation.navigate('LoginScreen'),
                },
              ]);
            }}
            style={S.logoutBtn}>
            <Text style={S.logoutIcon}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View style={S.statsRow}>
        <StatCard icon="🗺️" label="Total Zones" value={zones.length} color={T.accent} />
        <StatCard icon="🏭" label="Warehouses" value={warehouses.length} color={T.teal} />
        <StatCard
          icon="🔗"
          label="Assigned"
          value={warehouses.filter(w => w.ZoneId).length}
          color={T.warning}
        />
      </View>

       <TouchableOpacity style={S.button} onPress={() => navigation.navigate('AdminSeeWorkRating')}>
        <Text style={S.buttonText}>View Rating of worker</Text>
        </TouchableOpacity>

      {/* Tabs */}
      <View style={S.tabBar}>
        <TouchableOpacity style={S.tabBtn} onPress={() => setTab('zones')}>
          <Text style={[S.tabText, tab === 'zones' && S.tabTextActive]}>🗺️  Zones</Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.tabBtn} onPress={() => setTab('warehouses')}>
          <Text style={[S.tabText, tab === 'warehouses' && S.tabTextActive]}>
            🏭  Warehouses
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.tabBtn} onPress={() => setTab('users')}>
          {/* <Text style={[S.tabText, tab === 'users' && S.tabTextActive]}>👤  Users</Text> */}
        </TouchableOpacity>
        <Animated.View
          style={[S.tabUnderline, { width: (width - 40) / 3, transform: [{ translateX: tabUnderlineX }] }]}
        />
      </View>


      

     {/* List */}
{loading ? (
  <View style={S.loadingWrap}>
    <ActivityIndicator color={T.accent} size="large" />
    <Text style={S.loadingText}>Loading data…</Text>
  </View>
) : tab === 'zones' ? (

  <FlatList
    data={zones}
    keyExtractor={item => String(item.ZoneId)}
    renderItem={({ item }) => (
      <ZoneCard
        item={item}
        onEdit={openEditZone}
        onDelete={confirmDeleteZone}
      />
    )}
    contentContainerStyle={S.listContent}
    onRefresh={() => {
      setRefreshing(true);
      loadAll();
    }}
    refreshing={refreshing}
    ListEmptyComponent={
      <EmptyState
        icon="🗺️"
        title="No Zones Yet"
        subtitle="Tap + to add your first zone"
      />
    }
  />

) : tab === 'warehouses' ? (

  <FlatList
    data={warehouses}
    keyExtractor={item => String(item.WareHouseId)}
    renderItem={({ item }) => (
      <WarehouseCard
        item={item}
        onEdit={openEditWarehouse}
        onDelete={confirmDeleteWarehouse}
      />
    )}
    contentContainerStyle={S.listContent}
    onRefresh={() => {
      setRefreshing(true);
      loadAll();
    }}
    refreshing={refreshing}
    ListEmptyComponent={
      <EmptyState
        icon="🏭"
        title="No Warehouses Yet"
        subtitle="Tap + to add your first warehouse"
      />
    }
  />

) : (

  usersLoading ? (
    <View style={S.loadingWrap}>
      <ActivityIndicator color={T.accent} size="large" />
      <Text style={S.loadingText}>Loading users…</Text>
    </View>
  ) : (
    <FlatList
      data={users}
      keyExtractor={(item, idx) => String(item.UserId || idx)}
      contentContainerStyle={S.listContent}
      onRefresh={loadUsers}
      refreshing={usersLoading}
      ListEmptyComponent={
        <EmptyState
          icon="👤"
          title="No Users Found"
          subtitle="Users will appear here"
        />
      }
      renderItem={({ item }) => (
        <View style={S.userCard}>
          
          <View style={S.userCardTop}>
            <View style={S.userAvatar}>
              <Text style={S.userAvatarText}>
                {(item.UserName || item.Email || 'U')
                  .charAt(0)
                  .toUpperCase()}
              </Text>
            </View>

            {/* <View style={{ flex: 1 }}>
              <Text style={S.userName}>
                {item.UserName || item.Email || 'Unknown'}
              </Text>

              <Text style={S.userEmail}>
                {item.Email || ''}
              </Text>

              <Text style={S.userRole}>
                {item.Role || 'User'}
              </Text>
            </View> */}
          </View>

        </View>
      )}
    />
  )

)}

      {/* FAB — only for zones/warehouses */}
      {tab !== 'users' && (
        <TouchableOpacity
          style={S.fab}
          onPress={tab === 'zones' ? openAddZone : openAddWarehouse}
          activeOpacity={0.85}>
          <Text style={S.fabIcon}>＋</Text>
          <Text style={S.fabLabel}>Add {tab === 'zones' ? 'Zone' : 'Warehouse'}</Text>
        </TouchableOpacity>
      )}

      {/* Block User Modal */}
      <Modal visible={blockModal} transparent animationType="fade">
        <View style={S.modalOverlayCenter}>
          <View style={S.blockModalCard}>
            <Text style={S.blockModalTitle}>Block User</Text>
            <Text style={S.blockModalSub}>
              Blocking: {blockTarget?.UserName || blockTarget?.Email}
            </Text>
            <TextInput
              style={S.blockReasonInput}
              placeholder="Enter reason for blocking..."
              placeholderTextColor={T.textMuted}
              value={blockReason}
              onChangeText={setBlockReason}
              multiline
            />
            <View style={S.blockModalActions}>
              <TouchableOpacity style={S.blockModalCancel} onPress={() => { setBlockModal(false); setBlockReason(''); }}>
                <Text style={S.blockModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={S.blockModalConfirm} onPress={handleBlockDonor}>
                <Text style={S.blockModalConfirmText}>Block User</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Zone Form (contains its own MapPickerModal) */}
      <ZoneFormModal
        visible={zoneModal}
        title={editingZone ? '✏️ Edit Zone' : '➕ New Zone'}
        values={zoneForm}
        onChange={(key, val) => setZoneForm(prev => ({ ...prev, [key]: val }))}
        onSubmit={submitZone}
        onClose={() => setZoneModal(false)}
        loading={submitting}
        submitLabel={editingZone ? 'Update Zone' : 'Create Zone'}
      />

      {/* Warehouse Form */}
     <>
  {/* Add Button */}
 <TouchableOpacity 
  style={S.addButton} 
  onPress={() => {
    setEditingWarehouse(null);
    setWhForm({ WareHouseName: '', Location: '' }); // Form clear
    setWarehouseModal(true); // Modal open
  }}
>
  <Text style={S.buttonText}>+ Add New Warehouse</Text>
</TouchableOpacity>
  {/* Warehouse Modal */}
  <WarehouseFormModal
    visible={warehouseModal}
    title={editingWarehouse ? '✏️ Edit Warehouse' : '➕ New Warehouse'}
    values={whForm}
    onChange={(key, val) => setWhForm(prev => ({ ...prev, [key]: val }))}
    onSubmit={submitWarehouse}
    onClose={() => setWarehouseModal(false)}
    loading={submitting}
    submitLabel={editingWarehouse ? 'Update' : 'Create'}
    zones={zones}
    selectedZoneId={selectedZoneId}
    onZoneSelect={setSelectedZoneId}
  />
</>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.bg },

  // Header
  header: {
    flexDirection: 'row',
    marginTop:40,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 16,
    backgroundColor: T.surface,
    borderBottomWidth: 1,
    borderBottomColor: T.border,
    
  },
  headerSub: {
    fontSize: 11, fontWeight: '600', color: T.accent,
    letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5 },
  refreshBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: T.card, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: T.border,
  },
  refreshIcon: { fontSize: 20, color: T.accent, fontWeight: '700' },

  // Stats
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  statCard: {
    flex: 1, backgroundColor: T.card, borderRadius: 12,
    padding: 12, borderLeftWidth: 3, alignItems: 'flex-start',
  },
  statIcon: { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: '800', letterSpacing: -1 },
  statLabel: { fontSize: 11, color: T.textMuted, marginTop: 2 },

  // Tabs
  tabBar: {
    flexDirection: 'row', marginHorizontal: 16,
    backgroundColor: T.card, borderRadius: 12,
    padding: 4, marginBottom: 12, position: 'relative',
  },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  tabText: { fontSize: 13, fontWeight: '600', color: T.textMuted },
  tabTextActive: { color: T.text },
  tabUnderline: {
    position: 'absolute', bottom: 4, left: 4,
    width: (width - 40) / 2, height: 3,
    backgroundColor: T.accent, borderRadius: 2,
  },

  // List
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },

  // Card
  card: {
    backgroundColor: T.card, borderRadius: 14, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: T.border,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1, gap: 12 },
  cardIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: T.accentSoft, alignItems: 'center', justifyContent: 'center', marginTop: 2,
  },
  cardIcon: { fontSize: 20 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: T.text, marginBottom: 3 },
  cardSub: { fontSize: 12, color: T.textMuted, marginBottom: 6 },
  cardActions: { flexDirection: 'column', gap: 6, marginLeft: 8 },
  actionBtn: {
    width: 34, height: 34, borderRadius: 8,
    backgroundColor: T.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: T.border,
  },
  actionEdit: { fontSize: 15 },
  actionDelete: { fontSize: 15 },

  // Tag
  tag: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, gap: 5,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontSize: 11, fontWeight: '600' },

  // FAB
  fab: {
    position: 'absolute', bottom: 28, right: 20,
    backgroundColor: T.accent, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14, borderRadius: 30,
    shadowColor: T.accent, shadowOpacity: 0.5, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 8, gap: 8,
  },
  fabIcon: { fontSize: 20, color: T.white, fontWeight: '700' },
  fabLabel: { fontSize: 14, fontWeight: '700', color: T.white },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: T.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    borderTopWidth: 1, borderTopColor: T.border,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: T.text, letterSpacing: -0.3 },
  modalClose: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: T.card, alignItems: 'center', justifyContent: 'center',
  },
  modalCloseText: { color: T.textMuted, fontSize: 13, fontWeight: '700' },

  // Inputs
  inputGroup: { marginBottom: 14 },
  inputLabel: {
    fontSize: 12, fontWeight: '600', color: T.textMuted,
    marginBottom: 6, letterSpacing: 0.5, textTransform: 'uppercase',
  },
  input: {
    backgroundColor: T.card, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: T.text, borderWidth: 1, borderColor: T.border,
  },
  latLngRow: { flexDirection: 'row' },

  // Map pick button (inside zone form modal)
  mapPickBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: T.card, borderRadius: 12,
    borderWidth: 1, borderColor: T.border,
    paddingHorizontal: 14, paddingVertical: 14, gap: 10,
  },
  mapPickBtnActive: { borderColor: T.accent, backgroundColor: T.accentSoft },
  mapPickBtnIcon: { fontSize: 22 },
  mapPickBtnLabel: { fontSize: 14, fontWeight: '600', color: T.textMuted },
  mapPickBtnCoord: { fontSize: 12, color: T.textMuted, marginTop: 2 },
  mapPickBtnArrow: { fontSize: 20, color: T.textMuted },

  // Zone Picker (warehouse)
  pickerContainer: { marginBottom: 16 },
  zoneChip: {
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: T.card,
    borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: T.border,
  },
  

  zoneChipActive: { backgroundColor: T.accentSoft, borderColor: T.accent },
  zoneChipText: { fontSize: 13, color: T.textMuted, fontWeight: '600' },
  zoneChipTextActive: { color: T.accent },

  // Modal footer
  modalFooter: { flexDirection: 'row', gap: 10, marginTop: 16 },
  btnCancel: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: T.card, alignItems: 'center',
    borderWidth: 1, borderColor: T.border,
  },
  btnCancelText: { fontSize: 14, fontWeight: '700', color: T.textMuted },
  btnSubmit: {
    flex: 2, paddingVertical: 14, borderRadius: 12,
    backgroundColor: T.accent, alignItems: 'center',
  },
  btnSubmitText: { fontSize: 14, fontWeight: '800', color: T.white },

  // Loading / Empty
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: T.textMuted, fontSize: 14 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: T.text },
  emptySubtitle: { fontSize: 13, color: T.textMuted },

  // ── MAP MODAL ────────────────────────────────────────────────────────────
  mapModal: { flex: 1, backgroundColor: '#000' },
  map: { width, height },

  mapTopOverlay: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    left: 12, right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 10,
  },
  mapBackBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(13,15,20,0.92)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: T.border,
  },
  mapBackIcon: { fontSize: 20, color: T.text, fontWeight: '700' },
  mapSearchWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(13,15,20,0.95)',
    borderRadius: 14, borderWidth: 1, borderColor: T.border,
    paddingHorizontal: 12, height: 46,
  },
  mapSearchIcon: { fontSize: 16, marginRight: 8 },
  mapSearchInput: { flex: 1, fontSize: 14, color: T.text, paddingVertical: 0 },
  mapSearchClear: { paddingLeft: 8, paddingRight: 4 },
  mapSearchClearText: { color: T.textMuted, fontSize: 13, fontWeight: '700' },

  suggestionsBox: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 112 : 92,
    left: 66, right: 12,
    backgroundColor: 'rgba(22,26,35,0.98)',
    borderRadius: 14, borderWidth: 1, borderColor: T.border,
    zIndex: 20, overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 14, paddingVertical: 12, gap: 10,
  },
  suggestionBorder: { borderBottomWidth: 1, borderBottomColor: T.border },
  suggestionIcon: { fontSize: 14, marginTop: 1 },
  suggestionText: { flex: 1, fontSize: 13, color: T.text, lineHeight: 18 },

  mapHintWrap: {
    position: 'absolute', bottom: 130,
    left: 0, right: 0, alignItems: 'center',
  },
  mapHint: {
    backgroundColor: 'rgba(13,15,20,0.75)',
    color: T.textMuted, fontSize: 12,
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, overflow: 'hidden',
  },

  mapBottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(13,15,20,0.97)',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderTopWidth: 1, borderTopColor: T.border,
    paddingHorizontal: 20, paddingTop: 18,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  mapCoordRow: { marginBottom: 14 },
  mapCoordLabel: {
    fontSize: 11, fontWeight: '600', color: T.textMuted,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4,
  },
  mapCoordValue: { fontSize: 14, fontWeight: '700', color: T.accent },
  mapConfirmBtn: {
    backgroundColor: T.accent, paddingVertical: 15,
    borderRadius: 14, alignItems: 'center',
  },
  mapConfirmText: { fontSize: 15, fontWeight: '800', color: T.white },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: T.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: T.danger,
  },
  logoutIcon: {
    fontSize: 16,
  },

  // ── User Management Styles ──
  userCard: { backgroundColor: T.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: T.border },
  userCardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  userAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: T.accent + '22', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  userAvatarText: { fontSize: 18, fontWeight: '800', color: T.accent },
  userName: { fontSize: 15, fontWeight: '800', color: T.text },
  userEmail: { fontSize: 12, color: T.textMuted, marginTop: 2 },
  userRole: { fontSize: 11, color: T.accent, fontWeight: '700', marginTop: 3, textTransform: 'uppercase' },
  userBadges: { alignItems: 'flex-end', gap: 4 },
  verifiedBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  verifiedBadgeText: { fontSize: 10, fontWeight: '800', color: '#16a34a' },
  blockedBadge: { backgroundColor: '#fef2f2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  blockedBadgeText: { fontSize: 10, fontWeight: '800', color: '#dc2626' },
  exemptBadge: { backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  exemptBadgeText: { fontSize: 10, fontWeight: '800', color: '#92400e' },
  blockReasonRow: { backgroundColor: '#fef2f2', borderRadius: 8, padding: 8, marginBottom: 10 },
  blockReasonText: { fontSize: 12, color: '#dc2626', fontWeight: '600' },
  userActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderTopWidth: 1, borderTopColor: T.border, paddingTop: 10 },
  userActionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  userActionText: { fontSize: 12, fontWeight: '700' },
  modalOverlayCenter: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  blockModalCard: { backgroundColor: T.surface, borderRadius: 20, padding: 24, width: '100%' },
  blockModalTitle: { fontSize: 18, fontWeight: '900', color: T.text, marginBottom: 4 },
  blockModalSub: { fontSize: 13, color: T.textMuted, marginBottom: 16 },
  blockReasonInput: { backgroundColor: T.card, borderRadius: 12, padding: 14, color: T.text, borderWidth: 1, borderColor: T.border, minHeight: 80, textAlignVertical: 'top', fontSize: 14, marginBottom: 16 },
  blockModalActions: { flexDirection: 'row', gap: 12 },
  blockModalCancel: { flex: 1, backgroundColor: T.card, borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: T.border },
  blockModalCancelText: { fontSize: 14, fontWeight: '700', color: T.textMuted },
  blockModalConfirm: { flex: 1, backgroundColor: '#ef4444', borderRadius: 12, padding: 14, alignItems: 'center' },
  blockModalConfirmText: { fontSize: 14, fontWeight: '800', color: '#fff' },
button: {
backgroundColor: '#4f46e5',
padding: 14,
borderRadius: 10,
alignItems: 'center',
},
buttonText: {
color: '#fff',
fontWeight: 'bold',
fontSize: 16,
},
});