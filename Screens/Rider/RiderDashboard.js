// import React, { useRef, useEffect, useState, useCallback } from 'react';
// import {
//   StyleSheet,
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   SafeAreaView,
//   Dimensions,
//   Animated,
//   ImageBackground,
//   TouchableWithoutFeedback,
//   Alert,
//   ActivityIndicator,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useNavigation } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import APIbase from '../../APIbase';


// const { width } = Dimensions.get('window');
// const API_BASE_URL = `${APIbase.BASE_URL}/api/`;

// const RiderDashboard = () => {
//   const navigation = useNavigation();

//   const [isNavVisible, setIsNavVisible] = useState(false);
//   const [currentRide, setCurrentRide]   = useState(null);  // null = no active ride
//   const [loadingRide, setLoadingRide]   = useState(true);  // spinner on first load
//   const [isOnline, setIsOnline]         = useState(true);

//   const fadeAnim  = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(30)).current;
//   const navAnim   = useRef(new Animated.Value(100)).current;
//   const pollRef   = useRef(null);

//   // Entrance animation — runs once ride data arrives
//   useEffect(() => {
//     if (!loadingRide) {
//       Animated.parallel([
//         Animated.timing(fadeAnim,  { toValue: 1, duration: 800, useNativeDriver: true }),
//         Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
//       ]).start();
//     }
//   }, [loadingRide]);

//   // Fetch active ride for a given riderId
//   const refreshActiveRide = useCallback(async (id) => {
//     try {
//       const response = await fetch(
//         `${API_BASE_URL}RiderDashboard/GetActiveRide?riderId=${id}`
//       );

//       if (response.status === 404) {
//         setCurrentRide(null);   // no ride assigned — not an error
//         return;
//       }

//       if (!response.ok) throw new Error(`Server error (${response.status})`);

//       const data = await response.json();
//       // Only set if the response actually has a ride
//       setCurrentRide(data?.RideLogId ? data : null);
//     } catch (error) {
//       console.error('GetActiveRide error:', error.message);
//       // Silently log on poll failures — avoid spamming Alert every 15 s
//     } finally {
//       setLoadingRide(false);
//     }
//   }, []);

//   // On mount: read userId → fetch ride → start 15-second poll
//   useEffect(() => {
//     const init = async () => {
//       const storedId = await AsyncStorage.getItem('userId');
//       if (!storedId) {
//         navigation.replace('LoginScreen');
//         return;
//       }
//       await refreshActiveRide(storedId);
//       pollRef.current = setInterval(() => refreshActiveRide(storedId), 15000);
//     };

//     init();
//     return () => clearInterval(pollRef.current);
//   }, []);

//   const toggleNavbar = () => {
//     const toValue = isNavVisible ? 100 : 0;
//     Animated.spring(navAnim, { toValue, friction: 8, tension: 40, useNativeDriver: true }).start();
//     setIsNavVisible(v => !v);
//   };

//   const handleLogout = () => {
//     Alert.alert('Logout Confirmation', 'Are you sure you want to log out?', [
//       { text: 'Cancel', style: 'cancel' },
//       {
//         text: 'Logout',
//         style: 'destructive',
//         onPress: async () => {
//           clearInterval(pollRef.current);
//           await AsyncStorage.multiRemove(['userId', 'authToken']);
//           navigation.replace('LoginScreen');
//         },
//       },
//     ]);
//   };

//   // KEY FIX: spread the full currentRide object as route params
//   // RiderScreen reads every field directly from route.params
//   const goToRideScreen = () => {
//     if (!currentRide) return;
//     navigation.navigate('RiderScreen', { ...currentRide });
//   };

//   const stats = { totalCompleted: 24, totalPickups: 12, totalDeliveries: 12 };

//   return (
//     <SafeAreaView style={styles.container}>
//       <TouchableWithoutFeedback onPress={toggleNavbar}>
//         <View style={{ flex: 1 }}>
//           <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

