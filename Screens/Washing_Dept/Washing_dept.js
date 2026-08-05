// import React, { useState, useEffect, useCallback } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   SafeAreaView,
//   TouchableOpacity,
//   Image,
//   ActivityIndicator,
//   Alert,
//   StatusBar,
//   Dimensions
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { width } = Dimensions.get('window');

// const Washing_dept = ({ navigation }) => {
//   const [inventory, setInventory] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // API Config - Update IP to match your environment
//   const BASE_URL = 'http://192.168.0.106/FB';
//   const API_URL = `${BASE_URL}/api`;

// const getDonorRequestsByWarehouse = async (warehouseId) => {
//     try {
//         if (!warehouseId) throw new Error('Warehouse ID not found');

//       const response = await fetch(`${API_URL}/Donor/GetDonorRequestsByWarehouse/${warehouseId}`);
//       return response;
//     } catch (error) {
//         throw new Error(
//             error.response?.data?.Message ||
//             error.message ||
//             'Failed to fetch donor requests'
//         );
//     }
// };
  
// const fetchRequests = async () => {
//         try {
//           const userData = await AsyncStorage.getItem('user');
//           const user = JSON.parse(userData);
//           console.log("🔍 USER OBJECT FROM STORAGE:", user.WarehouseId);
//            if (!user.WarehouseId) return;
//             const data = await getDonorRequestsByWarehouse(user.WarehouseId);
//             // const doneIds = getCategorizedIds();
//             // console.log(doneIds);
//             const filteredData = data.filter(item =>
//                 item.AssignedToCategorizationOfficer === true &&
//                 !doneIds.includes(item.DonorRequestId)
//             );
//             const formatted = filteredData.map(item => ({
//                 id: `Donor-${item.DonorRequestId}`,
//                 userId: item.UserId,
//                 dbId: item.DonorRequestId,
//                 type: 'Donor Donation Request',
//                 requester: item.Name || `User ID: ${item.UserId}`,
//                 date: item.DonationDate ? new Date(item.DonationDate).toLocaleDateString() : '—',
//                 status: getDonorStatus(item.Status),
//                 rawStatus: item.Status,
//                 comments: item.Comments || 'No comments',
//                 images: item.DonationImageUrl
//                     ? item.DonationImageUrl.split(',').map(u => u.trim()).filter(Boolean)
//                     : []
//             }));
//             console.log(formatted, "formatted")
            
//             setDonorRequests(formatted);
//         } catch (err) {
//             console.error('Failed to fetch donor requests:', err.message);
//         }
//     };



//     useEffect(() => { fetchRequests(); }, []);

//   useEffect(() => {
//     fetchRequests();
//   }, [fetchRequests]);

//   const handleMarkWashed = async (inventoryId) => {
//     try {
//       setLoading(true);
//       const response = await fetch(`${API_URL}/Warehouse/MarkAsWashed/${inventoryId}`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//       });

//       if (response.ok) {
//         // Remove from list locally
//         setInventory((prev) => prev.filter((item) => item.InventoryId !== inventoryId));
//         Alert.alert('Success', 'Item marked as washed and ready for inventory!');
//       } else {
//         throw new Error('Failed to update item status');
//       }
//     } catch (error) {
//       console.error('Mark Washed Error:', error);
//       Alert.alert('Error', error.message || 'Failed to update item.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderItem = ({ item }) => (
//     <View style={styles.card}>
//       <View style={styles.cardHeader}>
//         <View style={styles.imageContainer}>
//           {item.ItemImage ? (
//             <Image 
//               source={{ uri: `${BASE_URL}/${item.ItemImage.replace(/^~/, '')}` }} 
//               style={styles.itemImage} 
//               resizeMode="cover"
//             />
//           ) : (
//             <View style={styles.imagePlaceholder}>
//               <MaterialCommunityIcons name="tshirt-crew-outline" size={30} color="#cbd5e1" />
//             </View>
//           )}
//         </View>
//         <View style={styles.headerInfo}>
//           <Text style={styles.itemType}>{item.ItemType}</Text>
//           <View style={styles.conditionBadge}>
//             <Text style={styles.conditionText}>{item.Condition}</Text>
//           </View>
//         </View>
//       </View>

