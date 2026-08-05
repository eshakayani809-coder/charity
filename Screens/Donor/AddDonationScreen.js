// import React, { useState, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   StatusBar,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   Image,
//   Modal,
//   Dimensions,
// } from 'react-native';
// import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
// import ImagePicker from 'react-native-image-crop-picker';
// import DateTimePickerModal from 'react-native-modal-datetime-picker';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// const { width, height } = Dimensions.get('window');
// const BASE_URL = `${APIbase.BASE_URL}/api/`;

// const AddDonationScreen = ({ navigation, route }) => {
//   const loggedInUser = route?.params?.user;
//   const userId = loggedInUser?.UserId || '40'; // Fallback to 40 if not provided

//   // Form States
//   const [comments, setComments] = useState('');
//   const [images, setImages] = useState([]);
//   const [itemQty, setItemQty] = useState(1);
//   const [scheduleTime, setScheduleTime] = useState(null);
  
//   // Location & Warehouse States
//   const [latitude, setLatitude] = useState(null);
//   const [longitude, setLongitude] = useState(null);
//   const [warehouses, setWarehouses] = useState([]);
//   const [selectedWarehouse, setSelectedWarehouse] = useState(null);

//   // UI States
//   const [saving, setSaving] = useState(false);
//   const [loadingWarehouse, setLoadingWarehouse] = useState(false);
//   const [mapVisible, setMapVisible] = useState(false);
//   const [showPicker, setShowPicker] = useState(false);

//   const [pin, setPin] = useState({
//     latitude: 33.6844,
//     longitude: 73.0479,
//   });

//   const fetchNearestWarehouse = async (lat, lng) => {
//     try {
//       setLoadingWarehouse(true);
//       const url = `${BASE_URL}Warehouse/GetNearestWarehouse?latitude=${lat}&longitude=${lng}`;
//       const response = await fetch(url);
//       const data = await response.json();

//       if (response.ok && data && data.WareHouseId) {
//         setWarehouses([data]); 
//         setSelectedWarehouse(data);
//       } else {
//         setWarehouses([]);
//         setSelectedWarehouse(null);
//         Alert.alert("Notice", "No warehouse found near this location.");
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       Alert.alert("Error", "Could not connect to the server.");
//     } finally {
//       setLoadingWarehouse(false);
//     }
//   };

//   const openCamera = async () => {
//     try {
//       const img = await ImagePicker.openCamera({ width: 500, height: 500, cropping: true });
//       if (img?.path) setImages(prev => [...prev, img.path]);
//     } catch (e) { console.log(e); }
//   };

//   const openGallery = async () => {
//     try {
//       const result = await ImagePicker.openPicker({ multiple: true, mediaType: 'photo' });
//       if (Array.isArray(result)) {
//         const arr = result.filter(x => x?.path).map(x => x.path);
//         setImages(prev => [...prev, ...arr]);
//       }
//     } catch (e) { console.log(e); }
//   };

//   const handleMapPress = e => {
//     const coord = e?.nativeEvent?.coordinate;
//     if (coord) setPin(coord);
//   };

//   const confirmLocation = () => {
//     setLatitude(pin.latitude);
//     setLongitude(pin.longitude);
//     setMapVisible(false);
//     fetchNearestWarehouse(pin.latitude, pin.longitude);
//   };

//   const handleSubmit = async () => {
//     if (images.length === 0) { Alert.alert("Error", "Please upload at least one photo"); return; }
//     if (!comments.trim()) { Alert.alert("Error", "Comments are required"); return; }
//     if (!selectedWarehouse) { Alert.alert("Error", "Please pick a location first."); return; }
//     if (!scheduleTime) { Alert.alert("Error", "Please select a pickup time"); return; }

//     setSaving(true);
//     try {
//       const formData = new FormData();
//       formData.append('UserId', userId.toString());
//       formData.append('WareHouseId', selectedWarehouse.WareHouseId.toString());
//       formData.append('ItemQty', itemQty.toString());
//       formData.append('Comments', comments);
//       formData.append('ScheduledTime', scheduleTime.toISOString());
//       formData.append('Latitude', latitude.toString());
//       formData.append('Longitude', longitude.toString());