//             {/* Header */}
//             <View style={styles.topNav}>
//               <View>
//                 <Text style={styles.headerTitle}>Rider Portal</Text>
//                 <Text style={styles.headerSubtitle}>Ready for your next delivery?</Text>
//               </View>
//               <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
//                 <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//                   <Icon name="logout" size={20} color="#F87171" />
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.statusToggle, isOnline ? styles.bgOnline : styles.bgOffline]}
//                   onPress={() => setIsOnline(v => !v)}
//                 >
//                   <Icon name={isOnline ? 'record-circle-outline' : 'pause-circle-outline'} size={18} color="#fff" />
//                   <Text style={styles.statusText}>{isOnline ? 'LIVE' : 'OFFLINE'}</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>

//             {/* Stats */}
//             <View style={styles.statsGrid}>
//               <StatCard title="Done"     value={stats.totalCompleted}  icon="check-decagram"          color="#6366F1" />
//               <StatCard title="Pickups"  value={stats.totalPickups}    icon="truck-fast"              color="#3B82F6" />
//               <StatCard title="Packages" value={stats.totalDeliveries} icon="package-variant-closed"  color="#10B981" />
//             </View>

//             {/* Active Assignment */}
//             <View style={styles.sectionHeader}>
//               <Icon name="navigation-variant" size={22} color="#6366F1" />
//               <Text style={styles.sectionTitle}>Active Assignment</Text>
//             </View>

//             {loadingRide ? (
//               // First-load spinner
//               <View style={styles.loadingCard}>
//                 <ActivityIndicator size="large" color="#6366F1" />
//                 <Text style={styles.loadingText}>Checking for assignments...</Text>
//               </View>
//             ) : currentRide ? (
//               // Active ride card
//               <Animated.View
//                 style={[styles.activeCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
//               >
//                 <View style={styles.activeCardContent}>
//                   <View style={styles.cardHeaderRow}>
//                     <View style={styles.badge}>
//                       <Text style={styles.badgeText}>TASK IN PROGRESS</Text>
//                     </View>
//                     <View style={styles.idBadge}>
//                       <Text style={styles.idBadgeText}>#{currentRide.RideLogId}</Text>
//                     </View>
//                   </View>

//                   <Text style={styles.rideComments}>
//                     <Icon name="message-text-outline" size={16} color="#64748B" /> Instructions:{'\n'}
//                     <Text style={{ color: '#1E293B', fontWeight: '600', fontSize: 15 }}>
//                       {currentRide.Comments || 'No comments'}
//                     </Text>
//                   </Text>

//                   <TouchableOpacity activeOpacity={0.9} onPress={goToRideScreen}>
//                     <ImageBackground
//                       source={{ uri: 'https://www.transparenttextures.com/patterns/carbon-fibre.png' }}
//                       style={styles.primaryButton}
//                       imageStyle={{ opacity: 0.1, borderRadius: 20 }}
//                     >
//                       <View style={styles.buttonLeftContent}>
//                         <View style={styles.buttonIconWrapper}>
//                           <Icon name="map-marker-radius" size={26} color="#4F46E5" />
//                         </View>
//                         <View style={{ marginLeft: 15 }}>
//                           <Text style={styles.buttonTextMain}>Go to Ride Screen</Text>
//                           <Text style={styles.buttonTextSub}>Tap to view route & details</Text>
//                         </View>
//                       </View>
//                       <Icon name="chevron-right-circle" size={30} color="#fff" style={styles.btnArrow} />
//                     </ImageBackground>
//                   </TouchableOpacity>
//                 </View>
//               </Animated.View>
//             ) : (
//               // Empty state
//               <View style={styles.emptyCard}>
//                 <Icon name="calendar-check-outline" size={45} color="#CBD5E1" />
//                 <Text style={styles.emptyTitle}>
//                   {isOnline ? 'Looking for tasks...' : 'You are offline'}
//                 </Text>
//                 <Text style={styles.emptySubtitle}>
//                   {isOnline
//                     ? "You'll be notified as soon as a ride is assigned."
//                     : 'Toggle your status to start receiving assignments.'}
//                 </Text>
//               </View>
//             )}

