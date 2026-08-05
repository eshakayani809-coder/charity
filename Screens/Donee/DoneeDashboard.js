import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const DoneeDashboard = ({ navigation }) => {
  const route = useRoute();
  const isActive = (screenName) => route.name === screenName;

  return (
    <SafeAreaView style={styles.mainWrapper}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.greetingText}>Need help?</Text>
          <Text style={styles.dashboardTitle}>Donee Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('DoneeProfile')}>
          <View style={styles.avatarPlaceholder}>
             <MaterialCommunityIcons name="account" size={30} color="#10B981" />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Main Request Section */}
        <Text style={styles.sectionTitle}>Request Assistance For</Text>
        
        <View style={styles.cardContainer}>
          <RequestOption 
            title="NGO / Organization" 
            sub="Register your verified NGO for aid"
            icon="bank-outline" 
            color="#3b82f6"
            onPress={() => navigation.navigate('RequestClothScreen', { requestType: 'NGO' })}
          />
          <RequestOption 
            title="On Behalf of Someone" 
            sub="Help someone in your community"
            icon="account-group-outline" 
            color="#8b5cf6"
            onPress={() => navigation.navigate('RequestClothScreen', { requestType: 'Behalf' })}
          />
          <RequestOption 
            title="Request for Myself" 
            sub="Personal assistance for you or family"
            icon="account-heart-outline" 
            color="#10B981"
            onPress={() => navigation.navigate('RequestClothScreen', { requestType: 'Myself' })}
          />
        </View>

        {/* Support Card */}
        <Text style={styles.sectionTitle}>Direct Support</Text>
        <TouchableOpacity
          style={styles.supportCard}
          onPress={() => navigation.navigate('DoneeSupportChat')}
          activeOpacity={0.8}
        >
          <View style={styles.supportIconBg}>
            <MaterialCommunityIcons name="chat-question-outline" size={28} color="#10B981" />
          </View>
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text style={styles.supportTitle}>Assistance Center</Text>
            <Text style={styles.supportSub}>Connect with our support team</Text>
          </View>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Active</Text>
          </View>
        </TouchableOpacity>

        {/* Impact Gallery */}
        <Text style={styles.sectionTitle}>Impact Gallery</Text>
        <View style={styles.gallery}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=300' }} style={styles.galleryImg} />
          <Image source={{ uri: 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=80&w=300' }} style={styles.galleryImg} />
          <Image source={{ uri: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=300' }} style={styles.galleryImg} />
        </View>

      </ScrollView>

      {/* Floating Bottom Navigation */}
      <View style={styles.navWrapper}>
        <View style={styles.navBar}>
          <NavButton 
            icon="home-variant" 
            label="Home" 
            active={isActive('DoneeDashboard')} 
            onPress={() => navigation.navigate('DoneeDashboard')} 
          />
          <NavButton 
            icon="history" 
            label="History" 
            active={isActive('DoneeHistory')} 
            onPress={() => navigation.navigate('DoneeHistory')} 
          />
          <NavButton 
            icon="account-outline" 
            label="Profile" 
            active={isActive('DoneeProfile')} 
            onPress={() => navigation.navigate('DoneeProfile')} 
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const RequestOption = ({ title, sub, icon, color, onPress }) => (
  <TouchableOpacity style={styles.optionCard} onPress={onPress} activeOpacity={0.9}>
    <View style={[styles.optionIconBg, { backgroundColor: color + '15' }]}>
      <MaterialCommunityIcons name={icon} size={28} color={color} />
    </View>
    <View style={styles.optionTextContent}>
      <Text style={styles.optionTitle}>{title}</Text>
      <Text style={styles.optionSub}>{sub}</Text>
    </View>
    <MaterialCommunityIcons name="chevron-right" size={24} color="#cbd5e1" />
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 5,
  },
  greetingText: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  dashboardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  profileBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#e2e8f0' },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 150 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 30, marginBottom: 15, marginLeft: 5 },
  cardContainer: { gap: 12 },
  optionCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 2,
  },
  optionIconBg: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  optionTextContent: { flex: 1, marginLeft: 15 },
  optionTitle: { fontSize: 17, fontWeight: '800', color: '#0f172a' },
  optionSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  supportCard: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 2,
  },
  supportIconBg: { backgroundColor: '#f0fdf4', padding: 12, borderRadius: 15 },
  supportTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  supportSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981', marginRight: 5 },
  statusText: { fontSize: 10, fontWeight: '900', color: '#15803d', textTransform: 'uppercase' },
  gallery: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  galleryImg: { flex: 1, height: 110, borderRadius: 18, backgroundColor: '#e2e8f0' },
  quoteBox: { marginTop: 30, backgroundColor: '#fff', padding: 25, borderRadius: 25, alignItems: 'center', borderLeftWidth: 5, borderLeftColor: '#10B981' },
  quoteText: { textAlign: 'center', fontSize: 14, fontStyle: 'italic', color: '#475569', fontWeight: '600', lineHeight: 22 },
  navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  navBar: { flexDirection: 'row', backgroundColor: '#fff', width: width - 50, height: 70, borderRadius: 35, justifyContent: 'space-around', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 10, paddingHorizontal: 10 },
  navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
  navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 110, height: 50 },
  navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },
});

export default DoneeDashboard;