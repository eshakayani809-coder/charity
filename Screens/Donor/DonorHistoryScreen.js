// import React, { useRef, useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   SafeAreaView,
//   TouchableOpacity,
//   Animated,
//   Dimensions,
//   Image,
//   StatusBar,
//   Modal,
//   ScrollView,
//   ActivityIndicator,
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { width } = Dimensions.get('window');

// // Status Codes Mapping (Mirrors your Web Constants)
// const STATUS_MAP = {
//   1: { label: 'Pending', color: '#f59e0b', icon: 'clock-outline', step: 1 },
//   2: { label: 'Accepted', color: '#3b82f6', icon: 'check-circle-outline', step: 2 },
//   3: { label: 'Rider Assigned', color: '#8b5cf6', icon: 'bike', step: 3 },
//   4: { label: 'Picked Up', color: '#6366f1', icon: 'package-variant', step: 4 },
//   5: { label: 'Delivered', color: '#10B981', icon: 'checkbox-marked-circle-outline', step: 5 },
// };

// const DonorHistoryScreen = ({ navigation }) => {
//   const [selectedTab, setSelectedTab] = useState('Active');
//   const [historyList, setHistoryList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedDonation, setSelectedDonation] = useState(null);
//   const [isDetailVisible, setIsDetailVisible] = useState(false);

//   const slideAnim = useRef(new Animated.Value(0)).current;

//   // BASE URLs - Ensure these match your environment
//   const API_BASE_URL = `${APIbase.BASE_URL}/api/`;
//   const IMAGE_BASE_URL = APIbase.BASE_URL;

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
//       if (!userId) {
//         setLoading(false);
//         return;
//       }

//       // Using the exact route from your web service
//       const url = `${API_BASE_URL}Donor/GetDonorRequestsByUserId?userId=${userId}`;
//       const response = await fetch(url);
//       const data = await response.json();

//       if (Array.isArray(data)) {
//         const formattedData = data.map((item, index) => {
//           let finalImageUrl = null;

//           // IMAGE HANDLING: Convert relative/tilde/absolute paths to Absolute URLs on 192.168.0.106/FB
//           const rawPath = item.DonationImageUrl;
//           if (rawPath && typeof rawPath === 'string' && rawPath.trim() !== "") {
//             const firstImage = rawPath.split(',')[0].trim();
//             let path = firstImage.replace(/^~/, '');

//             // If it's a full URL, extract the path starting with /Uploads/
//             if (path.startsWith('http')) {
//               const uploadsIndex = path.indexOf('/Uploads/');
//               if (uploadsIndex !== -1) {
//                 path = path.substring(uploadsIndex);
//               } else {
//                 // If it doesn't contain /Uploads/, replace localhost/127.0.0.1 with the server IP
//                 path = path.replace(/localhost:\d+/g, '192.168.0.106/FB')
//                   .replace(/127\.0\.0\.1:\d+/g, '192.168.0.106/FB');
//               }
//             }

//             if (path.startsWith('http')) {
//               finalImageUrl = path;
//             } else {
//               if (!path.startsWith('/')) path = '/' + path;
//               finalImageUrl = `${IMAGE_BASE_URL}${path}`;
//             }
//           }

//           return {
//             id: item.DonorRequestId?.toString() || index.toString(),
//             description: item.Comments || 'No Description provided',
//             date: item.DonationDate
//               ? new Date(item.DonationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
//               : 'Date Pending',
//             statusCode: Number(item.Status),
//             image: finalImageUrl,
//             loc: item.Latitude ? `${item.Latitude.toFixed(4)}, ${item.Longitude.toFixed(4)}` : 'Coordinates Hidden',
//             fullItem: item
//           };
//         });
//         setHistoryList(formattedData.reverse());
//       }
//     } catch (error) {
//       console.error('Load History Error:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleTabChange = (tab) => {
//     setSelectedTab(tab);
//     Animated.spring(slideAnim, { toValue: tab === 'Active' ? 0 : 1, useNativeDriver: true }).start();
//   };

//   const filteredData = historyList.filter(item => {
//     if (selectedTab === 'Active') return item.statusCode < 5;
//     return item.statusCode === 5; // Only Delivered
//   });

//   const renderItem = ({ item }) => {
//     const status = STATUS_MAP[item.statusCode] || STATUS_MAP[1];

