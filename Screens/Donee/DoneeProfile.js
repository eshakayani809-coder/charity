// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   SafeAreaView,
//   StatusBar,
//   ScrollView,
//   Dimensions,
//   Alert,
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { width } = Dimensions.get('window');

// const DoneeProfile = ({ navigation }) => {
//   const [user, setUser] = useState({ name: 'Donee User', email: 'donee@example.com' });

//   useEffect(() => {
//     loadUserData();
//   }, []);

//   const loadUserData = async () => {
//     try {
//       const name = await AsyncStorage.getItem('userName');
//       const email = await AsyncStorage.getItem('userEmail');
//       if (name || email) {
//         setUser({
//           name: name || 'Donee User',
//           email: email || 'donee@example.com'
//         });
//       }
//     } catch (e) {
//       console.log('Error loading user data:', e);
//     }
//   };

//   const handleLogout = () => {
//     Alert.alert(
//       'Logout',
//       'Are you sure you want to sign out?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { 
//           text: 'Logout', 
//           style: 'destructive',
//           onPress: async () => {
//             await AsyncStorage.clear();
//             navigation.replace('LoginScreen');
//           } 
//         },
//       ]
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
//         <Text style={styles.headerTitle}>Donee Profile</Text>
//         <TouchableOpacity style={styles.settingsBtn}>
//           <MaterialCommunityIcons name="cog-outline" size={24} color="#0f172a" />
//         </TouchableOpacity>
//       </View>

//       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
//         {/* Profile Card */}
//         <View style={styles.profileCard}>
         
//           <Text style={styles.userName}>{user.name}</Text>
          
//           <View style={styles.badgeRow}>
//             <View style={styles.verifiedBadge}>
//               <MaterialCommunityIcons name="check-decagram" size={16} color="#10B981" />
//               <Text style={styles.verifiedText}>Verified Donee</Text>
//             </View>
//           </View>
//         </View>

    

//         {/* Menu Sections */}
//         <View style={styles.menuSection}>
//           <Text style={styles.sectionTitle}>Account Settings</Text>
          
//           <MenuButton 
//             icon="history" 
//             label="Assistance History" 
//             onPress={() => navigation.navigate('DoneeHistory')} 
//           />
         
//         </View>

//         <View style={styles.menuSection}>
         
          
//           <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//             <View style={styles.logoutIconBox}>
//               <MaterialCommunityIcons name="logout" size={22} color="#FA5252" />
//             </View>
//             <Text style={styles.logoutText}>Logout Account</Text>
//             <MaterialCommunityIcons name="chevron-right" size={20} color="#fed7d7" />
//           </TouchableOpacity>
//         </View>

//         <Text style={styles.versionText}>App Version 1.0.2</Text>

//       </ScrollView>

//       {/* Floating Bottom Navigation */}
//       <View style={styles.navWrapper}>
//         <View style={styles.navBar}>
//           <NavButton icon="home-outline" label="Home" onPress={() => navigation.navigate('DoneeDashboard')} />
//           <NavButton icon="history" label="History" onPress={() => navigation.navigate('DoneeHistory')} />
//           <NavButton icon="account" label="Profile" active />
//         </View>
//       </View>

//     </SafeAreaView>
//   );
// };

// const StatItem = ({ label, value, icon, color }) => (
//   <View style={styles.statItem}>
//     <MaterialCommunityIcons name={icon} size={22} color={color} />
//     <Text style={styles.statValue}>{value}</Text>
//     <Text style={styles.statLabel}>{label}</Text>
//   </View>
// );

// const MenuButton = ({ icon, label, onPress }) => (
//   <TouchableOpacity style={styles.menuBtn} onPress={onPress}>
//     <View style={styles.menuIconBox}>
//       <MaterialCommunityIcons name={icon} size={22} color="#64748b" />
//     </View>
//     <Text style={styles.menuLabel}>{label}</Text>
//     <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
//   </TouchableOpacity>
// );

// const NavButton = ({ icon, label, active, onPress }) => (
//   <TouchableOpacity style={[styles.navBtn, active && styles.navBtnActive]} onPress={onPress}>
//     <MaterialCommunityIcons name={icon} size={24} color={active ? '#fff' : '#94a3b8'} />
//     {active && <Text style={styles.navLabel}>{label}</Text>}
//   </TouchableOpacity>
// );