//             {/* Recent Activity */}
//             <View style={styles.recentActivityHeader}>
//               <Text style={styles.sectionTitle}>Recent Activity</Text>
//               <TouchableOpacity style={styles.historyLink} onPress={() => navigation.navigate('RiderHistory')}>
//                 <Text style={styles.historyLinkText}>View History</Text>
//                 <Icon name="chevron-right" size={18} color="#4F46E5" />
//               </TouchableOpacity>
//             </View>

//             <TouchableOpacity onPress={() => navigation.navigate('RiderHistory')} style={styles.activityCard}>
//               <View style={styles.activityItem}>
//                 <View style={[styles.activityIcon, { backgroundColor: '#F0FDF4' }]}>
//                   <Icon name="check-bold" size={20} color="#10B981" />
//                 </View>
//                 <View style={{ flex: 1, marginLeft: 12 }}>
//                   <Text style={styles.activityTitle}>Donation Picked Up Successfully</Text>
//                   <Text style={styles.activityTime}>Tap to view full history</Text>
//                 </View>
//                 <Icon name="chevron-right" size={20} color="#E2E8F0" />
//               </View>
//             </TouchableOpacity>

//           </ScrollView>
//         </View>
//       </TouchableWithoutFeedback>

//       {/* Bottom Navbar */}
//       <Animated.View style={[styles.bottomNavBar, { transform: [{ translateY: navAnim }] }]}>
//         <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderDashboard')}>
//           <Icon name="home-variant" size={26} color="#4F46E5" />
//           <Text style={styles.navText}>Home</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.navItem} onPress={goToRideScreen}>
//           <View style={styles.trackIconBg}>
//             <Icon name="map-search-outline" size={26} color="#FFF" />
//           </View>
//           <Text style={styles.navText}>Track</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderHistory')}>
//           <Icon name="history" size={26} color="#64748B" />
//           <Text style={styles.navText}>History</Text>
//         </TouchableOpacity>
//       </Animated.View>
//     </SafeAreaView>
//   );
// };

// const StatCard = ({ title, value, icon, color }) => (
//   <View style={styles.statCard}>
//     <View style={[styles.statIconBg, { backgroundColor: color + '10' }]}>
//       <Icon name={icon} size={22} color={color} />
//     </View>
//     <Text style={styles.statValue}>{value}</Text>
//     <Text style={styles.statTitle}>{title}</Text>
//   </View>
// );