//     const handlePress = () => {
//       if (item.statusCode === 5) {
//         navigation.navigate('DonorSupportChat');
//       } else {
//         setSelectedDonation(item);
//         setIsDetailVisible(true);
//       }
//     };

//     return (
//       <TouchableOpacity
//         style={styles.historyCard}
//         onPress={handlePress}
//         activeOpacity={0.9}
//       >
//         <View style={styles.cardImageContainer}>
//           {item.image ? (
//             <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
//           ) : (
//             <View style={styles.imagePlaceholder}>
//               <MaterialCommunityIcons name="image-off-outline" size={24} color="#cbd5e1" />
//             </View>
//           )}
//           <View style={[styles.statusBadge, { backgroundColor: status.color }]}>
//             <MaterialCommunityIcons name={status.icon} size={10} color="#fff" />
//             <Text style={styles.statusLabel}>{status.label}</Text>
//           </View>
//         </View>

//         <View style={styles.cardContent}>
//           <Text style={styles.cardDate}>{item.date}</Text>
//           <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>
//           <View style={styles.locRow}>
//             <MaterialCommunityIcons name="map-marker-radius-outline" size={12} color="#10B981" />
//             <Text style={styles.locText} numberOfLines={1}>{item.loc}</Text>
//           </View>
//         </View>
//         {item.statusCode === 5 ? (
//           <MaterialCommunityIcons name="chat-processing-outline" size={24} color="#10B981" style={{ alignSelf: 'center' }} />
//         ) : (
//           <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" style={{ alignSelf: 'center' }} />
//         )}
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.mainWrapper}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.topHeader}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
//           <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
//         </TouchableOpacity>
//         <View>
//           <Text style={styles.headerTitle}>Donation History</Text>
//           <Text style={styles.headerSub}>Track your acts of kindness</Text>
//         </View>
//         <View style={{ width: 40 }} />
//       </View>

//       <View style={styles.container}>
//         {/* Tabs */}
//         <View style={styles.tabWrapper}>
//           <Animated.View style={[styles.tabIndicator, {
//             transform: [{
//               translateX: slideAnim.interpolate({
//                 inputRange: [0, 1],
//                 outputRange: [5, (width - 50) / 2]
//               })
//             }]
//           }]} />
//           <TouchableOpacity style={styles.tabBtn} onPress={() => handleTabChange('Active')}>
//             <Text style={[styles.tabBtnText, selectedTab === 'Active' && { color: '#0f172a' }]}>Active</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.tabBtn} onPress={() => handleTabChange('Delivered')}>
//             <Text style={[styles.tabBtnText, selectedTab === 'Delivered' && { color: '#0f172a' }]}>Delivered</Text>
//           </TouchableOpacity>
//         </View>

//         {loading ? (
//           <View style={styles.loadingContainer}>
//             <ActivityIndicator size="large" color="#10B981" />
//             <Text style={styles.loadingText}>Fetching history...</Text>
//           </View>
//         ) : filteredData.length > 0 ? (
//           <FlatList
//             data={filteredData}
//             keyExtractor={(item) => item.id}
//             renderItem={renderItem}
//             contentContainerStyle={styles.listContent}
//             showsVerticalScrollIndicator={false}
//           />
//         ) : (
//           <View style={styles.emptyContainer}>
//             <MaterialCommunityIcons name="package-variant" size={80} color="#e2e8f0" />
//             <Text style={styles.emptyTitle}>No Donations Yet</Text>
//             <Text style={styles.emptySub}>Your kindness will show up here once you make a request.</Text>
//           </View>
//         )}
//       </View>

//       {/* Progress Detail Modal (Converted from your Web Progress Bar) */}
//       <Modal visible={isDetailVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.detailCard}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Request #{selectedDonation?.id}</Text>
//               <TouchableOpacity onPress={() => setIsDetailVisible(false)}>
//                 <MaterialCommunityIcons name="close" size={24} color="#94a3b8" />
//               </TouchableOpacity>
//             </View>

//             {selectedDonation && (
//               <ScrollView showsVerticalScrollIndicator={false}>
//                 {selectedDonation.image && (
//                   <Image source={{ uri: selectedDonation.image }} style={styles.modalImage} resizeMode="cover" />
//                 )}