//       images.forEach((imagePath, index) => {
//         const fileName = imagePath.split('/').pop();
//         formData.append('files', {
//           uri: imagePath,
//           name: fileName || `photo_${index}.jpg`,
//           type: 'image/jpeg',
//         });
//       });

//       const response = await fetch(`${BASE_URL}Donor/AddDonorRequest`, {
//         method: 'POST',
//         body: formData,
//         headers: { 'Accept': 'application/json' },
//       });

//       if (!response.ok) throw new Error('Submission failed');
      
//       Alert.alert("Success", "Donation submitted successfully!", [
//         { text: "View History", onPress: () => navigation.navigate('DonorHistoryScreen') },
//         { text: "Done", onPress: () => navigation.navigate('DonorDashboardScreen') }
//       ]);
//       setImages([]);
//       setComments('');
//       setScheduleTime(null);
//     } catch (err) {
//       Alert.alert("Error", err.message);
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
//       {/* Header */}
//       <View style={styles.topHeader}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
//           <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>New Donation</Text>
//         <View style={{ width: 40 }} />
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
//         {/* Step 1: Images */}
//         <SectionHeader title="Upload Photos"  />
//         <View style={styles.uploadRow}>
//           <TouchableOpacity style={styles.uploadBtn} onPress={openCamera}>
//             <MaterialCommunityIcons name="camera" size={26} color="#10B981" />
//             <Text style={styles.uploadBtnText}>Camera</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.uploadBtn} onPress={openGallery}>
//             <MaterialCommunityIcons name="image-multiple" size={26} color="#10B981" />
//             <Text style={styles.uploadBtnText}>Gallery</Text>
//           </TouchableOpacity>
//         </View>

//         {images.length > 0 && (
//           <ScrollView horizontal style={styles.previewScroll} showsHorizontalScrollIndicator={false}>
//             {images.map((img, index) => (
//               <View key={index} style={styles.previewContainer}>
//                 <Image source={{ uri: img }} style={styles.previewImage} />
//                 <TouchableOpacity style={styles.removeImg} onPress={() => setImages(images.filter((_, i) => i !== index))}>
//                    <MaterialCommunityIcons name="close-circle" size={20} color="#FA5252" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//           </ScrollView>
//         )}

//         {/* Step 2: Details */}
//         <SectionHeader title="Donation Details"  />
//         <View style={styles.card}>
//           <Text style={styles.label}>Quantity of items</Text>
//           <View style={styles.qtyRow}>
//             <TouchableOpacity style={styles.qtyBtn} onPress={() => setItemQty(Math.max(1, itemQty - 1))}>
//               <MaterialCommunityIcons name="minus" size={24} color="#0f172a" />
//             </TouchableOpacity>
//             <View style={styles.qtyDisplay}>
//               <Text style={styles.qtyText}>{itemQty}</Text>
//             </View>
//             <TouchableOpacity style={styles.qtyBtn} onPress={() => setItemQty(itemQty + 1)}>
//               <MaterialCommunityIcons name="plus" size={24} color="#0f172a" />
//             </TouchableOpacity>
//           </View>

//           <Text style={[styles.label, { marginTop: 20 }]}>Additional Comments</Text>
//           <TextInput
//             style={styles.textArea}
//             multiline
//             numberOfLines={4}
//             placeholder="Describe your items (e.g. 5 winter shirts, 2 blankets)"
//             placeholderTextColor="#94a3b8"
//             value={comments}
//             onChangeText={setComments}
//           />
//         </View>

//         {/* Step 3: Logistics */}
//         <SectionHeader title="Pickup Logistics"  />
        
//         <TouchableOpacity style={[styles.logisticBtn, latitude && styles.logisticBtnActive]} onPress={() => setMapVisible(true)}>
//           <View style={[styles.iconBox, latitude && { backgroundColor: '#dcfce7' }]}>
//             <MaterialCommunityIcons name="map-marker-radius" size={24} color={latitude ? "#10B981" : "#64748b"} />
//           </View>
//           <View style={{ flex: 1, marginLeft: 15 }}>
//             <Text style={styles.logisticTitle}>{latitude ? "Pickup Location Set" : "Select Pickup Point"}</Text>
//             <Text style={styles.logisticSub} numberOfLines={1}>{latitude ? "Location pinned on map" : "Tap to open map and pin location"}</Text>
//           </View>
//           <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
//         </TouchableOpacity>