// const styles = StyleSheet.create({
//   container:            { flex: 1, backgroundColor: '#F8FAFC' },
//   scrollContent:        { padding: 20, paddingBottom: 120 },
//   topNav:               { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 35, marginBottom: 25 },
//   headerTitle:          { fontSize: 28, fontWeight: '900', color: '#0F172A', letterSpacing: -0.8 },
//   headerSubtitle:       { fontSize: 14, color: '#64748B', fontWeight: '500' },
//   logoutBtn:            { backgroundColor: '#FEF2F2', padding: 8, borderRadius: 12, borderWidth: 1, borderColor: '#FEE2E2' },
//   statusToggle:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 30, gap: 6, height: 38, elevation: 3 },
//   bgOnline:             { backgroundColor: '#10B981' },
//   bgOffline:            { backgroundColor: '#64748B' },
//   statusText:           { color: '#fff', fontWeight: '900', fontSize: 9, letterSpacing: 1 },
//   statsGrid:            { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
//   statCard:             { backgroundColor: '#fff', width: (width - 60) / 3, paddingVertical: 20, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9', elevation: 2 },
//   statIconBg:           { padding: 10, borderRadius: 15, marginBottom: 8 },
//   statValue:            { fontSize: 22, fontWeight: '900', color: '#1E293B' },
//   statTitle:            { fontSize: 10, color: '#94A3B8', fontWeight: '800', textTransform: 'uppercase' },
//   sectionHeader:        { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15 },
//   sectionTitle:         { fontSize: 19, fontWeight: '900', color: '#1E293B' },
//   loadingCard:          { alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: '#F1F5F9', borderRadius: 32 },
//   loadingText:          { marginTop: 12, color: '#64748B', fontWeight: '600', fontSize: 14 },
//   activeCard:           { backgroundColor: '#fff', borderRadius: 32, borderWidth: 1, borderColor: '#E2E8F0', elevation: 10, shadowColor: '#4F46E5', shadowOpacity: 0.15, shadowRadius: 25, overflow: 'hidden' },
//   activeCardContent:    { padding: 20 },
//   cardHeaderRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
//   badge:                { backgroundColor: '#F0F9FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
//   badgeText:            { color: '#0369A1', fontSize: 10, fontWeight: '900' },
//   idBadge:              { backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
//   idBadgeText:          { color: '#64748B', fontSize: 12, fontWeight: 'bold' },
//   rideComments:         { fontSize: 14, color: '#64748B', lineHeight: 22, marginBottom: 25 },
//   primaryButton:        { backgroundColor: '#4F46E5', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 22, height: 75 },
//   buttonLeftContent:    { flexDirection: 'row', alignItems: 'center' },
//   buttonIconWrapper:    { backgroundColor: '#fff', height: 55, width: 55, borderRadius: 18, justifyContent: 'center', alignItems: 'center', elevation: 4 },
//   buttonTextMain:       { color: '#fff', fontWeight: '900', fontSize: 17 },
//   buttonTextSub:        { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600', marginTop: 2 },
//   btnArrow:             { marginRight: 5 },
//   recentActivityHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 35, marginBottom: 15 },
//   historyLink:          { flexDirection: 'row', alignItems: 'center' },
//   historyLinkText:      { color: '#4F46E5', fontWeight: '800', fontSize: 14, marginRight: 2 },
//   activityCard:         { backgroundColor: '#fff', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#F1F5F9', elevation: 1 },
//   activityItem:         { flexDirection: 'row', alignItems: 'center' },
//   activityIcon:         { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
//   activityTitle:        { fontSize: 14, fontWeight: '800', color: '#1E293B' },
//   activityTime:         { fontSize: 12, color: '#94A3B8', marginTop: 3 },
//   emptyCard:            { padding: 40, borderRadius: 32, backgroundColor: '#F1F5F9', alignItems: 'center', borderWidth: 2, borderColor: '#E2E8F0', borderStyle: 'dashed' },
//   emptyTitle:           { fontSize: 17, fontWeight: '900', color: '#475569', marginTop: 15 },
//   emptySubtitle:        { fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 6, lineHeight: 18 },
//   bottomNavBar:         { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#FFF', height: 70, borderRadius: 25, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', elevation: 15, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, borderWidth: 1, borderColor: '#F1F5F9' },
//   navItem:              { alignItems: 'center', justifyContent: 'center' },
//   navText:              { fontSize: 10, fontWeight: '800', color: '#64748B', marginTop: 4, textTransform: 'uppercase' },
//   trackIconBg:          { backgroundColor: '#4F46E5', padding: 10, borderRadius: 15, marginTop: -30, elevation: 5, shadowColor: '#4F46E5', shadowOpacity: 0.4 },
// });

// export default RiderDashboard;



import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Animated,
  ImageBackground,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';

const { width } = Dimensions.get('window');
const API_BASE_URL = `${APIbase.BASE_URL}/api/`;