//                 <View style={styles.progressContainer}>
//                   <View style={styles.progressBar}>
//                     {[1, 2, 3, 4, 5].map((step) => {
//                       const isActive = selectedDonation.statusCode >= step;
//                       return (
//                         <React.Fragment key={step}>
//                           <View style={[styles.progressNode, isActive && { backgroundColor: '#10B981' }]}>
//                             {isActive ? <MaterialCommunityIcons name="check" size={12} color="#fff" /> : <Text style={styles.nodeText}>{step}</Text>}
//                           </View>
//                           {step < 5 && <View style={[styles.progressLine, selectedDonation.statusCode > step && { backgroundColor: '#10B981' }]} />}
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

//                 <View style={styles.infoBox}>
//                   <InfoRow icon="calendar-clock" label="Submitted On" value={selectedDonation.date} />
//                   <InfoRow icon="comment-text-outline" label="Comments" value={selectedDonation.description} />
//                   <InfoRow icon="map-marker-outline" label="Location" value={selectedDonation.loc} />
//                 </View>
//               </ScrollView>
//             )}
//           </View>
//         </View>
//       </Modal>

//       {/* Floating Bottom Nav */}
//       <View style={styles.navWrapper}>
//         <View style={styles.navBar}>
//           <NavButton icon="home-outline" label="Home" onPress={() => navigation.navigate('DonorDashboardScreen')} />
//           <NavButton icon="plus-box-outline" label="Donate" onPress={() => navigation.navigate('AddDonationScreen')} />
//           <NavButton icon="history" label="History" active />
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
//   topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 25, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 5 },
//   backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   headerTitle: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
//   headerSub: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
//   container: { flex: 1, paddingHorizontal: 20 },
//   tabWrapper: { flexDirection: 'row', backgroundColor: '#f1f5f9', height: 50, borderRadius: 15, marginTop: 20, marginBottom: 15, padding: 5 },
//   tabIndicator: { position: 'absolute', width: '47%', height: 40, backgroundColor: '#fff', borderRadius: 12, elevation: 3 },
//   tabBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   tabBtnText: { fontWeight: '800', color: '#94a3b8', fontSize: 13 },
//   listContent: { paddingBottom: 150 },
//   historyCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 20, padding: 12, marginBottom: 15, elevation: 2 },
//   cardImageContainer: { position: 'relative' },
//   cardImage: { width: 75, height: 75, borderRadius: 15 },
//   imagePlaceholder: { width: 75, height: 75, borderRadius: 15, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
//   statusBadge: { position: 'absolute', bottom: -5, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, gap: 3 },
//   statusLabel: { color: '#fff', fontSize: 8, fontWeight: '900', textTransform: 'uppercase' },
//   cardContent: { flex: 1, marginLeft: 15, justifyContent: 'center' },
//   cardDate: { fontSize: 11, fontWeight: '800', color: '#94a3b8' },
//   cardDesc: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginVertical: 2 },
//   locRow: { flexDirection: 'row', alignItems: 'center' },
//   locText: { fontSize: 11, color: '#10B981', marginLeft: 4, fontWeight: '700' },
//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   loadingText: { marginTop: 15, fontSize: 14, color: '#64748b', fontWeight: '600' },
//   emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
//   emptyTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginTop: 15 },
//   emptySub: { textAlign: 'center', fontSize: 14, color: '#94a3b8', marginTop: 10, paddingHorizontal: 30 },
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.8)', justifyContent: 'flex-end' },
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
//   infoBox: { backgroundColor: '#f8fafc', borderRadius: 25, padding: 20, borderWeight: 1, borderColor: '#f1f5f9' },
//   infoRow: { flexDirection: 'row', marginBottom: 15 },
//   infoIcon: { marginTop: 2, marginRight: 15 },
//   infoLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
//   infoValue: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 2 },
//   navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
//   navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 40, height: 75, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', elevation: 15, paddingHorizontal: 10 },
//   navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
//   navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 20, borderRadius: 25, width: 120, height: 50 },
//   navLabel: { color: '#fff', fontWeight: '900', fontSize: 14, marginLeft: 8 },
// });

// export default DonorHistoryScreen;