// const styles = StyleSheet.create({
//   mainWrapper: { flex: 1, backgroundColor: '#f8fafc' },
//   topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOpacity: 0.05, elevation: 5 },
//   backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
//   scrollContent: { padding: 25, paddingBottom: 150 },
//   profileCard: { alignItems: 'center', marginBottom: 30 },
//   avatarContainer: { position: 'relative', marginBottom: 15 },
//   avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#dcfce7', justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, elevation: 5 },
//   avatarText: { fontSize: 40, fontWeight: '900', color: '#10B981' },
//   editAvatarBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#10B981', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' },
//   userName: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
//   userEmail: { fontSize: 14, color: '#64748b', fontWeight: '600', marginTop: 4 },
//   badgeRow: { marginTop: 12 },
//   verifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#10B981' },
//   verifiedText: { fontSize: 12, fontWeight: '800', color: '#10B981', marginLeft: 6 },
//   statsContainer: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 25, padding: 20, justifyContent: 'space-around', shadowColor: '#000', shadowOpacity: 0.05, elevation: 2, marginBottom: 30 },
//   statItem: { alignItems: 'center' },
//   statValue: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 5 },
//   statLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
//   menuSection: { marginBottom: 25 },
//   sectionTitle: { fontSize: 13, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15, marginLeft: 5 },
//   menuBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.03, elevation: 1 },
//   menuIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
//   menuLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: '#0f172a' },
//   logoutBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginTop: 10, shadowColor: '#000', shadowOpacity: 0.03, elevation: 1 },
//   logoutIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#fef2f2', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
//   logoutText: { flex: 1, fontSize: 15, fontWeight: '700', color: '#FA5252' },
//   versionText: { textAlign: 'center', color: '#cbd5e1', fontSize: 12, marginTop: 20, fontWeight: '600' },
//   navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
//   navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 50, height: 70, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 10, paddingHorizontal: 10 },
//   navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
//   navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 110, height: 50 },
//   navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },
// });

// export default DoneeProfile;


import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  StatusBar, ScrollView, Dimensions, Alert,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const DoneeProfile = ({ navigation }) => {
  const [user, setUser] = useState({
    name: 'Donee User',
    email: 'donee@example.com',
    isVerified: false,
    isBlocked: false,
    blockedReason: '',
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const name = await AsyncStorage.getItem('userName');
      const email = await AsyncStorage.getItem('userEmail');
      const isVerified = await AsyncStorage.getItem('isVerified');
      const isBlocked = await AsyncStorage.getItem('isBlocked');
      const blockedReason = await AsyncStorage.getItem('blockedReason');
      setUser({
        name: name || 'Donee User',
        email: email || 'donee@example.com',
        isVerified: isVerified === 'true' || isVerified === '1',
        isBlocked: isBlocked === 'true' || isBlocked === '1',
        blockedReason: blockedReason || '',
      });
    } catch (e) {
      console.log('Error loading user data:', e);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await AsyncStorage.clear();
          navigation.replace('LoginScreen');
        }
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.mainWrapper}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Donee Profile</Text>
        <TouchableOpacity style={styles.settingsBtn}>
          <MaterialCommunityIcons name="cog-outline" size={24} color="#0f172a" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{user.name?.charAt(0)?.toUpperCase() || 'D'}</Text>
            </View>
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>

          <View style={styles.badgeRow}>
            {user.isVerified ? (
              <View style={styles.verifiedBadge}>
                <MaterialCommunityIcons name="check-decagram" size={16} color="#10B981" />
                <Text style={styles.verifiedText}>Verified Donee</Text>
              </View>
            ) : (
              <View style={styles.unverifiedBadge}>
                <MaterialCommunityIcons name="account-clock-outline" size={16} color="#f59e0b" />
                <Text style={styles.unverifiedText}>Verification Pending</Text>
              </View>
            )}
          </View>

          {/* Blocked Warning */}
          {user.isBlocked && (
            <View style={styles.blockedBanner}>
              <MaterialCommunityIcons name="block-helper" size={18} color="#ef4444" />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.blockedTitle}>Account Restricted</Text>
                {user.blockedReason ? (
                  <Text style={styles.blockedReason}>Reason: {user.blockedReason}</Text>
                ) : null}
              </View>
            </View>
          )}
        </View>

        {/* Menu Sections */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <MenuButton
            icon="history"
            label="Assistance History"
            onPress={() => navigation.navigate('DoneeHistory')}
          />
          <MenuButton
            icon="star-outline"
            label="My Rating History"
            onPress={() => navigation.navigate('DoneeRatingHistory')}
          />
        </View>

        <View style={styles.menuSection}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <View style={styles.logoutIconBox}>
              <MaterialCommunityIcons name="logout" size={22} color="#FA5252" />
            </View>
            <Text style={styles.logoutText}>Logout Account</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#fed7d7" />
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>App Version 1.0.2</Text>
      </ScrollView>

      {/* Bottom Nav */}
      <View style={styles.navWrapper}>
        <View style={styles.navBar}>
          <NavButton icon="home-outline" label="Home" onPress={() => navigation.navigate('DoneeDashboard')} />
          <NavButton icon="history" label="History" onPress={() => navigation.navigate('DoneeHistory')} />
          <NavButton icon="account" label="Profile" active />
        </View>
      </View>
    </SafeAreaView>
  );
};