//       <View style={styles.detailsGrid}>
//         <DetailItem label="Category" value={item.Category} icon="tag-outline" />
//         <DetailItem label="Size" value={item.Size} icon="format-size" />
//         <DetailItem label="Season" value={item.Season} icon="weather-partly-cloudy" />
//         <DetailItem label="Source" value={item.SourceType} icon="source-branch" />
//       </View>

//       <TouchableOpacity 
//         style={styles.washBtn} 
//         onPress={() => handleMarkWashed(item.InventoryId)}
//         activeOpacity={0.8}
//       >
//         <MaterialCommunityIcons name="water-check-outline" size={20} color="#fff" />
//         <Text style={styles.washBtnText}>Mark as Washed</Text>
//       </TouchableOpacity>
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.headerTitle}>Washing Dept</Text>
//           <Text style={styles.headerSub}>Manage dirty donated items</Text>
//         </View>
//         <View style={styles.statsBadge}>
//           <Text style={styles.statsCount}>{inventory.length}</Text>
//           <Text style={styles.statsLabel}>Pending</Text>
//         </View>
//       </View>

//       {loading && !refreshing ? (
//         <View style={styles.loaderContainer}>
//           <ActivityIndicator size="large" color="#059669" />
//           <Text style={styles.loaderText}>Processing...</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={inventory}
//           keyExtractor={(item) => item.InventoryId.toString()}
//           renderItem={renderItem}
//           contentContainerStyle={styles.listContent}
//           onRefresh={() => { setRefreshing(true); fetchInventory(); }}
//           refreshing={refreshing}
//           ListEmptyComponent={
//             <View style={styles.emptyContainer}>
//               <MaterialCommunityIcons name="check-decagram-outline" size={80} color="#e2e8f0" />
//               <Text style={styles.emptyTitle}>All Clean!</Text>
//               <Text style={styles.emptySub}>No items currently require washing.</Text>
//             </View>
//           }
//         />
//       )}
//     </SafeAreaView>
//   );
// };

// const DetailItem = ({ label, value, icon }) => (
//   <View style={styles.detailItem}>
//     <MaterialCommunityIcons name={icon} size={14} color="#64748b" />
//     <View style={{ marginLeft: 6 }}>
//       <Text style={styles.detailLabel}>{label}</Text>
//       <Text style={styles.detailValue}>{value}</Text>
//     </View>
//   </View>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f8fafc' },
//   header: { 
//     flexDirection: 'row', 
//     justifyContent: 'space-between', 
//     alignItems: 'center', 
//     paddingHorizontal: 25, 
//     paddingTop: 50, 
//     paddingBottom: 20, 
//     backgroundColor: '#fff',
//     borderBottomLeftRadius: 30,
//     borderBottomRightRadius: 30,
//     elevation: 4
//   },
//   headerTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
//   headerSub: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
//   statsBadge: { backgroundColor: '#ecfdf5', padding: 10, borderRadius: 15, alignItems: 'center', minWidth: 70 },
//   statsCount: { fontSize: 18, fontWeight: '900', color: '#059669' },
//   statsLabel: { fontSize: 10, fontWeight: '700', color: '#059669', textTransform: 'uppercase' },
//   listContent: { padding: 20, paddingBottom: 100 },
//   card: { 
//     backgroundColor: '#fff', 
//     borderRadius: 25, 
//     padding: 15, 
//     marginBottom: 20, 
//     elevation: 3,
//     shadowColor: '#000',
//     shadowOpacity: 0.05,
//     shadowRadius: 10
//   },
//   cardHeader: { flexDirection: 'row', marginBottom: 15 },
//   imageContainer: { width: 80, height: 80, borderRadius: 20, overflow: 'hidden' },
//   itemImage: { width: '100%', height: '100%' },
//   imagePlaceholder: { width: '100%', height: '100%', backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   headerInfo: { flex: 1, marginLeft: 15, justifyContent: 'center' },
//   itemType: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
//   conditionBadge: { 
//     backgroundColor: '#fee2e2', 
//     paddingHorizontal: 10, 
//     paddingVertical: 4, 
//     borderRadius: 8, 
//     alignSelf: 'flex-start',
//     marginTop: 5
//   },
//   conditionText: { color: '#dc2626', fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
//   detailsGrid: { 
//     flexDirection: 'row', 
//     flexWrap: 'wrap', 
//     backgroundColor: '#f8fafc', 
//     borderRadius: 20, 
//     padding: 12,
//     marginBottom: 15
//   },
//   detailItem: { width: '50%', flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
//   detailLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' },
//   detailValue: { fontSize: 13, color: '#334155', fontWeight: '700' },
//   washBtn: { 
//     backgroundColor: '#059669', 
//     flexDirection: 'row', 
//     height: 55, 
//     borderRadius: 18, 
//     justifyContent: 'center', 
//     alignItems: 'center',
//     gap: 8
//   },
//   washBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },
//   loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   loaderText: { marginTop: 10, color: '#64748b', fontWeight: '600' },
//   emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
//   emptyTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginTop: 15 },
//   emptySub: { fontSize: 14, color: '#94a3b8', marginTop: 5, textAlign: 'center' },
// });