const RiderDashboard = () => {
  const navigation = useNavigation();

  const [isNavVisible, setIsNavVisible]   = useState(false);
  const [currentRide, setCurrentRide]     = useState(null);
  const [loadingRide, setLoadingRide]     = useState(true);
  const [isOnline, setIsOnline]           = useState(true);
  const [riderName, setRiderName]         = useState('Rider');
  const [debugInfo, setDebugInfo]         = useState('');

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const navAnim   = useRef(new Animated.Value(100)).current;
  const pollRef   = useRef(null);

  useEffect(() => {
    if (!loadingRide) {
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ]).start();
    }
  }, [loadingRide]);

  const refreshActiveRide = useCallback(async (id) => {
    try {
      console.log('=== GetActiveRide called with riderId:', id, '===');
      setDebugInfo(`Polling riderId: ${id}`);

      const url = `${API_BASE_URL}RiderDashboard/GetActiveRide?riderId=${id}`;
      console.log('URL:', url);

      const response = await fetch(url);
      console.log('Response status:', response.status);

      const text = await response.text();
      console.log('Raw response:', text);

      let data;
      try { data = JSON.parse(text); }
      catch { 
        console.log('JSON parse failed:', text);
        setDebugInfo(`Parse error: ${text.substring(0, 80)}`);
        return;
      }

      console.log('Parsed data:', JSON.stringify(data));

      // Backend returns {Message: "No active ride..."} when no ride
      if (data?.Message && !data?.RideLogId) {
        console.log('No active ride:', data.Message);
        setDebugInfo(`No ride: ${data.Message}`);
        setCurrentRide(null);
        return;
      }

      if (data?.RideLogId) {
        console.log('✅ Active ride found! RideLogId:', data.RideLogId);
        setDebugInfo(`Ride found: #${data.RideLogId}`);
        setCurrentRide(data);
      } else {
        setCurrentRide(null);
        setDebugInfo('Empty response');
      }

    } catch (error) {
      console.error('GetActiveRide error:', error.message);
      setDebugInfo(`Error: ${error.message}`);
    } finally {
      setLoadingRide(false);
    }
  }, []);

  // On mount: read user from AsyncStorage
  useEffect(() => {
    const init = async () => {
      try {
        // Try multiple keys — pata nahi login mein kya store hua
        let riderId = await AsyncStorage.getItem('userId');
        console.log('userId from storage:', riderId);

        // Agar userId nahi mila toh 'user' object try karo
        if (!riderId) {
          const userStr = await AsyncStorage.getItem('user');
          console.log('user object from storage:', userStr);
          if (userStr) {
            const userObj = JSON.parse(userStr);
            riderId = userObj?.UserId || userObj?.userId || userObj?.Id || userObj?.id;
            setRiderName(userObj?.Name || userObj?.name || 'Rider');
            console.log('Extracted riderId from user object:', riderId);
          }
        }

        if (!riderId) {
          console.log('❌ No rider ID found in AsyncStorage!');
          // Sab keys print karo debug ke liye
          const keys = await AsyncStorage.getAllKeys();
          console.log('All AsyncStorage keys:', keys);
          const allData = await AsyncStorage.multiGet(keys);
          console.log('All AsyncStorage data:', JSON.stringify(allData));
          
          Alert.alert(
            'Session Error', 
            'Rider ID not found. Please login again.',
            [{ text: 'Login', onPress: () => navigation.replace('LoginScreen') }]
          );
          setLoadingRide(false);
          return;
        }

        await refreshActiveRide(riderId);
        pollRef.current = setInterval(() => refreshActiveRide(riderId), 15000);

      } catch (err) {
        console.error('Init error:', err);
        setLoadingRide(false);
      }
    };

    init();
    return () => clearInterval(pollRef.current);
  }, []);

  const toggleNavbar = () => {
    const toValue = isNavVisible ? 100 : 0;
    Animated.spring(navAnim, { toValue, friction: 8, tension: 40, useNativeDriver: true }).start();
    setIsNavVisible(v => !v);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          clearInterval(pollRef.current);
          await AsyncStorage.clear();
          navigation.replace('LoginScreen');
        },
      },
    ]);
  };

  const goToRideScreen = () => {
    if (!currentRide) {
      Alert.alert('No Ride', 'No active ride assigned yet.');
      return;
    }
    navigation.navigate('RiderScreen', { ...currentRide });
  };

  const stats = { totalCompleted: 24, totalPickups: 12, totalDeliveries: 12 };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableWithoutFeedback onPress={toggleNavbar}>
        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

            {/* Header */}
            <View style={styles.topNav}>
              <View>
                <Text style={styles.headerTitle}>Rider Portal</Text>
                <Text style={styles.headerSubtitle}>Welcome, {riderName}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                  <Icon name="logout" size={20} color="#F87171" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.statusToggle, isOnline ? styles.bgOnline : styles.bgOffline]}
                  onPress={() => setIsOnline(v => !v)}
                >
                  <Icon name={isOnline ? 'record-circle-outline' : 'pause-circle-outline'} size={18} color="#fff" />
                  <Text style={styles.statusText}>{isOnline ? 'LIVE' : 'OFFLINE'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Stats */}
            <View style={styles.statsGrid}>
              <StatCard title="Done"     value={stats.totalCompleted}  icon="check-decagram"         color="#6366F1" />
              <StatCard title="Pickups"  value={stats.totalPickups}    icon="truck-fast"             color="#3B82F6" />
              <StatCard title="Packages" value={stats.totalDeliveries} icon="package-variant-closed" color="#10B981" />
            </View>

            {/* Active Assignment */}
            <View style={styles.sectionHeader}>
              <Icon name="navigation-variant" size={22} color="#6366F1" />
              <Text style={styles.sectionTitle}>Active Assignment</Text>
            </View>

            {/* Debug Info — remove in production */}
            {__DEV__ && (
              <View style={styles.debugBox}>
                <Text style={styles.debugText}>🔍 {debugInfo || 'Initializing...'}</Text>
              </View>
            )}

            {loadingRide ? (
              <View style={styles.loadingCard}>
                <ActivityIndicator size="large" color="#6366F1" />
                <Text style={styles.loadingText}>Checking for assignments...</Text>
              </View>

            ) : currentRide ? (
              <Animated.View style={[styles.activeCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.activeCardContent}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>TASK IN PROGRESS</Text>
                    </View>
                    <View style={styles.idBadge}>
                      <Text style={styles.idBadgeText}>#{currentRide.RideLogId}</Text>
                    </View>
                  </View>

                  {/* Ride Details */}
                  <View style={styles.rideInfoBox}>
                    <View style={styles.rideInfoRow}>
                      <Icon name="account-outline" size={16} color="#6366F1" />
                      <Text style={styles.rideInfoLabel}>Person: </Text>
                      <Text style={styles.rideInfoValue}>{currentRide.TargetPersonName || 'N/A'}</Text>
                    </View>
                    <View style={styles.rideInfoRow}>
                      <Icon name="phone-outline" size={16} color="#6366F1" />
                      <Text style={styles.rideInfoLabel}>Phone: </Text>
                      <Text style={styles.rideInfoValue}>{currentRide.TargetPersonPhone || 'N/A'}</Text>
                    </View>
                    <View style={styles.rideInfoRow}>
                      <Icon name="tag-outline" size={16} color="#6366F1" />
                      <Text style={styles.rideInfoLabel}>Type: </Text>
                      <Text style={styles.rideInfoValue}>{currentRide.RequestType || 'N/A'}</Text>
                    </View>
                  </View>

                  <Text style={styles.rideComments}>
                    <Icon name="message-text-outline" size={16} color="#64748B" />
                    {'  Instructions:\n'}
                    <Text style={{ color: '#1E293B', fontWeight: '600', fontSize: 15 }}>
                      {currentRide.Comments || 'No comments'}
                    </Text>
                  </Text>

                  <TouchableOpacity activeOpacity={0.9} onPress={goToRideScreen}>
                    <ImageBackground
                      source={{ uri: 'https://www.transparenttextures.com/patterns/carbon-fibre.png' }}
                      style={styles.primaryButton}
                      imageStyle={{ opacity: 0.1, borderRadius: 20 }}
                    >
                      <View style={styles.buttonLeftContent}>
                        <View style={styles.buttonIconWrapper}>
                          <Icon name="map-marker-radius" size={26} color="#4F46E5" />
                        </View>
                        <View style={{ marginLeft: 15 }}>
                          <Text style={styles.buttonTextMain}>Go to Ride Screen</Text>
                          <Text style={styles.buttonTextSub}>Tap to view route & details</Text>
                        </View>
                      </View>
                      <Icon name="chevron-right-circle" size={30} color="#fff" style={styles.btnArrow} />
                    </ImageBackground>
                  </TouchableOpacity>
                </View>
              </Animated.View>

            ) : (
              <View style={styles.emptyCard}>
                <Icon name="calendar-check-outline" size={45} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>
                  {isOnline ? 'No Assignment Yet' : 'You are offline'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {isOnline
                    ? "You'll be notified as soon as a ride is assigned. Checking every 15s..."
                    : 'Toggle your status to start receiving assignments.'}
                </Text>
                <TouchableOpacity
                  style={styles.refreshBtn}
                  onPress={async () => {
                    const id = await AsyncStorage.getItem('userId');
                    if (id) refreshActiveRide(id);
                  }}
                >
                  <Icon name="refresh" size={18} color="#6366F1" />
                  <Text style={styles.refreshBtnText}>Check Now</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Recent Activity */}
            <View style={styles.recentActivityHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <TouchableOpacity style={styles.historyLink} onPress={() => navigation.navigate('RiderHistory')}>
                <Text style={styles.historyLinkText}>View History</Text>
                <Icon name="chevron-right" size={18} color="#4F46E5" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => navigation.navigate('RiderHistory')} style={styles.activityCard}>
              <View style={styles.activityItem}>
                <View style={[styles.activityIcon, { backgroundColor: '#F0FDF4' }]}>
                  <Icon name="check-bold" size={20} color="#10B981" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.activityTitle}>Donation Picked Up Successfully</Text>
                  <Text style={styles.activityTime}>Tap to view full history</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#E2E8F0" />
              </View>
            </TouchableOpacity>

          </ScrollView>
        </View>
      </TouchableWithoutFeedback>

      {/* Bottom Navbar */}
      <Animated.View style={[styles.bottomNavBar, { transform: [{ translateY: navAnim }] }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderDashboard')}>
          <Icon name="home-variant" size={26} color="#4F46E5" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={goToRideScreen}>
          <View style={styles.trackIconBg}>
            <Icon name="map-search-outline" size={26} color="#FFF" />
          </View>
          <Text style={styles.navText}>Track</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderHistory')}>
          <Icon name="history" size={26} color="#64748B" />
          <Text style={styles.navText}>History</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIconBg, { backgroundColor: color + '10' }]}>
      <Icon name={icon} size={22} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statTitle}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent:        { padding: 20, paddingBottom: 120 },
  topNav:               { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 35, marginBottom: 25 },
  headerTitle:          { fontSize: 28, fontWeight: '900', color: '#0F172A', letterSpacing: -0.8 },
  headerSubtitle:       { fontSize: 14, color: '#64748B', fontWeight: '500' },
  logoutBtn:            { backgroundColor: '#FEF2F2', padding: 8, borderRadius: 12, borderWidth: 1, borderColor: '#FEE2E2' },
  statusToggle:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 30, gap: 6, height: 38, elevation: 3 },
  bgOnline:             { backgroundColor: '#10B981' },
  bgOffline:            { backgroundColor: '#64748B' },
  statusText:           { color: '#fff', fontWeight: '900', fontSize: 9, letterSpacing: 1 },
  statsGrid:            { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statCard:             { backgroundColor: '#fff', width: (width - 60) / 3, paddingVertical: 20, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9', elevation: 2 },
  statIconBg:           { padding: 10, borderRadius: 15, marginBottom: 8 },
  statValue:            { fontSize: 22, fontWeight: '900', color: '#1E293B' },
  statTitle:            { fontSize: 10, color: '#94A3B8', fontWeight: '800', textTransform: 'uppercase' },
  sectionHeader:        { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15 },
  sectionTitle:         { fontSize: 19, fontWeight: '900', color: '#1E293B' },
  debugBox:             { backgroundColor: '#FEF9C3', padding: 10, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#FDE047' },
  debugText:            { fontSize: 11, color: '#713F12', fontWeight: '600' },
  loadingCard:          { alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: '#F1F5F9', borderRadius: 32 },
  loadingText:          { marginTop: 12, color: '#64748B', fontWeight: '600', fontSize: 14 },
  activeCard:           { backgroundColor: '#fff', borderRadius: 32, borderWidth: 1, borderColor: '#E2E8F0', elevation: 10, shadowColor: '#4F46E5', shadowOpacity: 0.15, shadowRadius: 25, overflow: 'hidden' },
  activeCardContent:    { padding: 20 },
  cardHeaderRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  badge:                { backgroundColor: '#F0F9FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  badgeText:            { color: '#0369A1', fontSize: 10, fontWeight: '900' },
  idBadge:              { backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  idBadgeText:          { color: '#64748B', fontSize: 12, fontWeight: 'bold' },
  rideInfoBox:          { backgroundColor: '#F8FAFC', borderRadius: 16, padding: 14, marginBottom: 15, gap: 8 },
  rideInfoRow:          { flexDirection: 'row', alignItems: 'center' },
  rideInfoLabel:        { fontSize: 13, color: '#64748B', fontWeight: '700', marginLeft: 6 },
  rideInfoValue:        { fontSize: 13, color: '#1E293B', fontWeight: '800' },
  rideComments:         { fontSize: 14, color: '#64748B', lineHeight: 22, marginBottom: 25 },
  primaryButton:        { backgroundColor: '#4F46E5', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 22, height: 75 },
  buttonLeftContent:    { flexDirection: 'row', alignItems: 'center' },
  buttonIconWrapper:    { backgroundColor: '#fff', height: 55, width: 55, borderRadius: 18, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  buttonTextMain:       { color: '#fff', fontWeight: '900', fontSize: 17 },
  buttonTextSub:        { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  btnArrow:             { marginRight: 5 },
  emptyCard:            { padding: 40, borderRadius: 32, backgroundColor: '#F1F5F9', alignItems: 'center', borderWidth: 2, borderColor: '#E2E8F0', borderStyle: 'dashed' },
  emptyTitle:           { fontSize: 17, fontWeight: '900', color: '#475569', marginTop: 15 },
  emptySubtitle:        { fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 6, lineHeight: 18 },
  refreshBtn:           { flexDirection: 'row', alignItems: 'center', marginTop: 15, backgroundColor: '#EEF2FF', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, gap: 6 },
  refreshBtnText:       { color: '#6366F1', fontWeight: '800', fontSize: 14 },
  recentActivityHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 35, marginBottom: 15 },
  historyLink:          { flexDirection: 'row', alignItems: 'center' },
  historyLinkText:      { color: '#4F46E5', fontWeight: '800', fontSize: 14, marginRight: 2 },
  activityCard:         { backgroundColor: '#fff', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#F1F5F9', elevation: 1 },
  activityItem:         { flexDirection: 'row', alignItems: 'center' },
  activityIcon:         { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  activityTitle:        { fontSize: 14, fontWeight: '800', color: '#1E293B' },
  activityTime:         { fontSize: 12, color: '#94A3B8', marginTop: 3 },
  bottomNavBar:         { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#FFF', height: 70, borderRadius: 25, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', elevation: 15, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, borderWidth: 1, borderColor: '#F1F5F9' },
  navItem:              { alignItems: 'center', justifyContent: 'center' },
  navText:              { fontSize: 10, fontWeight: '800', color: '#64748B', marginTop: 4, textTransform: 'uppercase' },
  trackIconBg:          { backgroundColor: '#4F46E5', padding: 10, borderRadius: 15, marginTop: -30, elevation: 5, shadowColor: '#4F46E5', shadowOpacity: 0.4 },
});

export default RiderDashboard;