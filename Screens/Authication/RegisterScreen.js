// // import React, { useState, useRef, useEffect } from 'react';
// // import {
// //   View,
// //   Text,
// //   TextInput,
// //   TouchableOpacity,
// //   StyleSheet,
// //   ScrollView,
// //   ActivityIndicator,
// //   Alert,
// //   Animated,
// //   KeyboardAvoidingView,
// //   Platform,
// //   StatusBar,
// //   Modal,
// //   Dimensions,
// // } from 'react-native';
// // import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
// // import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// // // --- CONFIGURATION ---
// // const { width, height } = Dimensions.get('window');
// // const BASE_URL = `${APIbase.BASE_URL}/api/`; // Updated to match LoginScreen BASE_URL
// // const SIGNUP_ENDPOINT = `${BASE_URL}SignUp/SignUpUser`; 
// // const GOOGLE_API_KEY = 'AIzaSyCdmIHvKSHu-vKEeN0hcvjQrOtr8row6qE';

// // const ROLES = [
// //   { label: 'Donor', value: 1, icon: 'hand-heart' },
// //   { label: 'Donee', value: 2, icon: 'account-heart' },
// //   { label: 'Rider', value: 3, icon: 'bike' },
// // ];

// // const DEFAULT_REGION = {
// //   latitude: 33.6844, longitude: 73.0479,
// //   latitudeDelta: 0.05, longitudeDelta: 0.05,
// // };

// // export default function RegisterScreen({ navigation }) {
// //   // --- STATE ---
// //   const [form, setForm] = useState({
// //     name: '', email: '', password: '', phoneNo: '',
// //     roleId: null, latitude: '', longitude: '',
// //   });
// //   const [showPassword, setShowPassword] = useState(false);
// //   const [loading, setLoading] = useState(false);
// //   const [errors, setErrors] = useState({});
// //   const [mapVisible, setMapVisible] = useState(false);
// //   const [pinCoord, setPinCoord] = useState(null);
// //   const [pinAddress, setPinAddress] = useState('');
// //   const [mapLoading, setMapLoading] = useState(false);

// //   // --- REFS ---
// //   const fadeAnim = useRef(new Animated.Value(0)).current;
// //   const slideAnim = useRef(new Animated.Value(30)).current;
// //   const mapRef = useRef(null);
// //   const mapReady = useRef(false);
// //   const pendingRegion = useRef(null);

// //   // --- EFFECTS ---
// //   useEffect(() => {
// //     Animated.parallel([
// //       Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
// //       Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true })
// //     ]).start();
// //   }, []);

// //   // --- LOGIC ---
// //   const setField = (key, value) => {
// //     setForm(prev => ({ ...prev, [key]: value }));
// //     if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
// //   };

// //   const validate = () => {
// //     const e = {};
// //     if (!form.name.trim()) e.name = 'Name is required';
// //     if (!form.email.trim()) e.email = 'Email is required';
// //     else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
// //     if (!form.password.trim()) e.password = 'Password is required';
// //     else if (form.password.length < 6) e.password = 'At least 6 characters';
// //     if (!form.phoneNo.trim()) e.phoneNo = 'Phone number is required';
// //     if (!form.roleId) e.roleId = 'Please select your role';
// //     if (!form.latitude || !form.longitude) e.location = 'Please pin your location';
// //     setErrors(e);
// //     return Object.keys(e).length === 0;
// //   };

// //   const handleMapReady = () => {
// //     mapReady.current = true;
// //     if (pendingRegion.current) {
// //       mapRef.current?.animateToRegion(pendingRegion.current, 1000);
// //       pendingRegion.current = null;
// //     }
// //   };

// //   const handleMapPress = async (e) => {
// //     const { latitude, longitude } = e.nativeEvent.coordinate;
// //     setPinCoord({ latitude, longitude });
// //     setMapLoading(true);
// //     try {
// //       const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`;
// //       const res = await fetch(url);
// //       const json = await res.json();
// //       setPinAddress(json.results?.[0]?.formatted_address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
// //     } catch {
// //       setPinAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
// //     } finally {
// //       setMapLoading(false);
// //     }
// //   };

// //   const confirmLocation = () => {
// //     if (!pinCoord) return;
// //     setField('latitude', pinCoord.latitude.toString());
// //     setField('longitude', pinCoord.longitude.toString());
// //     setMapVisible(false);
// //   };

// //   const handleSignUp = async () => {
// //     if (!validate()) return;
// //     setLoading(true);
// //     try {
// //       const payload = {
// //         Name: form.name.trim(),
// //         Email: form.email.trim().toLowerCase(),
// //         Password: form.password,
// //         PhoneNo: form.phoneNo.trim(),
// //         RoleId: form.roleId,
// //         Latitude: parseFloat(form.latitude),
// //         Longitude: parseFloat(form.longitude),
// //       };

// //       const response = await fetch(SIGNUP_ENDPOINT, {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify(payload),
// //       });

