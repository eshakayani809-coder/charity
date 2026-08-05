import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StatusBar
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import APIbase from '../../APIbase';


const API_BASE_URL = `${APIbase.BASE_URL}/api/`;

const DonorNotification = () => {
  const navigation = useNavigation();
  const [broadcasts, setBroadcasts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [markingId, setMarkingId] = useState(null);

  const fetchBroadcasts = async () => {
    try {
      setFetching(true);
      const response = await fetch(`${API_BASE_URL}GetAll`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setBroadcasts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch broadcasts:', err.message);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchBroadcasts();
  }, []);

  const handleMarkAsRead = async (broadcastId) => {
    try {
      setMarkingId(broadcastId);
      const response = await fetch(`${API_BASE_URL}MarkAsRead/${broadcastId}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to mark as read');

      setBroadcasts(prev =>
        prev.map(b =>
          b.BroadcastId === broadcastId ? { ...b, Status: 0 } : b
        )
      );
    } catch (err) {
      alert('Failed to mark as read: ' + err.message);
    } finally {
      setMarkingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' • ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const unreadCount = broadcasts.filter(b => b.Status === 1).length;

  const renderItem = ({ item }) => {
    const isUnread = item.Status === 1;
    const isLoading = markingId === item.BroadcastId;

    return (
      <View style={[styles.card, isUnread ? styles.cardUnread : styles.cardRead]}>
        <View style={[styles.iconBox, isUnread ? styles.iconBoxUnread : styles.iconBoxRead]}>
          <Icon name="bullhorn" size={20} color={isUnread ? '#10B981' : '#94A3B8'} />
        </View>

        <View style={styles.body}>
          <View style={styles.messageRow}>
            {isUnread && <View style={styles.unreadDot} />}
            <Text style={[styles.messageText, isUnread ? styles.textUnread : styles.textRead]}>
              {item.Message}
            </Text>
          </View>
          <View style={styles.dateRow}>
            <Icon name="clock-outline" size={12} color="#94A3B8" />
            <Text style={styles.dateText}>{formatDate(item.DateTime)}</Text>
          </View>
        </View>

        {isUnread ? (
          <TouchableOpacity
            style={[styles.readButton, isLoading && styles.readButtonDisabled]}
            onPress={() => handleMarkAsRead(item.BroadcastId)}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#10B981" />
            ) : (
              <Icon name="check-circle" size={14} color="#10B981" />
            )}
            <Text style={styles.readButtonText}>
              {isLoading ? 'SAVING...' : 'MARK READ'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.readBadge}>
            <Text style={styles.readBadgeText}>READ</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="chevron-left" size={28} color="#1E293B" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>NOTIFICATIONS</Text>
            <Text style={styles.headerSubtitle}>Broadcasts from warehouse admins</Text>
          </View>
        </View>

        {unreadCount > 0 && (
          <View style={styles.unreadCountBadge}>
            <Icon name="bell-ring" size={16} color="#EF4444" />
            <Text style={styles.unreadCountText}>{unreadCount} unread</Text>
          </View>
        )}
      </View>

      {fetching ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : broadcasts.length === 0 ? (
        <View style={styles.centerContainer}>
          <View style={styles.emptyIconBox}>
            <Icon name="bullhorn-outline" size={36} color="#94A3B8" />
          </View>
          <Text style={styles.emptyText}>NO NOTIFICATIONS YET</Text>
        </View>
      ) : (
        <FlatList
          data={broadcasts}
          keyExtractor={(item) => item.BroadcastId.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', marginTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 10, padding: 5, marginLeft: -10 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#111827', letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 12, color: '#6B7280', fontWeight: '600', marginTop: 2 },
  unreadCountBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderColor: '#FEE2E2', borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 6 },
  unreadCountText: { fontSize: 12, fontWeight: '900', color: '#DC2626' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 14, fontWeight: '600', color: '#94A3B8', marginTop: 12 },
  emptyIconBox: { width: 70, height: 70, backgroundColor: '#F1F5F9', borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  emptyText: { fontSize: 13, fontWeight: '800', color: '#94A3B8', letterSpacing: 1.5 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 10 },
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFF', borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1 },
  cardUnread: { borderColor: '#A7F3D0', elevation: 2, shadowColor: '#10B981', shadowOpacity: 0.1, shadowRadius: 10 },
  cardRead: { borderColor: '#F1F5F9' },
  iconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 15, marginTop: 2 },
  iconBoxUnread: { backgroundColor: '#D1FAE5' },
  iconBoxRead: { backgroundColor: '#F8FAFC' },
  body: { flex: 1, marginRight: 10 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-start' },
  unreadDot: { width: 8, height: 8, backgroundColor: '#10B981', borderRadius: 4, marginTop: 6, marginRight: 8 },
  messageText: { fontSize: 14, lineHeight: 22, flexShrink: 1 },
  textUnread: { fontWeight: '700', color: '#111827' },
  textRead: { fontWeight: '500', color: '#64748B' },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 5 },
  dateText: { fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  readButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, gap: 5, alignSelf: 'flex-start', marginTop: 5 },
  readButtonDisabled: { opacity: 0.5 },
  readButtonText: { fontSize: 10, fontWeight: '900', color: '#10B981', letterSpacing: 0.5 },
  readBadge: { alignSelf: 'flex-start', marginTop: 10 },
  readBadgeText: { fontSize: 10, fontWeight: '900', color: '#CBD5E1', letterSpacing: 1 },
});

export default DonorNotification;
