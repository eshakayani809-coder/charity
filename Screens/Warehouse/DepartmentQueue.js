import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  Dimensions 
} from 'react-native';

const { width } = Dimensions.get('window');

// Reusable components matching your web imports
const StatusBadge = ({ status }) => {
  const isPending = status === 'Pending';
  return (
    <View style={[styles.badge, isPending ? styles.badgePending : styles.badgeProcess]}>
      <Text style={[styles.badgeText, isPending ? styles.badgeTextPending : styles.badgeTextProcess]}>
        {status}
      </Text>
    </View>
  );
};

const StatCard = ({ title, value, icon, color, trend }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIconContainer, { backgroundColor: color === 'green' ? '#DCFCE7' : '#F1F5F9' }]}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
    </View>
    <View style={styles.statContent}>
      <Text style={styles.statTitle}>{title}</Text>
      <View style={styles.statValueRow}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTrend}>{trend}%</Text>
      </View>
    </View>
  </View>
);

const DepartmentQueue = ({ title = "Washing Dept", icon = "🧼", color = '#2563EB' }) => {
  const stats = [
    { title: 'Units in Queue', value: '42', icon: '🕒', color: 'secondary', trend: '+5' },
    { title: 'Done Today', value: '18', icon: '✅', color: 'green', trend: '+12' },
  ];

  const data = [
    { id: 'ITM-901', itemName: 'Leather Jacket', qty: 1, arrived: '2h ago', status: 'Pending' },
    { id: 'ITM-812', itemName: 'Woolen Sweaters', qty: 10, arrived: '4h ago', status: 'In Process' },
    { id: 'ITM-773', itemName: 'Denim Jeans', qty: 5, arrived: 'Yesterday', status: 'Pending' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.headerCard}>
        <View style={styles.headerLeft}>
          <View style={[styles.mainIconContainer, { backgroundColor: `${color}15` }]}>
            <Text style={{ fontSize: 32 }}>{icon}</Text>
          </View>
          <View style={styles.headerTextContent}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Text style={styles.headerSubtitle}>Manage processing queue</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.historyButton}>
          <Text style={styles.historyButtonText}>📜 History</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </View>

      {/* Processing Queue List (Table Replacement) */}
      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>Processing Queue</Text>
        {data.map((item, index) => (
          <View key={item.id} style={[styles.tableRow, index === data.length - 1 && { borderBottomWidth: 0 }]}>
            <View style={styles.rowTop}>
              <View>
                <Text style={styles.rowId}>{item.id}</Text>
                <Text style={styles.rowName}>{item.itemName}</Text>
              </View>
              <StatusBadge status={item.status} />
            </View>
            
            <View style={styles.rowBottom}>
              <View style={styles.detailsRow}>
                <Text style={styles.detailText}>Qty: {item.qty}</Text>
                <View style={styles.dot} />
                <Text style={styles.detailText}>{item.arrived}</Text>
              </View>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>Mark Ready</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  contentContainer: { padding: 16, paddingBottom: 40 },
  
  // Header Styles
  headerCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  mainIconContainer: { padding: 12, borderRadius: 16, marginRight: 16 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#0F172A' },
  headerSubtitle: { fontSize: 13, color: '#64748B', marginTop: 2 },
  historyButton: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#FFF'
  },
  historyButtonText: { fontWeight: '700', color: '#1E293B', fontSize: 13 },

  // Stat Cards
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  statCard: {
    backgroundColor: '#FFF',
    width: (width - 48) / 2,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  statIconContainer: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statTitle: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4 },
  statValue: { fontSize: 20, fontWeight: '900', color: '#0F172A' },
  statTrend: { fontSize: 10, color: '#16A34A', fontWeight: '700' },

  // Table/List Styles
  tableCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  tableTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 20 },
  tableRow: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  rowId: { fontSize: 10, fontWeight: '700', color: '#94A3B8' },
  rowName: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  rowBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailsRow: { flexDirection: 'row', alignItems: 'center' },
  detailText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#CBD5E1', marginHorizontal: 8 },
  
  // Badge Styles
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgePending: { backgroundColor: '#FEF3C7' },
  badgeProcess: { backgroundColor: '#DBEAFE' },
  badgeText: { fontSize: 10, fontWeight: '800' },
  badgeTextPending: { color: '#D97706' },
  badgeTextProcess: { color: '#2563EB' },

  // Button Styles
  actionButton: { backgroundColor: '#0F172A', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  actionButtonText: { color: '#FFF', fontSize: 11, fontWeight: '700' }
});

export default DepartmentQueue;