// export default Washing_dept;




import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  StatusBar
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Washing_dept = ({ navigation }) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // API Configuration
  const BASE_URL = 'http://192.168.0.106/FB';
  const API_URL = `${BASE_URL}/api`;

  // 1. Fetch Logic from Backend using Query String
 const fetchRequests = useCallback(async () => {
  try {
    setLoading(true);
    const userData = await AsyncStorage.getItem('user');
    if (!userData) return;

    const user = JSON.parse(userData);
    if (!user || !user.WarehouseId) return;

    const response = await fetch(`${API_URL}/Donor/GetDonorRequestsByWarehouse?warehouseId=${user.WarehouseId}`);
    
    if (!response.ok) {
      throw new Error('Server error occurred');
    }

    const data = await response.json();

    // 1. FILTER: Sirf wo items rakhein jo wash NAHI huin (Aapke mutabik washed nahi hain = 1 ya false)
    const activeRawItems = data.filter(item => {
      // Agar Status 2 ho AUR item washed na ho (yani 1 ho, false ho, ya null/undefined ho)
      return item.Status === 2 && (item.Washed === 1 || item.Washed === false || !item.Washed || item.Washed === null);
    });

    // 2. MAPPING: Ab 'data' ki jagah 'activeRawItems' ko map karein taake UI mein filtered data jaye
    const formatted = activeRawItems.map(item => ({
      InventoryId: item.DonorRequestId, 
      ItemType: 'Raw Donation Item',
      Category: 'Pending Wash',
      SourceType: 'Donor Request',
      // Note: Yahan pehle 'user.Status' likha tha, shayed aapka matlab 'item.Status' tha? 
      Condition: item.Status === 2 ? 'Raw' : 'Delivered',
      ItemImage: item.DonationImageUrl ? item.DonationImageUrl.split(',')[0].trim() : null,
      Date: item.DonationDate ? new Date(item.DonationDate).toLocaleDateString() : '—'
    }));

    setInventory(formatted);
  } catch (err) {
    console.error('Fetch Error:', err.message);
    Alert.alert('Error', 'Failed to load raw items from server.');
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
}, []);

  // 2. Component Mount triggering
  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // 3. Mark Washed Handler
  // const handleMarkWashed = async (inventoryId) => {
  //   try {
  //     setLoading(true);
  //     const response = await fetch(`${API_URL}/Warehouse/MarkAsWashed/${inventoryId}`, {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //     });

  //     if (response.ok) {
  //       // Local state se instantly filter karke remove karein
  //       setInventory((prev) => prev.filter((item) => item.InventoryId !== inventoryId));
  //       Alert.alert('Success', 'Item marked as washed and ready!');
  //     } else {
  //       throw new Error('Failed to update item status');
  //     }
  //   } catch (error) {
  //     Alert.alert('Error', error.message || 'Failed to update item.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // 4. Single Card Render Item
 
  const handleMarkWashed = async (inventoryId) => {
  try {
    setLoading(true);

    // FIX: Sahi endpoint target kiya hai query parameter (?donorRequestId=) ke sath
    const response = await fetch(`${API_URL}/Donor/MarkWashed?donorRequestId=${inventoryId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.ok) {
      // Local state se instantly filter karke list se remove karein
      setInventory((prev) => prev.filter((item) => item.InventoryId !== inventoryId));
      Alert.alert('Success', 'Item marked as washed and status updated to database!');
    } else {
      throw new Error('Failed to update item status on server');
    }
  } catch (error) {
    console.error('Mark Washed Error:', error);
    Alert.alert('Error', error.message || 'Failed to update item.');
  } finally {
    setLoading(false);
  }
};
 
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.imageContainer}>
          {item.ItemImage ? (
            <Image 
              source={{ uri: `${BASE_URL}/${item.ItemImage.replace(/^~/, '')}` }} 
              style={styles.itemImage} 
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialCommunityIcons name="tshirt-crew-outline" size={30} color="#cbd5e1" />
            </View>
          )}
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.itemType}>{item.ItemType}</Text>
          <View style={styles.conditionBadge}>
            <Text style={styles.conditionText}>{item.Condition}</Text>
          </View>
        </View>
      </View>

      <View style={styles.detailsGrid}>
        <DetailItem label="Category" value={item.Category} icon="tag-outline" />
        <DetailItem label="Size" value={item.Size} icon="format-size" />
        <DetailItem label="Date" value={item.Date} icon="calendar-range" />
        <DetailItem label="Source" value={item.SourceType} icon="source-branch" />
      </View>

      <TouchableOpacity 
        style={styles.washBtn} 
        onPress={() => handleMarkWashed(item.InventoryId)}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="water-check-outline" size={20} color="#fff" />
        <Text style={styles.washBtnText}>Mark as Washed</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header View */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Washing Dept</Text>
          <Text style={styles.headerSub}>Manage dirty donated items</Text>
        </View>
        <View style={styles.statsBadge}>
          <Text style={styles.statsCount}>{inventory.length}</Text>
          <Text style={styles.statsLabel}>Pending</Text>
        </View>
      </View>

      {/* Conditional Spinner Loader or List */}
      {loading && !refreshing ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#059669" />
          <Text style={styles.loaderText}>Processing...</Text>
        </View>
      ) : (
        <FlatList
          data={inventory}
          keyExtractor={(item) => item.InventoryId.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onRefresh={() => { setRefreshing(true); fetchRequests(); }}
          refreshing={refreshing}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="check-decagram-outline" size={80} color="#e2e8f0" />
              <Text style={styles.emptyTitle}>All Clean!</Text>
              <Text style={styles.emptySub}>No items currently require washing.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

// Extracted Sub-Component for Grid Cells
const DetailItem = ({ label, value, icon }) => (
  <View style={styles.detailItem}>
    <MaterialCommunityIcons name={icon} size={14} color="#64748b" />
    <View style={{ marginLeft: 6 }}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 25, 
    paddingTop: 50, 
    paddingBottom: 20, 
    backgroundColor: '#fff',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  headerSub: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
  statsBadge: { backgroundColor: '#ecfdf5', padding: 10, borderRadius: 15, alignItems: 'center', minWidth: 70 },
  statsCount: { fontSize: 18, fontWeight: '900', color: '#059669' },
  statsLabel: { fontSize: 10, fontWeight: '700', color: '#059669', textTransform: 'uppercase' },
  listContent: { padding: 20, paddingBottom: 100 },
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 25, 
    padding: 15, 
    marginBottom: 20, 
    elevation: 3
  },
  cardHeader: { flexDirection: 'row', marginBottom: 15 },
  imageContainer: { width: 80, height: 80, borderRadius: 20, overflow: 'hidden' },
  itemImage: { width: '100%', height: '100%' },
  imagePlaceholder: { width: '100%', height: '100%', backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerInfo: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  itemType: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  conditionBadge: { 
    backgroundColor: '#fee2e2', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8, 
    alignSelf: 'flex-start',
    marginTop: 5
  },
  conditionText: { color: '#dc2626', fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  detailsGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    backgroundColor: '#f8fafc', 
    borderRadius: 20, 
    padding: 12,
    marginBottom: 15
  },
  detailItem: { width: '50%', flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  detailLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' },
  detailValue: { fontSize: 13, color: '#334155', fontWeight: '700' },
  washBtn: { 
    backgroundColor: '#059669', 
    flexDirection: 'row', 
    height: 55, 
    borderRadius: 18, 
    justifyContent: 'center', 
    alignItems: 'center',
    gap: 8
  },
  washBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 10, color: '#64748b', fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginTop: 15 },
  emptySub: { fontSize: 14, color: '#94a3b8', marginTop: 5, textAlign: 'center' },
});

export default Washing_dept;