//         {loadingWarehouse ? (
//           <ActivityIndicator color="#10B981" style={{ margin: 15 }} />
//         ) : warehouses.length > 0 && (
//           <View style={styles.warehouseCard}>
//             <View style={styles.warehouseHeader}>
//               <MaterialCommunityIcons name="office-building" size={20} color="#10B981" />
//               <Text style={styles.warehouseName}>{warehouses[0].WareHouseName}</Text>
//               <View style={styles.foundBadge}><Text style={styles.foundText}>Nearest</Text></View>
//             </View>
//             <Text style={styles.warehouseInfo}>Zone: {warehouses[0].ZoneName}  •  Distance: {Number(warehouses[0].DistanceKm).toFixed(2)} KM</Text>
//           </View>
//         )}

//         <TouchableOpacity style={[styles.logisticBtn, scheduleTime && styles.logisticBtnActive]} onPress={() => setShowPicker(true)}>
//           <View style={[styles.iconBox, scheduleTime && { backgroundColor: '#dcfce7' }]}>
//             <MaterialCommunityIcons name="clock-outline" size={24} color={scheduleTime ? "#10B981" : "#64748b"} />
//           </View>
//           <View style={{ flex: 1, marginLeft: 15 }}>
//             <Text style={styles.logisticTitle}>{scheduleTime ? "Time Scheduled" : "Schedule Pickup Time"}</Text>
//             <Text style={styles.logisticSub}>{scheduleTime ? scheduleTime.toLocaleString() : "Select date and time"}</Text>
//           </View>
//           <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
//         </TouchableOpacity>

//         <DateTimePickerModal
//           isVisible={showPicker}
//           mode="datetime"
//           onConfirm={date => { setScheduleTime(date); setShowPicker(false); }}
//           onCancel={() => setShowPicker(false)}
//         />

//         <TouchableOpacity 
//           style={[styles.submitBtn, saving && { opacity: 0.7 }]} 
//           onPress={handleSubmit}
//           disabled={saving}
//         >
//           {saving ? <ActivityIndicator color="#fff" /> : (
//             <>
//               <Text style={styles.submitBtnText}>SUBMIT DONATION</Text>
//               <MaterialCommunityIcons name="check-decagram" size={22} color="#fff" style={{ marginLeft: 10 }} />
//             </>
//           )}
//         </TouchableOpacity>

//       </ScrollView>

//       {/* Map Modal */}
//       <Modal visible={mapVisible} animationType="slide">
//         <View style={styles.mapRoot}>
//           <MapView
//             ref={useRef(null)}
//             provider={PROVIDER_GOOGLE}
//             style={StyleSheet.absoluteFill}
//             initialRegion={{ latitude: 33.6844, longitude: 73.0479, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
//             onPress={handleMapPress}
//           >
//             {pin && <Marker coordinate={pin} pinColor="#10B981" />}
//           </MapView>
//           <TouchableOpacity style={styles.mapClose} onPress={() => setMapVisible(false)}>
//             <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
//           </TouchableOpacity>
//           <View style={styles.mapBottom}>
//             <Text style={styles.mapTitle}>Select Pickup Location</Text>
//             <Text style={styles.mapSub}>Drop a pin exactly where the rider should arrive.</Text>
//             <TouchableOpacity style={styles.confirmBtn} onPress={confirmLocation}>
//               <Text style={styles.confirmBtnText}>Confirm Pickup Location</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const SectionHeader = ({ title, icon }) => (
//   <View style={styles.sectionHeader}>
//     <MaterialCommunityIcons name={icon} size={20} color="#10B981" />
//     <Text style={styles.sectionTitle}>{title}</Text>
//   </View>
// );