// //       const data = await response.json();
// //       if (response.ok) {
// //         Alert.alert(' Success!', 'Your account has been created successfully.', [
// //           { text: 'Login Now', onPress: () => navigation.navigate('LoginScreen') },
// //         ]);
// //       } else {
// //         Alert.alert('Registration Failed', data.Message || 'Something went wrong');
// //       }
// //     } catch (err) {
// //       Alert.alert('Network Error', 'Check your internet connection.');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const hasLocation = !!(form.latitude && form.longitude);

// //   return (
// //     <View style={styles.container}>
// //       <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
// //         <View style={styles.overlay} />
// //         <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
// //           <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

// //             {/* Header */}
// //             <View style={styles.header}>
// //               <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
// //                 <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
// //               </TouchableOpacity>
// //               <Text style={styles.brandText}>
// //                 Charity <Text style={styles.brandHighlight}>Cloth</Text> The Poor
// //               </Text>
// //               <Text style={styles.tagline}>Join our mission of kindness</Text>
// //             </View>

// //             {/* Form Card */}
// //             <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
// //               <Text style={styles.cardTitle}>Create Account</Text>

// //               <InputGroup label="Full Name" icon="account-outline" error={errors.name}>
// //                 <TextInput
// //                   style={styles.input}
// //                   placeholder="Enter your Name"
// //                   value={form.name}
// //                   onChangeText={v => setField('name', v)}
// //                   placeholderTextColor="#94a3b8"
// //                 />
// //               </InputGroup>

// //               <InputGroup label="Email Address" icon="email-outline" error={errors.email}>
// //                 <TextInput
// //                   style={styles.input}
// //                   placeholder="Enter Your Email"
// //                   value={form.email}
// //                   onChangeText={v => setField('email', v)}
// //                   keyboardType="email-address"
// //                   autoCapitalize="none"
// //                   placeholderTextColor="#94a3b8"
// //                 />
// //               </InputGroup>

// //               <InputGroup label="Phone Number" icon="phone-outline" error={errors.phoneNo}>
// //                 <TextInput
// //                   style={styles.input}
// //                   placeholder="+92 300 1234567"
// //                   value={form.phoneNo}
// //                   onChangeText={v => setField('phoneNo', v)}
// //                   keyboardType="phone-pad"
// //                   placeholderTextColor="#94a3b8"
// //                 />
// //               </InputGroup>

// //               <InputGroup label="Password" icon="lock-outline" error={errors.password}>
// //                 <TextInput
// //                   style={styles.input}
// //                   placeholder="••••••••"
// //                   secureTextEntry={!showPassword}
// //                   value={form.password}
// //                   onChangeText={v => setField('password', v)}
// //                   placeholderTextColor="#94a3b8"
// //                 />
// //                 <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
// //                   <MaterialCommunityIcons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#64748b" />
// //                 </TouchableOpacity>
// //               </InputGroup>

// //               {/* Role Selection */}
// //               <View style={styles.roleContainer}>
// //                 <Text style={styles.label}>Register As</Text>
// //                 <View style={styles.roleRow}>
// //                   {ROLES.map(role => (
// //                     <TouchableOpacity
// //                       key={role.value}
// //                       style={[styles.roleChip, form.roleId === role.value && styles.roleChipActive]}
// //                       onPress={() => setField('roleId', role.value)}
// //                     >
// //                       <MaterialCommunityIcons 
// //                         name={role.icon} 
// //                         size={22} 
// //                         color={form.roleId === role.value ? '#fff' : '#64748b'} 
// //                       />
// //                       <Text style={[styles.roleLabel, form.roleId === role.value && styles.roleLabelActive]}>
// //                         {role.label}
// //                       </Text>
// //                     </TouchableOpacity>
// //                   ))}
// //                 </View>
// //                 {errors.roleId && <Text style={styles.errorText}>{errors.roleId}</Text>}
// //               </View>

// //               {/* Location Picker */}
// //               <View style={styles.locationContainer}>
// //                 <Text style={styles.label}>Pickup Location</Text>
// //                 <TouchableOpacity 
// //                   style={[styles.locationBtn, hasLocation && styles.locationBtnActive, errors.location && styles.locationBtnError]} 
// //                   onPress={() => setMapVisible(true)}
// //                 >
// //                   <MaterialCommunityIcons 
// //                     name={hasLocation ? "map-check" : "map-marker-radius"} 
// //                     size={24} 
// //                     color={hasLocation ? "#10B981" : "#64748b"} 
// //                   />
// //                   <View style={{ flex: 1, marginLeft: 12 }}>
// //                     <Text style={[styles.locationBtnTitle, hasLocation && { color: '#10B981' }]}>
// //                       {hasLocation ? "Location Set" : "Select Location"}
// //                     </Text>
// //                     <Text style={styles.locationBtnSub} numberOfLines={1}>
// //                       {hasLocation ? (pinAddress || "Coordinate Pinned") : "Tap to open map"}
// //                     </Text>
// //                   </View>
// //                   <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
// //                 </TouchableOpacity>
// //                 {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
// //               </View>

