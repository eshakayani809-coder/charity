import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigationState } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

const DonorDashboardScreen = ({ navigation, route }) => {
  const loggedInUser = route?.params?.user;

  // Hooks
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true })
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.mainWrapper}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.greetingText}>Welcome back,</Text>
          <Text style={styles.userNameText}>{loggedInUser?.name || 'Kind Donor'}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity 
            style={styles.notificationBtn} 
            onPress={() => navigation.navigate('DonorNotification')}
          >
            <Icon name="bell-outline" size={26} color="#1E293B" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('DonorProfileScreen')}>
            <View style={styles.avatarPlaceholder}>
               <Icon name="account" size={30} color="#10B981" />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <TouchableOpacity 
          style={styles.mainActionCard}
          onPress={() => navigation.navigate('AddDonationScreen', { user: loggedInUser })}
          activeOpacity={0.9}
        >
          <View style={[styles.actionIconBox, { backgroundColor: '#10B981' }]}>
            <Icon name="plus-box" size={32} color="#fff" />
          </View>
          <View style={styles.actionTextContent}>
            <Text style={styles.actionTitle}>New Donation</Text>
            <Text style={styles.actionSub}>Give your pre-loved clothes a new life</Text>
          </View>
          <Icon name="chevron-right" size={24} color="#cbd5e1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.mainActionCard}
          onPress={() => navigation.navigate('DonorHistoryScreen')}
          activeOpacity={0.9}
        >
          <View style={[styles.actionIconBox, { backgroundColor: '#3b82f6' }]}>
            <Icon name="history" size={32} color="#fff" />
          </View>
          <View style={styles.actionTextContent}>
            <Text style={styles.actionTitle}>Track History</Text>
            <Text style={styles.actionSub}>See the journey of your donations</Text>
          </View>
          <Icon name="chevron-right" size={24} color="#cbd5e1" />
        </TouchableOpacity>

        {/* Support Section */}
        <View style={styles.supportSection}>
          <Text style={styles.sectionTitle}>Direct Assistance</Text>
          <TouchableOpacity 
            style={styles.supportCard}
            onPress={() => navigation.navigate('DonorSupportChat')}
            activeOpacity={0.8}
          >
            <View style={styles.supportIconBg}>
              <Icon name="chat-processing-outline" size={28} color="#10B981" />
            </View>
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text style={styles.supportTitle}>Live Chat Support</Text>
              <Text style={styles.supportSub}>Start Chat</Text>
            </View>
            
          </TouchableOpacity>
        </View>

        {/* Inspirational Quote */}
        <View style={styles.quoteCard}>
          <Icon name="format-quote-open" size={30} color="#10B981" style={{ opacity: 0.3 }} />
          <Text style={styles.quoteText}>
            "We make a living by what we get, but we make a life by what we give."
          </Text>
        </View>

      </ScrollView>

      {/* Floating Bottom Navigation */}
      <View style={styles.navWrapper}>
        <View style={styles.navBar}>
          <NavButton icon="home" label="Home" active />
          <NavButton icon="clipboard-list-outline" label="History" onPress={() => navigation.navigate('DonorHistoryScreen')} />
          <NavButton icon="account-outline" label="Profile" onPress={() => navigation.navigate('DonorProfileScreen')} />
        </View>
      </View>

    </SafeAreaView>
  );
};

const StatCard = ({ icon, count, label, color }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIconBox, { backgroundColor: color + '15' }]}>
      <Icon name={icon} size={24} color={color} />
    </View>
    <Text style={styles.statCount}>{count}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const NavButton = ({ icon, label, active, onPress }) => (
  <TouchableOpacity style={[styles.navBtn, active && styles.navBtnActive]} onPress={onPress}>
    <Icon name={icon} size={24} color={active ? '#fff' : '#94a3b8'} />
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  greetingText: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  userNameText: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  profileBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  notificationBtn: { position: 'relative', backgroundColor: '#f1f5f9', borderRadius: 25, marginRight: 15, borderWidth: 2, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', width: 50, height: 50 },
  notificationDot: { position: 'absolute', top: 10, right: 12, width: 10, height: 10, backgroundColor: '#EF4444', borderRadius: 5, borderWidth: 2, borderColor: '#F1F5F9' },
  scrollContent: { padding: 25, paddingBottom: 150 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statCard: {
    width: (width - 70) / 3,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statCount: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
  statLabel: { fontSize: 11, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 20, marginLeft: 5 },
  mainActionCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 25,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  actionIconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  actionTextContent: { flex: 1, marginLeft: 15 },
  actionTitle: { fontSize: 17, fontWeight: '800', color: '#0f172a' },
  actionSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  supportSection: { marginTop: 15 },
  supportCard: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  supportIconBg: { backgroundColor: '#f0fdf4', padding: 12, borderRadius: 15 },
  supportTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  supportSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  activeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981', marginRight: 5 },
  activeText: { fontSize: 10, fontWeight: '900', color: '#15803d', textTransform: 'uppercase' },
  quoteCard: { marginTop: 30, backgroundColor: '#fff', padding: 25, borderRadius: 25, alignItems: 'center', borderLeftWidth: 5, borderLeftColor: '#10B981' },
  quoteText: { textAlign: 'center', fontSize: 15, fontStyle: 'italic', color: '#475569', lineHeight: 24, fontWeight: '500' },
  quoteAuthor: { marginTop: 10, fontSize: 13, fontWeight: '800', color: '#94a3b8' },
  navWrapper: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  navBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    width: width - 50,
    height: 70,
    borderRadius: 35,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    paddingHorizontal: 10,
  },
  navBtn: { alignItems: 'center', justifyContent: 'center', width: 60, height: 60 },
  navBtnActive: { flexDirection: 'row', backgroundColor: '#10B981', paddingHorizontal: 18, borderRadius: 25, width: 110, height: 50 },
  navLabel: { color: '#fff', fontWeight: '900', fontSize: 13, marginLeft: 8 },
});

export default DonorDashboardScreen;