// const NavButton = ({ icon, label, active, onPress }) => (
//   <TouchableOpacity style={[styles.navBtn, active && styles.navBtnActive]} onPress={onPress}>
//     <MaterialCommunityIcons name={icon} size={24} color={active ? '#fff' : '#94a3b8'} />
//     {active && <Text style={styles.navLabel}>{label}</Text>}
//   </TouchableOpacity>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f8fafc' },
//   topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOpacity: 0.05, elevation: 5 },
//   backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
//   scrollContent: { padding: 20, paddingBottom: 150 },
//   sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, marginTop: 10 },
//   sectionTitle: { fontSize: 14, fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginLeft: 10 },
//   uploadRow: { flexDirection: 'row', gap: 15, marginBottom: 15 },
//   uploadBtn: { flex: 1, height: 80, backgroundColor: '#fff', borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
//   uploadBtnText: { fontSize: 12, fontWeight: '800', color: '#475569', marginTop: 5 },
//   previewScroll: { marginBottom: 25 },
//   previewContainer: { marginRight: 15, position: 'relative' },
//   previewImage: { width: 100, height: 100, borderRadius: 15 },
//   removeImg: { position: 'absolute', top: -5, right: -5, backgroundColor: '#fff', borderRadius: 10 },
//   card: { backgroundColor: '#fff', borderRadius: 25, padding: 20, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2, marginBottom: 25 },
//   label: { fontSize: 12, fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: 10, marginLeft: 5 },
//   qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
//   qtyBtn: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   qtyDisplay: { width: 80, height: 50, borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
//   qtyText: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
//   textArea: { backgroundColor: '#f8fafc', borderRadius: 15, padding: 15, fontSize: 15, color: '#0f172a', fontWeight: '600', height: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: '#e2e8f0' },
//   logisticBtn: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 25, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
//   logisticBtnActive: { borderColor: '#10B981', borderWidth: 1 },
//   iconBox: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   logisticTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
//   logisticSub: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
//   warehouseCard: { backgroundColor: '#fff', borderRadius: 20, padding: 15, marginBottom: 12, borderLeftWidth: 5, borderLeftColor: '#10B981', shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
//   warehouseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
//   warehouseName: { fontSize: 15, fontWeight: '800', color: '#0f172a', marginLeft: 10, flex: 1 },
//   foundBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
//   foundText: { fontSize: 10, fontWeight: '900', color: '#15803d', textTransform: 'uppercase' },
//   warehouseInfo: { fontSize: 12, color: '#64748b', marginLeft: 30 },
//   submitBtn: { backgroundColor: '#10B981', height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: '#10B981', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
//   submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
//   navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
//   navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 50, height: 70, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 10, paddingHorizontal: 10 },
//   navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
//   navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 100, height: 50 },
//   navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },
//   mapRoot: { flex: 1 },
//   mapClose: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 5 },
//   mapBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 30, shadowColor: '#000', shadowOpacity: 0.1, elevation: 10 },
//   mapTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
//   mapSub: { fontSize: 14, color: '#64748b', marginTop: 5, marginBottom: 25 },
//   confirmBtn: { backgroundColor: '#10B981', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
//   confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' }
// });

// export default AddDonationScreen;


import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import ImagePicker from 'react-native-image-crop-picker';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Dropdown } from 'react-native-element-dropdown';
import APIbase from '../../APIbase';


const { width } = Dimensions.get('window');
const BASE_URL = `${APIbase.BASE_URL}/api/`;

const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
const RECURRENCE_OPTIONS = [
  { label: 'No Recurrence (One-time)', value: 'NONE' },
  { label: 'Yearly', value: 'YEARLY' },
];

const isAllowedImage = (path) => {
  if (!path) return false;
  const ext = path.split('.').pop().toLowerCase().split('?')[0];
  return ALLOWED_IMAGE_EXTENSIONS.includes(ext);
};