// //               <TouchableOpacity
// //                 style={[styles.submitBtn, loading && { opacity: 0.7 }]}
// //                 onPress={handleSignUp}
// //                 disabled={loading}
// //               >
// //                 {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>CREATE ACCOUNT</Text>}
// //               </TouchableOpacity>

// //               <View style={styles.footer}>
// //                 <Text style={styles.footerText}>Already have an account? </Text>
// //                 <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
// //                   <Text style={styles.loginText}>Sign In</Text>
// //                 </TouchableOpacity>
// //               </View>
// //             </Animated.View>
// //           </ScrollView>
// //         </KeyboardAvoidingView>

// //       {/* Map Modal */}
// //       <Modal visible={mapVisible} animationType="slide">
// //         <View style={styles.mapRoot}>
// //           <MapView
// //             ref={mapRef}
// //             style={StyleSheet.absoluteFill}
// //             provider={PROVIDER_GOOGLE}
// //             initialRegion={DEFAULT_REGION}
// //             onMapReady={handleMapReady}
// //             onPress={handleMapPress}
// //           >
// //             {pinCoord && <Marker coordinate={pinCoord} pinColor="#10B981" />}
// //           </MapView>

// //           <TouchableOpacity style={styles.mapClose} onPress={() => setMapVisible(false)}>
// //             <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
// //           </TouchableOpacity>

// //           <View style={styles.mapBottom}>
// //             <Text style={styles.mapTitle}>Pin your location</Text>
// //             <Text style={styles.mapAddress} numberOfLines={2}>
// //               {mapLoading ? "Finding address..." : (pinAddress || "Tap on map to select")}
// //             </Text>
// //             <TouchableOpacity 
// //               style={[styles.confirmBtn, !pinCoord && { backgroundColor: '#cbd5e1' }]} 
// //               onPress={confirmLocation}
// //               disabled={!pinCoord}
// //             >
// //               <Text style={styles.confirmBtnText}>Confirm Location</Text>
// //             </TouchableOpacity>
// //           </View>
// //         </View>
// //       </Modal>
// //     </View>
// //   );
// // }

// // const InputGroup = ({ label, icon, children, error }) => (
// //   <View style={styles.inputGroup}>
// //     <Text style={styles.label}>{label}</Text>
// //     <View style={[styles.inputWrapper, error && { borderColor: '#FA5252' }]}>
// //       <MaterialCommunityIcons name={icon} size={20} color="#64748b" style={{ marginRight: 10 }} />
// //       {children}
// //     </View>
// //     {error && <Text style={styles.errorText}>{error}</Text>}
// //   </View>
// // );

// // const styles = StyleSheet.create({
// //   container: { flex: 1 },
// //   bgImage: { width: width, height: height },
// //   overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.75)' },
// //   keyboardView: { flex: 1 },
// //   scrollContent: { padding: 25, paddingTop: 50 },
// //   header: { marginBottom: 30 },
// //   backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
// //   brandText: { fontSize: 26, color: '#fff', fontWeight: '300', fontStyle: 'italic' },
// //   brandHighlight: { color: '#10B981', fontWeight: '800' },
// //   tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 5 },
// //   card: { backgroundColor: '#fff', borderRadius: 30, padding: 25, paddingBottom: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 15 },
// //   cardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', marginBottom: 25, textAlign: 'center' },
// //   inputGroup: { marginBottom: 15 },
// //   label: { fontSize: 12, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, marginLeft: 5 },
// //   inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 15, height: 50 },
// //   input: { flex: 1, fontSize: 15, color: '#0f172a', fontWeight: '600' },
// //   errorText: { color: '#FA5252', fontSize: 11, marginTop: 5, marginLeft: 5, fontWeight: '600' },
// //   roleContainer: { marginBottom: 20 },
// //   roleRow: { flexDirection: 'row', gap: 10 },
// //   roleChip: { flex: 1, height: 60, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
// //   roleChipActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
// //   roleLabel: { fontSize: 12, fontWeight: '700', color: '#64748b', marginTop: 4 },
// //   roleLabelActive: { color: '#fff' },
// //   locationContainer: { marginBottom: 25 },
// //   locationBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0', padding: 15 },
// //   locationBtnActive: { borderColor: '#10B981', backgroundColor: '#f0fdf4' },
// //   locationBtnError: { borderColor: '#FA5252' },
// //   locationBtnTitle: { fontSize: 14, fontWeight: '800', color: '#475569' },
// //   locationBtnSub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
// //   submitBtn: { backgroundColor: '#10B981', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', shadowColor: '#10B981', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
// //   submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
// //   footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
// //   footerText: { color: '#64748b', fontSize: 14 },
// //   loginText: { color: '#10B981', fontWeight: '800', fontSize: 14 },
// //   mapRoot: { flex: 1 },
// //   mapClose: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 5 },
// //   mapBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 10 },
// //   mapTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 10 },
// //   mapAddress: { fontSize: 14, color: '#64748b', marginBottom: 20 },
// //   confirmBtn: { backgroundColor: '#10B981', height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
// //   confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' }
// // });

