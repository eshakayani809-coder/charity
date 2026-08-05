import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const ProfileScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.mainWrapper}>
      <View style={styles.container}>
        <Text style={styles.headerText}>Profile</Text>
        
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Icon name="account" size={80} color="#7A5C58" />
          </View>
          <Text style={styles.userName}>Rider Name</Text>
          <Text style={styles.userEmail}>rider@charity.com</Text>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="pencil" size={24} color="#7A5C58" />
            <Text style={styles.menuText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="bell-outline" size={24} color="#7A5C58" />
            <Text style={styles.menuText}>Notifications</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Login')}>
            <Icon name="logout" size={24} color="#800020" />
            <Text style={[styles.menuText, { color: '#800020' }]}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Navbar with labels */}
        <View style={styles.bottomNavbar}>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderDashboard')}>
            <Icon name="home-outline" size={28} color="#666" />
            <Text style={styles.navText}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('RiderHistory')}>
            <Icon name="clock-outline" size={28} color="#666" />
            <Text style={styles.navText}>History</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ProfileScreen')}>
            <Icon name="account" size={28} color="#800020" />
            <Text style={[styles.navText, { color: '#800020' }]}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainWrapper: { flex: 1, backgroundColor: '#EAD7D3' },
  container: { flex: 1 },
  headerText: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginTop: 40, color: '#4A322F' },
  profileSection: { alignItems: 'center', marginTop: 30 },
  avatarContainer: { backgroundColor: '#FFF', padding: 20, borderRadius: 60, elevation: 5 },
  userName: { fontSize: 20, fontWeight: 'bold', marginTop: 15, color: '#4A322F' },
  userEmail: { fontSize: 14, color: '#666' },
  menuContainer: { marginTop: 40, paddingHorizontal: 30 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 15, elevation: 2 },
  menuText: { fontSize: 16, marginLeft: 15, color: '#4A322F', fontWeight: '500' },
  bottomNavbar: { 
    flexDirection: 'row', 
    backgroundColor: '#FFF', 
    height: 70, 
    justifyContent: 'space-around', 
    alignItems: 'center', 
    position: 'absolute', 
    bottom: 0, 
    width: '100%' 
  },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 12, color: '#666', marginTop: 2 }
});

export default ProfileScreen;