const AddDonationScreen = ({ navigation, route }) => {
  const loggedInUser = route?.params?.user;
  const userId = loggedInUser?.UserId || '40';

  // Form States
  const [comments, setComments] = useState('');
  const [images, setImages] = useState([]);
  const [itemQty, setItemQty] = useState(1);
  const [scheduleTime, setScheduleTime] = useState(null);
  const [recurrenceType, setRecurrenceType] = useState('NONE');

  // Location & Warehouse States
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);

  // UI States
  const [saving, setSaving] = useState(false);
  const [loadingWarehouse, setLoadingWarehouse] = useState(false);
  const [mapVisible, setMapVisible] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  // Blocked donor popup state
  const [blockedInfo, setBlockedInfo] = useState(null);

  const [pin, setPin] = useState({ latitude: 33.6844, longitude: 73.0479 });

  const fetchNearestWarehouse = async (lat, lng) => {
    try {
      setLoadingWarehouse(true);
      const url = `${BASE_URL}Warehouse/GetNearestWarehouse?latitude=${lat}&longitude=${lng}`;
      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && data && data.WareHouseId) {
        setWarehouses([data]);
        setSelectedWarehouse(data);
      } else {
        setWarehouses([]);
        setSelectedWarehouse(null);
        Alert.alert('Notice', 'No warehouse found near this location.');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not connect to the server.');
    } finally {
      setLoadingWarehouse(false);
    }
  };

  const openCamera = async () => {
    try {
      const img = await ImagePicker.openCamera({ width: 500, height: 500, cropping: true });
      if (img?.path) {
        if (!isAllowedImage(img.path)) {
          Alert.alert('Invalid Format', `Only ${ALLOWED_IMAGE_EXTENSIONS.join(', ')} files are allowed.`);
          return;
        }
        setImages(prev => [...prev, img.path]);
      }
    } catch (e) { console.log(e); }
  };

  const openGallery = async () => {
    try {
      const result = await ImagePicker.openPicker({ multiple: true, mediaType: 'photo' });
      if (Array.isArray(result)) {
        const valid = result.filter(x => x?.path && isAllowedImage(x.path));
        const invalid = result.length - valid.length;
        if (invalid > 0) {
          Alert.alert('Some files skipped', `${invalid} file(s) had unsupported formats and were skipped. Allowed: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`);
        }
        setImages(prev => [...prev, ...valid.map(x => x.path)]);
      }
    } catch (e) { console.log(e); }
  };

  const handleMapPress = e => {
    const coord = e?.nativeEvent?.coordinate;
    if (coord) setPin(coord);
  };

  const confirmLocation = () => {
    setLatitude(pin.latitude);
    setLongitude(pin.longitude);
    setMapVisible(false);
    fetchNearestWarehouse(pin.latitude, pin.longitude);
  };

  const handleSubmit = async () => {
    if (images.length === 0) { Alert.alert('Error', 'Please upload at least one photo'); return; }
    if (!comments.trim()) { Alert.alert('Error', 'Comments are required'); return; }
    if (!selectedWarehouse) { Alert.alert('Error', 'Please pick a location first.'); return; }
    if (!scheduleTime) { Alert.alert('Error', 'Please select a pickup time'); return; }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('UserId', userId.toString());
      formData.append('WareHouseId', selectedWarehouse.WareHouseId.toString());
      formData.append('ItemQty', itemQty.toString());
      formData.append('Comments', comments);
      formData.append('ScheduledTime', scheduleTime.toISOString());
      formData.append('RecurrenceType', recurrenceType);
      formData.append('Latitude', latitude.toString());
      formData.append('Longitude', longitude.toString());

      images.forEach((imagePath, index) => {
        const fileName = imagePath.split('/').pop();
        formData.append('files', {
          uri: imagePath,
          name: fileName || `photo_${index}.jpg`,
          type: 'image/jpeg',
        });
      });

      const response = await fetch(`${BASE_URL}Donor/AddDonorRequest`, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      const result = await response.json();

      // Handle blocked donor response
      if (!response.ok) {
        if (result?.BlockedReason || result?.Message?.includes('blocked')) {
          setBlockedInfo({
            message: result.Message || 'You are blocked from creating donation requests.',
            reason: result.BlockedReason || '',
            blockedAt: result.BlockedAt || '',
          });
          return;
        }
        if (result?.Errors && Array.isArray(result.Errors)) {
          throw new Error(result.Errors.join('\n'));
        }
        throw new Error(result?.Message || 'Submission failed');
      }

      // Determine if it was scheduled or immediate
      const isScheduled = scheduleTime > new Date();
      Alert.alert(
        'Success',
        isScheduled
          ? 'Donation scheduled successfully! It will become active at the selected time.'
          : 'Donation submitted successfully!',
        [
          { text: 'View History', onPress: () => navigation.navigate('DonorHistoryScreen') },
          { text: 'Done', onPress: () => navigation.navigate('DonorDashboardScreen') },
        ],
      );
      setImages([]);
      setComments('');
      setScheduleTime(null);
      setRecurrenceType('NONE');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const isScheduledRequest = scheduleTime && scheduleTime > new Date();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Blocked Donor Modal */}
      <Modal visible={!!blockedInfo} transparent animationType="fade">
        <View style={styles.blockedOverlay}>
          <View style={styles.blockedModal}>
            <View style={styles.blockedIconBox}>
              <MaterialCommunityIcons name="cancel" size={40} color="#ef4444" />
            </View>
            <Text style={styles.blockedTitle}>Account Blocked</Text>
            <Text style={styles.blockedMessage}>
              {blockedInfo?.message}
            </Text>
            {!!blockedInfo?.reason && (
              <View style={styles.blockedReasonBox}>
                <Text style={styles.blockedReasonLabel}>Reason</Text>
                <Text style={styles.blockedReasonText}>{blockedInfo.reason}</Text>
              </View>
            )}
            {!!blockedInfo?.blockedAt && (
              <Text style={styles.blockedAtText}>
                Blocked on: {new Date(blockedInfo.blockedAt).toLocaleDateString()}
              </Text>
            )}
            <TouchableOpacity
              style={styles.blockedCloseBtn}
              onPress={() => setBlockedInfo(null)}
            >
              <Text style={styles.blockedCloseBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Donation</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Step 1: Images */}
        <SectionHeader title="Upload Photos" />
        <View style={styles.uploadRow}>
          <TouchableOpacity style={styles.uploadBtn} onPress={openCamera}>
            <MaterialCommunityIcons name="camera" size={26} color="#10B981" />
            <Text style={styles.uploadBtnText}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.uploadBtn} onPress={openGallery}>
            <MaterialCommunityIcons name="image-multiple" size={26} color="#10B981" />
            <Text style={styles.uploadBtnText}>Gallery</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.formatHint}>
          Allowed formats: {ALLOWED_IMAGE_EXTENSIONS.join(', ')}
        </Text>

        {images.length > 0 && (
          <ScrollView horizontal style={styles.previewScroll} showsHorizontalScrollIndicator={false}>
            {images.map((img, index) => (
              <View key={index} style={styles.previewContainer}>
                <Image source={{ uri: img }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.removeImg}
                  onPress={() => setImages(images.filter((_, i) => i !== index))}
                >
                  <MaterialCommunityIcons name="close-circle" size={20} color="#FA5252" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Step 2: Details */}
        <SectionHeader title="Donation Details" />
        <View style={styles.card}>
          <Text style={styles.label}>Quantity of items</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setItemQty(Math.max(1, itemQty - 1))}>
              <MaterialCommunityIcons name="minus" size={24} color="#0f172a" />
            </TouchableOpacity>
            <View style={styles.qtyDisplay}>
              <Text style={styles.qtyText}>{itemQty}</Text>
            </View>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setItemQty(itemQty + 1)}>
              <MaterialCommunityIcons name="plus" size={24} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { marginTop: 20 }]}>Additional Comments</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={4}
            placeholder="Describe your items (e.g. 5 winter shirts, 2 blankets)"
            placeholderTextColor="#94a3b8"
            value={comments}
            onChangeText={setComments}
          />
        </View>

        {/* Step 3: Logistics */}
        <SectionHeader title="Pickup Logistics" />

        <TouchableOpacity
          style={[styles.logisticBtn, latitude && styles.logisticBtnActive]}
          onPress={() => setMapVisible(true)}
        >
          <View style={[styles.iconBox, latitude && { backgroundColor: '#dcfce7' }]}>
            <MaterialCommunityIcons name="map-marker-radius" size={24} color={latitude ? '#10B981' : '#64748b'} />
          </View>
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text style={styles.logisticTitle}>{latitude ? 'Pickup Location Set' : 'Select Pickup Point'}</Text>
            <Text style={styles.logisticSub}>{latitude ? 'Location pinned on map' : 'Tap to open map and pin location'}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>

        {loadingWarehouse ? (
          <ActivityIndicator color="#10B981" style={{ margin: 15 }} />
        ) : warehouses.length > 0 && (
          <View style={styles.warehouseCard}>
            <View style={styles.warehouseHeader}>
              <MaterialCommunityIcons name="office-building" size={20} color="#10B981" />
              <Text style={styles.warehouseName}>{warehouses[0].WareHouseName}</Text>
              <View style={styles.foundBadge}><Text style={styles.foundText}>Nearest</Text></View>
            </View>
            <Text style={styles.warehouseInfo}>
              Zone: {warehouses[0].ZoneName}  •  Distance: {Number(warehouses[0].DistanceKm).toFixed(2)} KM
            </Text>
          </View>
        )}

        {/* Schedule Time */}
        <TouchableOpacity
          style={[styles.logisticBtn, scheduleTime && styles.logisticBtnActive]}
          onPress={() => setShowPicker(true)}
        >
          <View style={[styles.iconBox, scheduleTime && { backgroundColor: '#dcfce7' }]}>
            <MaterialCommunityIcons name="clock-outline" size={24} color={scheduleTime ? '#10B981' : '#64748b'} />
          </View>
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text style={styles.logisticTitle}>{scheduleTime ? 'Time Scheduled' : 'Schedule Pickup Time'}</Text>
            <Text style={styles.logisticSub}>
              {scheduleTime ? scheduleTime.toLocaleString() : 'Select date and time'}
            </Text>
          </View>
          {isScheduledRequest && (
            <View style={styles.scheduledChip}>
              <MaterialCommunityIcons name="clock" size={12} color="#d97706" />
              <Text style={styles.scheduledChipText}>Scheduled</Text>
            </View>
          )}
          <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>

        <DateTimePickerModal
          isVisible={showPicker}
          mode="datetime"
          onConfirm={date => { setScheduleTime(date); setShowPicker(false); }}
          onCancel={() => setShowPicker(false)}
        />

        {/* Recurrence */}
        {isScheduledRequest && (
          <View style={styles.recurrenceCard}>
            <View style={styles.recurrenceHeader}>
              <MaterialCommunityIcons name="repeat" size={20} color="#6366f1" />
              <Text style={styles.recurrenceTitle}>Recurrence</Text>
            </View>
            <Dropdown
              style={styles.recurrenceDropdown}
              placeholderStyle={styles.dropPlaceholder}
              selectedTextStyle={styles.dropSelected}
              data={RECURRENCE_OPTIONS}
              labelField="label"
              valueField="value"
              placeholder="Select recurrence"
              value={recurrenceType}
              onChange={item => setRecurrenceType(item.value)}
            />
            {recurrenceType === 'YEARLY' && (
              <View style={styles.recurrenceNote}>
                <MaterialCommunityIcons name="information-outline" size={14} color="#6366f1" />
                <Text style={styles.recurrenceNoteText}>
                  A new donation will be auto-scheduled next year at the same time.
                </Text>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitBtn, saving && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#fff" /> : (
            <>
              <Text style={styles.submitBtnText}>
                {isScheduledRequest ? 'SCHEDULE DONATION' : 'SUBMIT DONATION'}
              </Text>
              <MaterialCommunityIcons
                name={isScheduledRequest ? 'calendar-clock' : 'check-decagram'}
                size={22}
                color="#fff"
                style={{ marginLeft: 10 }}
              />
            </>
          )}
        </TouchableOpacity>

      </ScrollView>

      {/* Map Modal */}
      <Modal visible={mapVisible} animationType="slide">
        <View style={styles.mapRoot}>
          <MapView
            ref={useRef(null)}
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFill}
            initialRegion={{ latitude: 33.6844, longitude: 73.0479, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
            onPress={handleMapPress}
          >
            {pin && <Marker coordinate={pin} pinColor="#10B981" />}
          </MapView>
          <TouchableOpacity style={styles.mapClose} onPress={() => setMapVisible(false)}>
            <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
          </TouchableOpacity>
          <View style={styles.mapBottom}>
            <Text style={styles.mapTitle}>Select Pickup Location</Text>
            <Text style={styles.mapSub}>Drop a pin exactly where the rider should arrive.</Text>
            <TouchableOpacity style={styles.confirmBtn} onPress={confirmLocation}>
              <Text style={styles.confirmBtnText}>Confirm Pickup Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const SectionHeader = ({ title }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  topHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff',
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    shadowColor: '#000', shadowOpacity: 0.05, elevation: 5,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  scrollContent: { padding: 20, paddingBottom: 60 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginTop: 10 },
  sectionTitle: { fontSize: 13, fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 },
  uploadRow: { flexDirection: 'row', gap: 15, marginBottom: 8 },
  uploadBtn: { flex: 1, height: 80, backgroundColor: '#fff', borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
  uploadBtnText: { fontSize: 12, fontWeight: '800', color: '#475569', marginTop: 5 },
  formatHint: { fontSize: 11, color: '#94a3b8', fontWeight: '600', marginBottom: 14, marginLeft: 4 },
  previewScroll: { marginBottom: 25 },
  previewContainer: { marginRight: 15, position: 'relative' },
  previewImage: { width: 100, height: 100, borderRadius: 15 },
  removeImg: { position: 'absolute', top: -5, right: -5, backgroundColor: '#fff', borderRadius: 10 },
  card: { backgroundColor: '#fff', borderRadius: 25, padding: 20, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2, marginBottom: 25 },
  label: { fontSize: 12, fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: 10, marginLeft: 5 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  qtyBtn: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  qtyDisplay: { width: 80, height: 50, borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  qtyText: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  textArea: { backgroundColor: '#f8fafc', borderRadius: 15, padding: 15, fontSize: 15, color: '#0f172a', fontWeight: '600', height: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: '#e2e8f0' },
  logisticBtn: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 25, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
  logisticBtnActive: { borderColor: '#10B981', borderWidth: 1 },
  iconBox: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  logisticTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  logisticSub: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  scheduledChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbeb', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4, marginRight: 8, gap: 3 },
  scheduledChipText: { fontSize: 10, fontWeight: '800', color: '#d97706' },
  warehouseCard: { backgroundColor: '#fff', borderRadius: 20, padding: 15, marginBottom: 12, borderLeftWidth: 5, borderLeftColor: '#10B981', shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
  warehouseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  warehouseName: { fontSize: 15, fontWeight: '800', color: '#0f172a', marginLeft: 10, flex: 1 },
  foundBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  foundText: { fontSize: 10, fontWeight: '900', color: '#15803d', textTransform: 'uppercase' },
  warehouseInfo: { fontSize: 12, color: '#64748b', marginLeft: 30 },
  recurrenceCard: { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2, borderLeftWidth: 4, borderLeftColor: '#6366f1' },
  recurrenceHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  recurrenceTitle: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
  recurrenceDropdown: { backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 14, height: 48 },
  dropPlaceholder: { color: '#94a3b8', fontSize: 14 },
  dropSelected: { color: '#0f172a', fontSize: 14, fontWeight: '700' },
  recurrenceNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 10, backgroundColor: '#ede9fe', borderRadius: 10, padding: 10 },
  recurrenceNoteText: { fontSize: 12, color: '#4f46e5', fontWeight: '600', flex: 1 },
  submitBtn: { backgroundColor: '#10B981', height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: '#10B981', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  // Map
  mapRoot: { flex: 1 },
  mapClose: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  mapBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 30, shadowColor: '#000', shadowOpacity: 0.1, elevation: 10 },
  mapTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  mapSub: { fontSize: 14, color: '#64748b', marginTop: 5, marginBottom: 25 },
  confirmBtn: { backgroundColor: '#10B981', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  // Blocked Modal
  blockedOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  blockedModal: { backgroundColor: '#fff', borderRadius: 25, padding: 28, width: '100%', alignItems: 'center' },
  blockedIconBox: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fef2f2', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  blockedTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginBottom: 8 },
  blockedMessage: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22, fontWeight: '600', marginBottom: 16 },
  blockedReasonBox: { backgroundColor: '#fef2f2', borderRadius: 12, padding: 12, width: '100%', marginBottom: 8 },
  blockedReasonLabel: { fontSize: 11, fontWeight: '900', color: '#ef4444', textTransform: 'uppercase', marginBottom: 4 },
  blockedReasonText: { fontSize: 13, color: '#7f1d1d', fontWeight: '700' },
  blockedAtText: { fontSize: 12, color: '#94a3b8', fontWeight: '600', marginBottom: 20 },
  blockedCloseBtn: { backgroundColor: '#f1f5f9', borderRadius: 15, paddingHorizontal: 30, paddingVertical: 12 },
  blockedCloseBtnText: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
});

export default AddDonationScreen;