// import React, { useState, useRef, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   Animated,
//   KeyboardAvoidingView,
//   Platform,
//   StatusBar,
//   Modal,
//   Dimensions,
//   ImageBackground,
// } from 'react-native';
// import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// // --- CONFIGURATION ---
// const { width, height } = Dimensions.get('window');
// const BASE_URL = `${APIbase.BASE_URL}/api/`; // Updated to match LoginScreen BASE_URL
// const SIGNUP_ENDPOINT = `${BASE_URL}SignUp/SignUpUser`;
// const GOOGLE_API_KEY = 'AIzaSyCdmIHvKSHu-vKEeN0hcvjQrOtr8row6qE';

// const ROLES = [
//   { label: 'Donor', value: 1, icon: 'hand-heart' },
//   { label: 'Donee', value: 2, icon: 'account-heart' },
//   { label: 'Rider', value: 3, icon: 'bike' },
// ];

// const DEFAULT_REGION = {
//   latitude: 33.6844, longitude: 73.0479,
//   latitudeDelta: 0.05, longitudeDelta: 0.05,
// };

// export default function RegisterScreen({ navigation }) {
//   // --- STATE ---
//   const [form, setForm] = useState({
//     name: '', email: '', password: '', phoneNo: '',
//     roleId: null, latitude: '', longitude: '',
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [mapVisible, setMapVisible] = useState(false);
//   const [pinCoord, setPinCoord] = useState(null);
//   const [pinAddress, setPinAddress] = useState('');
//   const [mapLoading, setMapLoading] = useState(false);

//   // --- REFS ---
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(30)).current;
//   const mapRef = useRef(null);
//   const mapReady = useRef(false);
//   const pendingRegion = useRef(null);

//   // --- EFFECTS ---
//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
//       Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true })
//     ]).start();
//   }, []);

//   // --- LOGIC ---
//   const setField = (key, value) => {
//     setForm(prev => ({ ...prev, [key]: value }));
//     if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
//   };