import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, SafeAreaView,
  TouchableOpacity, Animated, Dimensions, Image,
  StatusBar, Modal, ScrollView, ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ScheduledBadge from '../../components/ScheduledBadge';
import APIbase from '../../APIbase';


const { width } = Dimensions.get('window');

// Status 0 = Scheduled/Hold, 1 = Pending, 2 = Accepted, 3 = Rider Assigned
const STATUS_MAP = {
  0: { label: 'Scheduled', color: '#f59e0b', icon: 'clock-outline', step: 0 },
  1: { label: 'Pending', color: '#f59e0b', icon: 'clock-outline', step: 1 },
  2: { label: 'Accepted', color: '#3b82f6', icon: 'check-circle-outline', step: 2 },
  3: { label: 'Rider Assigned', color: '#8b5cf6', icon: 'bike', step: 3 },
  4: { label: 'Picked Up', color: '#6366f1', icon: 'package-variant', step: 4 },
  5: { label: 'Delivered', color: '#10B981', icon: 'checkbox-marked-circle-outline', step: 5 },
};

const DonorHistoryScreen = ({ navigation }) => {
  const [selectedTab, setSelectedTab] = useState('Active');
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [isDetailVisible, setIsDetailVisible] = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;

  const API_BASE_URL = `${APIbase.BASE_URL}/api/`;
  const IMAGE_BASE_URL = APIbase.BASE_URL;

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => { loadHistory(); });
    return unsubscribe;
  }, [navigation]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) { setLoading(false); return; }

      const url = `${API_BASE_URL}Donor/GetDonorRequestsByUserId?userId=${userId}`;
      const response = await fetch(url);
      const data = await response.json();

      if (Array.isArray(data)) {
        const formattedData = data.map((item, index) => {
          let finalImageUrl = null;
          const rawPath = item.DonationImageUrl;
          if (rawPath && typeof rawPath === 'string' && rawPath.trim() !== '') {
            const firstImage = rawPath.split(',')[0].trim();
            let path = firstImage.replace(/^~/, '');
            if (path.startsWith('http')) {
              const uploadsIndex = path.indexOf('/Uploads/');
              if (uploadsIndex !== -1) {
                path = path.substring(uploadsIndex);
              } else {
                path = path.replace(/localhost:\d+/g, '192.168.48.231/FB')
                  .replace(/127\.0\.0\.1:\d+/g, '192.168.48.231/FB');
              }
            }
            if (path.startsWith('http')) {
              finalImageUrl = path;
            } else {
              if (!path.startsWith('/')) path = '/' + path;
              finalImageUrl = `${IMAGE_BASE_URL}${path}`;
            }
          }

          return {
            id: item.DonorRequestId?.toString() || index.toString(),
            description: item.Comments || 'No Description provided',
            date: item.DonationDate
              ? new Date(item.DonationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : 'Date Pending',
            statusCode: Number(item.Status),
            isScheduled: item.IsScheduled === true || item.IsScheduled === 1,
            scheduledTime: item.ScheduledTime || null,
            recurrenceType: item.RecurrenceType || 'NONE',
            image: finalImageUrl,
            loc: item.Latitude ? `${item.Latitude.toFixed(4)}, ${item.Longitude.toFixed(4)}` : 'Coordinates Hidden',
            fullItem: item,
          };
        });
        setHistoryList(formattedData.reverse());
      }
    } catch (error) {
      console.error('Load History Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setSelectedTab(tab);
    Animated.spring(slideAnim, { toValue: tab === 'Active' ? 0 : 1, useNativeDriver: true }).start();
  };

  // Status 0 = scheduled/hold — still show in Active
  const filteredData = historyList.filter(item => {
    if (selectedTab === 'Active') return item.statusCode < 5;
    return item.statusCode === 5;
  });

  const renderItem = ({ item }) => {
    const status = STATUS_MAP[item.statusCode] || STATUS_MAP[1];

    const handlePress = () => {
      setSelectedDonation(item);
      setIsDetailVisible(true);
    };

    return (
      <TouchableOpacity style={styles.historyCard} onPress={handlePress} activeOpacity={0.9}>
        <View style={styles.cardImageContainer}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialCommunityIcons name="image-off-outline" size={24} color="#cbd5e1" />
            </View>
          )}
          <View style={[styles.statusBadge, { backgroundColor: status.color }]}>
            <MaterialCommunityIcons name={status.icon} size={10} color="#fff" />
            <Text style={styles.statusLabel}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardDate}>{item.date}</Text>
          <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>
          <View style={styles.locRow}>
            <MaterialCommunityIcons name="map-marker-radius-outline" size={12} color="#10B981" />
            <Text style={styles.locText} numberOfLines={1}>{item.loc}</Text>
          </View>
          {/* Scheduled badge */}
          {item.isScheduled && (
            <ScheduledBadge isScheduled size="sm" scheduledTime={item.scheduledTime} />
          )}
          {item.recurrenceType === 'YEARLY' && (
            <View style={styles.recurBadge}>
              <MaterialCommunityIcons name="repeat" size={10} color="#6366f1" />
              <Text style={styles.recurText}>Yearly</Text>
            </View>
          )}
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" style={{ alignSelf: 'center' }} />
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
        <View>
          <Text style={styles.headerTitle}>Donation History</Text>
          <Text style={styles.headerSub}>Track your acts of kindness</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.container}>
        {/* Tabs */}
        <View style={styles.tabWrapper}>
          <Animated.View style={[styles.tabIndicator, {
            transform: [{
              translateX: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [5, (width - 50) / 2],
              }),
            }],
          }]} />
          <TouchableOpacity style={styles.tabBtn} onPress={() => handleTabChange('Active')}>
            <Text style={[styles.tabBtnText, selectedTab === 'Active' && { color: '#0f172a' }]}>Active</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabBtn} onPress={() => handleTabChange('Delivered')}>
            <Text style={[styles.tabBtnText, selectedTab === 'Delivered' && { color: '#0f172a' }]}>Delivered</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={styles.loadingText}>Fetching history...</Text>
          </View>
        ) : filteredData.length > 0 ? (
          <FlatList
            data={filteredData}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="package-variant" size={80} color="#e2e8f0" />
            <Text style={styles.emptyTitle}>No Donations Yet</Text>
            <Text style={styles.emptySub}>Your kindness will show up here once you make a request.</Text>
          </View>
        )}
      </View>

      {/* Detail Modal */}
      <Modal visible={isDetailVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.detailCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request #{selectedDonation?.id}</Text>
              <TouchableOpacity onPress={() => setIsDetailVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {selectedDonation && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {selectedDonation.image && (
                  <Image source={{ uri: selectedDonation.image }} style={styles.modalImage} resizeMode="cover" />
                )}

                {/* Scheduled indicator in modal */}
                {selectedDonation.isScheduled && (
                  <View style={styles.scheduledBanner}>
                    <MaterialCommunityIcons name="clock-outline" size={16} color="#d97706" />
                    <Text style={styles.scheduledBannerText}>
                      Scheduled for {selectedDonation.scheduledTime
                        ? new Date(selectedDonation.scheduledTime).toLocaleString()
                        : 'pending activation'}
                    </Text>
                  </View>
                )}

                {/* Recurrence info */}
                {selectedDonation.recurrenceType === 'YEARLY' && (
                  <View style={styles.recurrenceBanner}>
                    <MaterialCommunityIcons name="repeat" size={16} color="#6366f1" />
                    <Text style={styles.recurrenceBannerText}>Recurring Yearly</Text>
                  </View>
                )}

                {/* Progress bar — starts from step 1 (status 0 shows at start) */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    {[1, 2, 3, 4, 5].map((step) => {
                      const isActive = selectedDonation.statusCode >= step;
                      return (
                        <React.Fragment key={step}>
                          <View style={[styles.progressNode, isActive && { backgroundColor: '#10B981' }]}>
                            {isActive
                              ? <MaterialCommunityIcons name="check" size={12} color="#fff" />
                              : <Text style={styles.nodeText}>{step}</Text>}
                          </View>
                          {step < 5 && (
                            <View style={[styles.progressLine, selectedDonation.statusCode > step && { backgroundColor: '#10B981' }]} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </View>
                  <View style={styles.progressLabels}>
                    <Text style={styles.pLabel}>Pending</Text>
                    <Text style={styles.pLabel}>Accepted</Text>
                    <Text style={styles.pLabel}>Assigned</Text>
                    <Text style={styles.pLabel}>Picked</Text>
                    <Text style={styles.pLabel}>Done</Text>
                  </View>
                </View>

                <View style={styles.infoBox}>
                  <InfoRow icon="calendar-clock" label="Submitted On" value={selectedDonation.date} />
                  <InfoRow icon="comment-text-outline" label="Comments" value={selectedDonation.description} />
                  <InfoRow icon="map-marker-outline" label="Location" value={selectedDonation.loc} />
                  <InfoRow
                    icon="information-outline"
                    label="Status"
                    value={STATUS_MAP[selectedDonation.statusCode]?.label || 'Unknown'}
                  />
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Bottom Nav */}
      <View style={styles.navWrapper}>
        <View style={styles.navBar}>
          <NavButton icon="home-outline" label="Home" onPress={() => navigation.navigate('DonorDashboardScreen')} />
          <NavButton icon="plus-box-outline" label="Donate" onPress={() => navigation.navigate('AddDonationScreen')} />
          <NavButton icon="history" label="History" active />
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
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 25, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 5 },
  backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  headerSub: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
  container: { flex: 1, paddingHorizontal: 20 },
  tabWrapper: { flexDirection: 'row', backgroundColor: '#f1f5f9', height: 50, borderRadius: 15, marginTop: 20, marginBottom: 15, padding: 5 },
  tabIndicator: { position: 'absolute', width: '47%', height: 40, backgroundColor: '#fff', borderRadius: 12, elevation: 3 },
  tabBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabBtnText: { fontWeight: '800', color: '#94a3b8', fontSize: 13 },
  listContent: { paddingBottom: 150 },
  historyCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 20, padding: 12, marginBottom: 15, elevation: 2 },
  cardImageContainer: { position: 'relative' },
  cardImage: { width: 75, height: 75, borderRadius: 15 },
  imagePlaceholder: { width: 75, height: 75, borderRadius: 15, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  statusBadge: { position: 'absolute', bottom: -5, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, gap: 3 },
  statusLabel: { color: '#fff', fontSize: 8, fontWeight: '900', textTransform: 'uppercase' },
  cardContent: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  cardDate: { fontSize: 11, fontWeight: '800', color: '#94a3b8' },
  cardDesc: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginVertical: 2 },
  locRow: { flexDirection: 'row', alignItems: 'center' },
  locText: { fontSize: 11, color: '#10B981', marginLeft: 4, fontWeight: '700' },
  recurBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ede9fe', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 4, gap: 3 },
  recurText: { fontSize: 10, fontWeight: '800', color: '#6366f1' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 14, color: '#64748b', fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginTop: 15 },
  emptySub: { textAlign: 'center', fontSize: 14, color: '#94a3b8', marginTop: 10, paddingHorizontal: 30 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.8)', justifyContent: 'flex-end' },
  detailCard: { backgroundColor: '#fff', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  modalImage: { width: '100%', height: 200, borderRadius: 25, marginBottom: 16 },
  scheduledBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbeb', borderRadius: 12, padding: 12, marginBottom: 10, gap: 8 },
  scheduledBannerText: { fontSize: 13, fontWeight: '700', color: '#d97706', flex: 1 },
  recurrenceBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ede9fe', borderRadius: 12, padding: 12, marginBottom: 16, gap: 8 },
  recurrenceBannerText: { fontSize: 13, fontWeight: '700', color: '#6366f1' },
  progressContainer: { marginBottom: 20, paddingHorizontal: 10 },
  progressBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressNode: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  nodeText: { fontSize: 10, fontWeight: '900', color: '#94a3b8' },
  progressLine: { flex: 1, height: 3, backgroundColor: '#e2e8f0', marginHorizontal: 2 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  pLabel: { fontSize: 9, fontWeight: '800', color: '#94a3b8' },
  infoBox: { backgroundColor: '#f8fafc', borderRadius: 25, padding: 20 },
  infoRow: { flexDirection: 'row', marginBottom: 15 },
  infoIcon: { marginTop: 2, marginRight: 15 },
  infoLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
  infoValue: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 40, height: 75, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', elevation: 15, paddingHorizontal: 10 },
  navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
  navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 20, borderRadius: 25, width: 120, height: 50 },
  navLabel: { color: '#fff', fontWeight: '900', fontSize: 14, marginLeft: 8 },
});

export default DonorHistoryScreen;