const MenuButton = ({ icon, label, onPress }) => (
  <TouchableOpacity style={styles.menuBtn} onPress={onPress}>
    <View style={styles.menuIconBox}>
      <MaterialCommunityIcons name={icon} size={22} color="#64748b" />
    </View>
    <Text style={styles.menuLabel}>{label}</Text>
    <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
  </TouchableOpacity>
);

const NavButton = ({ icon, label, active, onPress }) => (
  <TouchableOpacity style={[styles.navBtn, active && styles.navBtnActive]} onPress={onPress}>
    <MaterialCommunityIcons name={icon} size={24} color={active ? '#fff' : '#94a3b8'} />
    {active && <Text style={styles.navLabel}>{label}</Text>}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  mainWrapper: { flex: 1, backgroundColor: '#f8fafc' },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOpacity: 0.05, elevation: 5 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  scrollContent: { padding: 25, paddingBottom: 150 },
  profileCard: { alignItems: 'center', marginBottom: 30 },
  avatarContainer: { marginBottom: 15 },
  avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#dcfce7', justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, elevation: 5 },
  avatarText: { fontSize: 40, fontWeight: '900', color: '#10B981' },
  userName: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  userEmail: { fontSize: 14, color: '#64748b', fontWeight: '600', marginTop: 4 },
  badgeRow: { marginTop: 12 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#10B981' },
  verifiedText: { fontSize: 12, fontWeight: '800', color: '#10B981', marginLeft: 6 },
  unverifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbeb', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#f59e0b' },
  unverifiedText: { fontSize: 12, fontWeight: '800', color: '#f59e0b', marginLeft: 6 },
  blockedBanner: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fef2f2', borderRadius: 16, padding: 14, marginTop: 14, borderWidth: 1, borderColor: '#fecaca', width: '100%' },
  blockedTitle: { fontSize: 13, fontWeight: '800', color: '#ef4444' },
  blockedReason: { fontSize: 12, color: '#dc2626', marginTop: 2 },
  menuSection: { marginBottom: 25 },
  sectionTitle: { fontSize: 13, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15, marginLeft: 5 },
  menuBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.03, elevation: 1 },
  menuIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: '#0f172a' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginTop: 10, shadowColor: '#000', shadowOpacity: 0.03, elevation: 1 },
  logoutIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#fef2f2', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  logoutText: { flex: 1, fontSize: 15, fontWeight: '700', color: '#FA5252' },
  versionText: { textAlign: 'center', color: '#cbd5e1', fontSize: 12, marginTop: 20, fontWeight: '600' },
  navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 50, height: 70, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 10, paddingHorizontal: 10 },
  navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
  navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 110, height: 50 },
  navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },
});

export default DoneeProfile;