//   const validate = () => {
//     const e = {};
//     if (!form.name.trim()) e.name = 'Name is required';
//     if (!form.email.trim()) e.email = 'Email is required';
//     else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
//     if (!form.password.trim()) e.password = 'Password is required';
//     else if (form.password.length < 6) e.password = 'At least 6 characters';
//     if (!form.phoneNo.trim()) e.phoneNo = 'Phone number is required';
//     if (!form.roleId) e.roleId = 'Please select your role';
//     if (!form.latitude || !form.longitude) e.location = 'Please pin your location';
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const handleMapReady = () => {
//     mapReady.current = true;
//     if (pendingRegion.current) {
//       mapRef.current?.animateToRegion(pendingRegion.current, 1000);
//       pendingRegion.current = null;
//     }
//   };

//   const handleMapPress = async (e) => {
//     const { latitude, longitude } = e.nativeEvent.coordinate;
//     setPinCoord({ latitude, longitude });
//     setMapLoading(true);
//     try {
//       const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`;
//       const res = await fetch(url);
//       const json = await res.json();
//       setPinAddress(json.results?.[0]?.formatted_address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
//     } catch {
//       setPinAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
//     } finally {
//       setMapLoading(false);
//     }
//   };

//   const confirmLocation = () => {
//     if (!pinCoord) return;
//     setField('latitude', pinCoord.latitude.toString());
//     setField('longitude', pinCoord.longitude.toString());
//     setMapVisible(false);
//   };

//   const handleSignUp = async () => {
//     if (!validate()) return;
//     setLoading(true);
//     try {
//       const payload = {
//         Name: form.name.trim(),
//         Email: form.email.trim().toLowerCase(),
//         Password: form.password,
//         PhoneNo: form.phoneNo.trim(),
//         RoleId: form.roleId,
//         Latitude: parseFloat(form.latitude),
//         Longitude: parseFloat(form.longitude),
//       };

//       const response = await fetch(SIGNUP_ENDPOINT, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload),
//       });

//       const data = await response.json();
//       if (response.ok) {
//         Alert.alert(' Success!', 'Your account has been created successfully.', [
//           { text: 'Login Now', onPress: () => navigation.navigate('LoginScreen') },
//         ]);
//       } else {
//         Alert.alert('Registration Failed', data.Message || 'Something went wrong');
//       }
//     } catch (err) {
//       Alert.alert('Network Error', 'Check your internet connection.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const hasLocation = !!(form.latitude && form.longitude);

//   const openMap = () => {
//     setMapVisible(true);
//     let currentCoord = pinCoord;
//     if (!currentCoord && form.latitude && form.longitude) {
//       currentCoord = {
//         latitude: parseFloat(form.latitude),
//         longitude: parseFloat(form.longitude),
//       };
//       setPinCoord(currentCoord);
//     }

//     if (currentCoord) {
//       const region = {
//         latitude: currentCoord.latitude,
//         longitude: currentCoord.longitude,
//         latitudeDelta: 0.01,
//         longitudeDelta: 0.01,
//       };
//       if (mapReady.current) {
//         setTimeout(() => {
//           mapRef.current?.animateToRegion(region, 1000);
//         }, 100);
//       } else {
//         pendingRegion.current = region;
//       }
//     }
//   };

//   return (
//     <ImageBackground
//       source={require('../../assets/onboarding_donate_clothes_1778534759412.png')}
//       style={styles.container}
//       blurRadius={3}
//     >
//       <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
//       <View style={styles.overlay} />
//       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
//         <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

//           {/* Header */}
//           <View style={styles.header}>
//             <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
//               <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
//             </TouchableOpacity>
//             <Text style={styles.brandText}>
//               Charity <Text style={styles.brandHighlight}>Cloth</Text> The Poor
//             </Text>
//             <Text style={styles.tagline}>Join our mission of kindness</Text>
//           </View>

//           {/* Form Card */}
//           <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
//             <Text style={styles.cardTitle}>Create Account</Text>

//             <InputGroup label="Full Name" icon="account-outline" error={errors.name}>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter your Name"
//                 value={form.name}
//                 onChangeText={v => setField('name', v)}
//                 placeholderTextColor="#94a3b8"
//               />
//             </InputGroup>

//             <InputGroup label="Email Address" icon="email-outline" error={errors.email}>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter Your Email"
//                 value={form.email}
//                 onChangeText={v => setField('email', v)}
//                 keyboardType="email-address"
//                 autoCapitalize="none"
//                 placeholderTextColor="#94a3b8"
//               />
//             </InputGroup>

//             <InputGroup label="Phone Number" icon="phone-outline" error={errors.phoneNo}>
//               <TextInput
//                 style={styles.input}
//                 placeholder="+92 300 1234567"
//                 value={form.phoneNo}
//                 onChangeText={v => setField('phoneNo', v)}
//                 keyboardType="phone-pad"
//                 placeholderTextColor="#94a3b8"
//               />
//             </InputGroup>

//             <InputGroup label="Password" icon="lock-outline" error={errors.password}>
//               <TextInput
//                 style={styles.input}
//                 placeholder="••••••••"
//                 secureTextEntry={!showPassword}
//                 value={form.password}
//                 onChangeText={v => setField('password', v)}
//                 placeholderTextColor="#94a3b8"
//               />
//               <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
//                 <MaterialCommunityIcons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#64748b" />
//               </TouchableOpacity>
//             </InputGroup>

//             {/* Role Selection */}
//             <View style={styles.roleContainer}>
//               <Text style={styles.label}>Register As</Text>
//               <View style={styles.roleRow}>
//                 {ROLES.map(role => (
//                   <TouchableOpacity
//                     key={role.value}
//                     style={[styles.roleChip, form.roleId === role.value && styles.roleChipActive]}
//                     onPress={() => setField('roleId', role.value)}
//                   >
//                     <MaterialCommunityIcons
//                       name={role.icon}
//                       size={22}
//                       color={form.roleId === role.value ? '#fff' : '#64748b'}
//                     />
//                     <Text style={[styles.roleLabel, form.roleId === role.value && styles.roleLabelActive]}>
//                       {role.label}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//               {errors.roleId && <Text style={styles.errorText}>{errors.roleId}</Text>}
//             </View>

//             {/* Location Picker */}
//             <View style={styles.locationContainer}>
//               <Text style={styles.label}>Pickup Location</Text>
//               <TouchableOpacity
//                 style={[styles.locationBtn, hasLocation && styles.locationBtnActive, errors.location && styles.locationBtnError]}
//                 onPress={openMap}
//               >
//                 <MaterialCommunityIcons
//                   name={hasLocation ? "map-check" : "map-marker-radius"}
//                   size={24}
//                   color={hasLocation ? "#10B981" : "#64748b"}
//                 />
//                 <View style={{ flex: 1, marginLeft: 12 }}>
//                   <Text style={[styles.locationBtnTitle, hasLocation && { color: '#10B981' }]}>
//                     {hasLocation ? "Location Set" : "Select Location"}
//                   </Text>
//                   <Text style={styles.locationBtnSub} numberOfLines={1}>
//                     {hasLocation ? (pinAddress || "Coordinate Pinned") : "Tap to open map"}
//                   </Text>
//                 </View>
//                 <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
//               </TouchableOpacity>

//               {hasLocation && (
//                 <View style={styles.coordDisplay}>
//                   <View style={styles.coordBox}>
//                     <Text style={styles.coordLabel}>Latitude</Text>
//                     <Text style={styles.coordValue}>{parseFloat(form.latitude).toFixed(6)}</Text>
//                   </View>
//                   <View style={styles.coordBox}>
//                     <Text style={styles.coordLabel}>Longitude</Text>
//                     <Text style={styles.coordValue}>{parseFloat(form.longitude).toFixed(6)}</Text>
//                   </View>
//                 </View>
//               )}
//               {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
//             </View>

//             <TouchableOpacity
//               style={[styles.submitBtn, loading && { opacity: 0.7 }]}
//               onPress={handleSignUp}
//               disabled={loading}
//             >
//               {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>CREATE ACCOUNT</Text>}
//             </TouchableOpacity>

//             <View style={styles.footer}>
//               <Text style={styles.footerText}>Already have an account? </Text>
//               <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
//                 <Text style={styles.loginText}>Sign In</Text>
//               </TouchableOpacity>
//             </View>
//           </Animated.View>
//         </ScrollView>
//       </KeyboardAvoidingView>

//       {/* Map Modal */}
//       <Modal visible={mapVisible} animationType="slide">
//         <View style={styles.mapRoot}>
//           <MapView
//             ref={mapRef}
//             style={StyleSheet.absoluteFill}
//             provider={PROVIDER_GOOGLE}
//             initialRegion={DEFAULT_REGION}
//             onMapReady={handleMapReady}
//             onPress={handleMapPress}
//           >
//             {pinCoord && <Marker coordinate={pinCoord} pinColor="#10B981" />}
//           </MapView>

//           <TouchableOpacity style={styles.mapClose} onPress={() => setMapVisible(false)}>
//             <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
//           </TouchableOpacity>

//           <View style={styles.mapBottom}>
//             <Text style={styles.mapTitle}>Pin your location</Text>
//             <Text style={styles.mapAddress} numberOfLines={2}>
//               {mapLoading ? "Finding address..." : (pinAddress || "Tap on map to select")}
//             </Text>
//             <TouchableOpacity
//               style={[styles.confirmBtn, !pinCoord && { backgroundColor: '#cbd5e1' }]}
//               onPress={confirmLocation}
//               disabled={!pinCoord}
//             >
//               <Text style={styles.confirmBtnText}>Confirm Location</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </ImageBackground>
//   );
// }

// const InputGroup = ({ label, icon, children, error }) => (
//   <View style={styles.inputGroup}>
//     <Text style={styles.label}>{label}</Text>
//     <View style={[styles.inputWrapper, error && { borderColor: '#FA5252' }]}>
//       <MaterialCommunityIcons name={icon} size={20} color="#64748b" style={{ marginRight: 10 }} />
//       {children}
//     </View>
//     {error && <Text style={styles.errorText}>{error}</Text>}
//   </View>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   bgImage: { width: width, height: height },
//   overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.75)' },
//   keyboardView: { flex: 1 },
//   scrollContent: { padding: 25, paddingTop: 50 },
//   header: { marginBottom: 30 },
//   backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
//   brandText: { fontSize: 26, color: '#fff', fontWeight: '300', fontStyle: 'italic' },
//   brandHighlight: { color: '#10B981', fontWeight: '800' },
//   tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 5 },
//   card: { backgroundColor: '#fff', borderRadius: 30, padding: 25, paddingBottom: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 15 },
//   cardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', marginBottom: 25, textAlign: 'center' },
//   inputGroup: { marginBottom: 15 },
//   label: { fontSize: 12, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, marginLeft: 5 },
//   inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 15, height: 50 },
//   input: { flex: 1, fontSize: 15, color: '#0f172a', fontWeight: '600' },
//   errorText: { color: '#FA5252', fontSize: 11, marginTop: 5, marginLeft: 5, fontWeight: '600' },
//   roleContainer: { marginBottom: 20 },
//   roleRow: { flexDirection: 'row', gap: 10 },
//   roleChip: { flex: 1, height: 60, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
//   roleChipActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
//   roleLabel: { fontSize: 12, fontWeight: '700', color: '#64748b', marginTop: 4 },
//   roleLabelActive: { color: '#fff' },
//   locationContainer: { marginBottom: 25 },
//   locationBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0', padding: 15 },
//   locationBtnActive: { borderColor: '#10B981', backgroundColor: '#f0fdf4' },
//   locationBtnError: { borderColor: '#FA5252' },
//   locationBtnTitle: { fontSize: 14, fontWeight: '800', color: '#475569' },
//   locationBtnSub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
//   submitBtn: { backgroundColor: '#10B981', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', shadowColor: '#10B981', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
//   submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
//   footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
//   footerText: { color: '#64748b', fontSize: 14 },
//   loginText: { color: '#10B981', fontWeight: '800', fontSize: 14 },
//   mapRoot: { flex: 1 },
//   mapClose: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 5 },
//   mapBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 10 },
//   mapTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 10 },
//   mapAddress: { fontSize: 14, color: '#64748b', marginBottom: 20 },
//   confirmBtn: { backgroundColor: '#10B981', height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
//   confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
//   coordDisplay: {
//     flexDirection: 'row',
//     gap: 10,
//     marginTop: 10,
//   },
//   coordBox: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//     borderRadius: 10,
//     padding: 8,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//   },
//   coordLabel: {
//     fontSize: 9,
//     fontWeight: '800',
//     color: '#64748b',
//     textTransform: 'uppercase',
//   },
//   coordValue: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#0f172a',
//     marginTop: 2,
//   },
// });

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Modal,
  Dimensions,
  ImageBackground,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import APIbase from '../../APIbase';

// --- CONFIGURATION ---
const { width, height } = Dimensions.get('window');
const BASE_URL = `${APIbase.BASE_URL}/api/`; // Updated to match LoginScreen BASE_URL
const SIGNUP_ENDPOINT = `${BASE_URL}SignUp/SignUpUser`;
const GOOGLE_API_KEY = 'AIzaSyCdmIHvKSHu-vKEeN0hcvjQrOtr8row6qE';

const ROLES = [
  { label: 'Donor', value: 1, icon: 'hand-heart' },
  { label: 'Donee', value: 2, icon: 'account-heart' },
  { label: 'Rider', value: 3, icon: 'bike' },
];

const DEFAULT_REGION = {
  latitude: 33.6844, longitude: 73.0479,
  latitudeDelta: 0.05, longitudeDelta: 0.05,
};

export default function RegisterScreen({ navigation }) {
  // --- STATE ---
  const [form, setForm] = useState({
    name: '', email: '', password: '', phoneNo: '',
    roleId: null, latitude: '', longitude: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [mapVisible, setMapVisible] = useState(false);
  const [pinCoord, setPinCoord] = useState(null);
  const [pinAddress, setPinAddress] = useState('');
  const [mapLoading, setMapLoading] = useState(false);

  // --- REFS ---
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const mapRef = useRef(null);
  const mapReady = useRef(false);
  const pendingRegion = useRef(null);

  // --- EFFECTS ---
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true })
    ]).start();
  }, []);

  // --- LOGIC ---
  const setField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password.trim()) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'At least 6 characters';
    if (!form.phoneNo.trim()) e.phoneNo = 'Phone number is required';
    if (!form.roleId) e.roleId = 'Please select your role';
    if (!form.latitude || !form.longitude) e.location = 'Please pin your location';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleMapReady = () => {
    mapReady.current = true;
    if (pendingRegion.current) {
      mapRef.current?.animateToRegion(pendingRegion.current, 1000);
      pendingRegion.current = null;
    }
  };

  const handleMapPress = async (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setPinCoord({ latitude, longitude });
    setMapLoading(true);
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`;
      const res = await fetch(url);
      const json = await res.json();
      setPinAddress(json.results?.[0]?.formatted_address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } catch {
      setPinAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } finally {
      setMapLoading(false);
    }
  };

  const confirmLocation = () => {
    if (!pinCoord) return;
    setField('latitude', pinCoord.latitude.toString());
    setField('longitude', pinCoord.longitude.toString());
    setMapVisible(false);
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        Name: form.name.trim(),
        Email: form.email.trim().toLowerCase(),
        Password: form.password,
        PhoneNo: form.phoneNo.trim(),
        RoleId: form.roleId,
        Latitude: parseFloat(form.latitude),
        Longitude: parseFloat(form.longitude),
      };

      const response = await fetch(SIGNUP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        Alert.alert(' Success!', 'Your account has been created successfully.', [
          { text: 'Login Now', onPress: () => navigation.navigate('LoginScreen') },
        ]);
      } else {
        Alert.alert('Registration Failed', data.Message || 'Something went wrong');
      }
    } catch (err) {
      Alert.alert('Network Error', 'Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const hasLocation = !!(form.latitude && form.longitude);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground
        source={require('../../assets/onboarding_donate_clothes_1778534759412.png')}
        style={styles.bgImage}
        blurRadius={3}
      >
        <View style={styles.overlay} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.brandText}>
                Charity <Text style={styles.brandHighlight}>Cloth</Text> The Poor
              </Text>
              <Text style={styles.tagline}>Join our mission of kindness</Text>
            </View>

            {/* Form Card */}
            <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.cardTitle}>Create Account</Text>

              <InputGroup label="Full Name" icon="account-outline" error={errors.name}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your Name"
                  value={form.name}
                  onChangeText={v => setField('name', v)}
                  placeholderTextColor="#94a3b8"
                />
              </InputGroup>

              <InputGroup label="Email Address" icon="email-outline" error={errors.email}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter Your Email"
                  value={form.email}
                  onChangeText={v => setField('email', v)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#94a3b8"
                />
              </InputGroup>

              <InputGroup label="Phone Number" icon="phone-outline" error={errors.phoneNo}>
                <TextInput
                  style={styles.input}
                  placeholder="+92 300 1234567"
                  value={form.phoneNo}
                  onChangeText={v => setField('phoneNo', v)}
                  keyboardType="phone-pad"
                  placeholderTextColor="#94a3b8"
                />
              </InputGroup>

              <InputGroup label="Password" icon="lock-outline" error={errors.password}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  secureTextEntry={!showPassword}
                  value={form.password}
                  onChangeText={v => setField('password', v)}
                  placeholderTextColor="#94a3b8"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <MaterialCommunityIcons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#64748b" />
                </TouchableOpacity>
              </InputGroup>

              {/* Role Selection */}
              <View style={styles.roleContainer}>
                <Text style={styles.label}>Register As</Text>
                <View style={styles.roleRow}>
                  {ROLES.map(role => (
                    <TouchableOpacity
                      key={role.value}
                      style={[styles.roleChip, form.roleId === role.value && styles.roleChipActive]}
                      onPress={() => setField('roleId', role.value)}
                    >
                      <MaterialCommunityIcons
                        name={role.icon}
                        size={22}
                        color={form.roleId === role.value ? '#fff' : '#64748b'}
                      />
                      <Text style={[styles.roleLabel, form.roleId === role.value && styles.roleLabelActive]}>
                        {role.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {errors.roleId && <Text style={styles.errorText}>{errors.roleId}</Text>}
              </View>

              {/* Location Picker */}
              <View style={styles.locationContainer}>
                <Text style={styles.label}>Pickup Location</Text>
                <TouchableOpacity
                  style={[styles.locationBtn, hasLocation && styles.locationBtnActive, errors.location && styles.locationBtnError]}
                  onPress={() => setMapVisible(true)}
                >
                  <MaterialCommunityIcons
                    name={hasLocation ? "map-check" : "map-marker-radius"}
                    size={24}
                    color={hasLocation ? "#10B981" : "#64748b"}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.locationBtnTitle, hasLocation && { color: '#10B981' }]}>
                      {hasLocation ? "Location Set" : "Select Location"}
                    </Text>
                    <Text style={styles.locationBtnSub} numberOfLines={1}>
                      {hasLocation ? (pinAddress || "Coordinate Pinned") : "Tap to open map"}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
                </TouchableOpacity>
                {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, loading && { opacity: 0.7 }]}
                onPress={handleSignUp}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>CREATE ACCOUNT</Text>}
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
                  <Text style={styles.loginText}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>

      {/* Map Modal */}
      <Modal visible={mapVisible} animationType="slide">
        <View style={styles.mapRoot}>
          <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            provider={PROVIDER_GOOGLE}
            initialRegion={DEFAULT_REGION}
            onMapReady={handleMapReady}
            onPress={handleMapPress}
          >
            {pinCoord && <Marker coordinate={pinCoord} pinColor="#10B981" />}
          </MapView>

          <TouchableOpacity style={styles.mapClose} onPress={() => setMapVisible(false)}>
            <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.mapBottom}>
            <Text style={styles.mapTitle}>Pin your location</Text>
            <Text style={styles.mapAddress} numberOfLines={2}>
              {mapLoading ? "Finding address..." : (pinAddress || "Tap on map to select")}
            </Text>
            <TouchableOpacity
              style={[styles.confirmBtn, !pinCoord && { backgroundColor: '#cbd5e1' }]}
              onPress={confirmLocation}
              disabled={!pinCoord}
            >
              <Text style={styles.confirmBtnText}>Confirm Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const InputGroup = ({ label, icon, children, error }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.inputWrapper, error && { borderColor: '#FA5252' }]}>
      <MaterialCommunityIcons name={icon} size={20} color="#64748b" style={{ marginRight: 10 }} />
      {children}
    </View>
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgImage: { width: width, height: height },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.75)' },
  keyboardView: { flex: 1 },
  scrollContent: { padding: 25, paddingTop: 50 },
  header: { marginBottom: 30 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  brandText: { fontSize: 26, color: '#fff', fontWeight: '300', fontStyle: 'italic' },
  brandHighlight: { color: '#10B981', fontWeight: '800' },
  tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 5 },
  card: { backgroundColor: '#fff', borderRadius: 30, padding: 25, paddingBottom: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 15 },
  cardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', marginBottom: 25, textAlign: 'center' },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 12, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, marginLeft: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 15, height: 50 },
  input: { flex: 1, fontSize: 15, color: '#0f172a', fontWeight: '600' },
  errorText: { color: '#FA5252', fontSize: 11, marginTop: 5, marginLeft: 5, fontWeight: '600' },
  roleContainer: { marginBottom: 20 },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleChip: { flex: 1, height: 60, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  roleChipActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  roleLabel: { fontSize: 12, fontWeight: '700', color: '#64748b', marginTop: 4 },
  roleLabelActive: { color: '#fff' },
  locationContainer: { marginBottom: 25 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0', padding: 15 },
  locationBtnActive: { borderColor: '#10B981', backgroundColor: '#f0fdf4' },
  locationBtnError: { borderColor: '#FA5252' },
  locationBtnTitle: { fontSize: 14, fontWeight: '800', color: '#475569' },
  locationBtnSub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  submitBtn: { backgroundColor: '#10B981', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', shadowColor: '#10B981', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  footerText: { color: '#64748b', fontSize: 14 },
  loginText: { color: '#10B981', fontWeight: '800', fontSize: 14 },
  mapRoot: { flex: 1 },
  mapClose: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  mapBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 10 },
  mapTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 10 },
  mapAddress: { fontSize: 14, color: '#64748b', marginBottom: 20 },
  confirmBtn: { backgroundColor: '#10B981', height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' }
});