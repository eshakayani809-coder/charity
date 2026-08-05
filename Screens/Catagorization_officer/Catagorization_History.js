import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Dimensions,
  TextInput,
  Image,
  Modal,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// ─── Helpers ────────────────────────────────────────────────────────────────

const conditionLabel = (c) => {
  const map = { Good: 'Wearable', NeedWash: 'Needs Wash', NeedRepair: 'Needs Repair', NotWearable: 'Not Wearable' };
  return map[c] || c;
};

const categoryLabel = (c) => {
  const map = { Male: 'Men', Female: 'Women', MaleChild: 'Kids', FemaleChild: 'Infant' };
  return map[c] || c;
};

const getConditionColor = (c) => {
  const label = conditionLabel(c);
  if (label === 'Wearable') return '#10b981';
  if (label === 'Needs Wash') return '#3b82f6';
  if (label === 'Needs Repair') return '#f59e0b';
  if (label === 'Not Wearable') return '#ef4444';
  return '#64748b';
};

const getConditionIcon = (c) => {
  const label = conditionLabel(c);
  if (label === 'Wearable') return 'check-decagram';
  if (label === 'Needs Wash') return 'washing-machine';
  if (label === 'Needs Repair') return 'wrench';
  if (label === 'Not Wearable') return 'alert-decagram';
  return 'tag';
};

// ─── Batch Modal Component ──────────────────────────────────────────────────
const BatchModal = ({ batch, visible, onClose }) => {
  if (!batch) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalDragHandle} />

          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Batch Details</Text>
              <Text style={styles.modalSubtitle}>{batch.sourceType} • {batch.sourceId}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseCircle}>
              <MaterialCommunityIcons name="close" size={20} color="#1e293b" />
            </TouchableOpacity>
          </View>

          {/* Batch Stats Row */}
          <View style={styles.modalStatsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{batch?.items?.length || 0}</Text>
              <Text style={styles.statLabel}>Items</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{batch.date.split(',')[0]}</Text>
              <Text style={styles.statLabel}>Date</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{batch.time}</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>
          </View>

          {/* Items List */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalList}>
            <Text style={styles.listSectionTitle}>Categorized Items</Text>
            {(batch?.items || []).map((item, idx) => (
              <View key={idx} style={styles.itemDetailCard}>
                <View style={styles.itemImageContainer}>
                  <MaterialCommunityIcons name="hanger" size={28} color="#cbd5e1" />
                </View>
                <View style={styles.itemMainInfo}>
                  <View style={styles.itemNameRow}>
                    <Text style={styles.itemOrderText}>#{idx + 1}</Text>
                    <Text style={styles.itemTitleText}>{item?.ItemType || 'Unknown Item'}</Text>
                  </View>
                  <Text style={styles.itemSpecText}>
                    {categoryLabel(item?.Category)} • Size {item?.Size} • {item?.Season}
                  </Text>
                  <View style={[styles.inlineBadge, { backgroundColor: getConditionColor(item?.Condition) + '15' }]}>
                    <MaterialCommunityIcons name={getConditionIcon(item?.Condition)} size={12} color={getConditionColor(item?.Condition)} />
                    <Text style={[styles.inlineBadgeText, { color: getConditionColor(item?.Condition) }]}>{conditionLabel(item?.Condition)}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.viewPhotoBtn}>
                  <MaterialCommunityIcons name="image-outline" size={20} color="#6366f1" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          {/* Finalize/Close Footer */}
          <View style={styles.modalFooter}>
            <TouchableOpacity onPress={onClose} style={styles.footerActionBtn}>
              <Text style={styles.footerActionBtnText}>DONE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// ─── Main History Component ─────────────────────────────────────────────────
const Catagorization_History = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('DONOR');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Mock Data
  const batches = [
    {
      key: '1',
      sourceType: 'DONOR',
      sourceId: '8234',
      date: 'May 11, 2026',
      time: '10:45 AM',
      items: [
        { ItemType: 'Shirt', Category: 'Male', Size: 'M', Season: 'Summer', Condition: 'Good' },
        { ItemType: 'Pants', Category: 'Male', Size: '32', Season: 'All-season', Condition: 'NeedWash' },
      ]
    },
    {
      key: '2',
      sourceType: 'WAREHOUSE',
      sourceId: 'WH-091',
      date: 'May 10, 2026',
      time: '02:15 PM',
      items: [
        { ItemType: 'Jacket', Category: 'Female', Size: 'L', Season: 'Winter', Condition: 'Good' },
        { ItemType: 'Sweater', Category: 'Female', Size: 'M', Season: 'Winter', Condition: 'NeedRepair' },
      ]
    }
  ];

  const filteredBatches = batches
    .filter(b => b?.sourceType === activeTab)
    .filter(b =>
      searchQuery === '' ||
      b?.sourceId?.includes(searchQuery) ||
      (b?.items || []).some(i => i?.ItemType?.toLowerCase()?.includes(searchQuery.toLowerCase()))
    );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Page Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>History</Text>
          <Text style={styles.headerSubtitle}>Past Categorizations</Text>
        </View>
        <View style={styles.totalItemsBox}>
          <Text style={styles.totalItemsCount}>
            {(batches || []).reduce((s, b) => s + (b?.items?.length || 0), 0)}
          </Text>
          <Text style={styles.totalItemsLabel}>Items</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Modern Tab Bar */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'DONOR' && styles.activeTab]}
            onPress={() => setActiveTab('DONOR')}
          >
            <MaterialCommunityIcons
              name="account-group-outline"
              size={20}
              color={activeTab === 'DONOR' ? '#6366f1' : '#94a3b8'}
            />
            <Text style={[styles.tabLabel, activeTab === 'DONOR' && styles.activeTabLabel]}>Donor Requests</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'WAREHOUSE' && styles.activeTab]}
            onPress={() => setActiveTab('WAREHOUSE')}
          >
            <MaterialCommunityIcons
              name="warehouse"
              size={20}
              color={activeTab === 'WAREHOUSE' ? '#6366f1' : '#94a3b8'}
            />
            <Text style={[styles.tabLabel, activeTab === 'WAREHOUSE' && styles.activeTabLabel]}>Internal Batches</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrapper}>
          <MaterialCommunityIcons name="magnify" size={22} color="#cbd5e1" />
          <TextInput
            placeholder="Search by ID or item name..."
            placeholderTextColor="#94a3b8"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* History List */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
          {filteredBatches.map((batch) => (
            <TouchableOpacity
              key={batch.key}
              style={styles.batchCard}
              onPress={() => { setSelectedBatch(batch); setModalVisible(true); }}
              activeOpacity={0.8}
            >
              <View style={styles.cardRibbon} />
              <View style={styles.batchCardContent}>
                <View style={styles.batchHeaderRow}>
                  <View style={styles.batchIdentity}>
                    <Text style={styles.batchIdText}>#{batch.sourceId}</Text>
                    <View style={styles.sourceTag}>
                      <Text style={styles.sourceTagText}>{batch.sourceType}</Text>
                    </View>
                  </View>
                  <Text style={styles.batchTimeText}>{batch.time}</Text>
                </View>

                <Text style={styles.batchDateText}>{batch.date}</Text>

                <View style={styles.batchFooterRow}>
                  <View style={styles.itemPreviewRow}>
                    <View style={styles.itemIconCircle}>
                      <MaterialCommunityIcons name="hanger" size={14} color="#6366f1" />
                    </View>
                    <Text style={styles.itemCountText}>{batch.items.length} items categorized</Text>
                  </View>
                  <View style={styles.actionLinkRow}>
                    <Text style={styles.actionLinkText}>Details</Text>
                    <MaterialCommunityIcons name="chevron-right" size={16} color="#6366f1" />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {filteredBatches.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="clipboard-text-search-outline" size={48} color="#e2e8f0" />
              </View>
              <Text style={styles.emptyStateTitle}>No Records Found</Text>
              <Text style={styles.emptyStateSubtitle}>Try searching with a different ID or keyword</Text>
            </View>
          )}
        </ScrollView>
      </View>

      <BatchModal
        batch={selectedBatch}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', marginTop: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', borderRadius: 12 },
  headerTitleContainer: { flex: 1, marginLeft: 15 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  headerSubtitle: { fontSize: 12, fontWeight: '600', color: '#94a3b8' },
  totalItemsBox: { alignItems: 'center', paddingHorizontal: 12, borderLeftWidth: 1, borderLeftColor: '#f1f5f9' },
  totalItemsCount: { fontSize: 18, fontWeight: '900', color: '#6366f1' },
  totalItemsLabel: { fontSize: 10, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' },

  content: { flex: 1, padding: 20 },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    padding: 6,
    borderRadius: 20,
    marginBottom: 20
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    gap: 8
  },
  activeTab: { backgroundColor: '#fff', elevation: 4, shadowColor: '#6366f1', shadowOpacity: 0.1, shadowRadius: 10 },
  tabLabel: { fontSize: 13, fontWeight: '800', color: '#94a3b8' },
  activeTabLabel: { color: '#1e293b' },

  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    height: 55,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#1e293b' },

  batchCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 24,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 15,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  cardRibbon: { width: 6, backgroundColor: '#6366f1' },
  batchCardContent: { flex: 1, padding: 20 },
  batchHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  batchIdentity: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  batchIdText: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
  sourceTag: { backgroundColor: '#f5f3ff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  sourceTagText: { fontSize: 9, fontWeight: '900', color: '#6366f1', textTransform: 'uppercase' },
  batchTimeText: { fontSize: 12, fontWeight: '700', color: '#6366f1' },
  batchDateText: { fontSize: 13, fontWeight: '600', color: '#64748b', marginBottom: 15 },
  batchFooterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f8fafc' },
  itemPreviewRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemIconCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#f5f3ff', alignItems: 'center', justifyContent: 'center' },
  itemCountText: { fontSize: 12, fontWeight: '800', color: '#475569' },
  actionLinkRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  actionLinkText: { fontSize: 12, fontWeight: '900', color: '#6366f1' },

  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.05 },
  emptyStateTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  emptyStateSubtitle: { fontSize: 13, fontWeight: '600', color: '#94a3b8', marginTop: 5, textAlign: 'center' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    height: height * 0.85,
    paddingTop: 12
  },
  modalDragHandle: { width: 40, height: 5, backgroundColor: '#e2e8f0', borderRadius: 2.5, alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 30, marginBottom: 25 },
  modalTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  modalSubtitle: { fontSize: 14, fontWeight: '700', color: '#6366f1' },
  modalCloseCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },

  modalStatsRow: { flexDirection: 'row', paddingHorizontal: 30, marginBottom: 30, gap: 15 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '900', color: '#1e293b' },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginTop: 4 },
  statDivider: { width: 1, height: '60%', backgroundColor: '#f1f5f9', alignSelf: 'center' },

  modalList: { paddingHorizontal: 25, paddingBottom: 50 },
  listSectionTitle: { fontSize: 16, fontWeight: '900', color: '#1e293b', marginBottom: 15, marginLeft: 5 },
  itemDetailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 24,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.04
  },
  itemImageContainer: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center' },
  itemMainInfo: { flex: 1, marginLeft: 15 },
  itemNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemOrderText: { fontSize: 10, fontWeight: '900', color: '#94a3b8', backgroundColor: '#f1f5f9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  itemTitleText: { fontSize: 15, fontWeight: '900', color: '#0f172a' },
  itemSpecText: { fontSize: 12, fontWeight: '600', color: '#64748b', marginVertical: 4 },
  inlineBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  inlineBadgeText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  viewPhotoBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f5f3ff', alignItems: 'center', justifyContent: 'center' },

  modalFooter: { padding: 25, paddingBottom: Platform.OS === 'ios' ? 40 : 25, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  footerActionBtn: { backgroundColor: '#0f172a', paddingVertical: 18, borderRadius: 24, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.2 },
  footerActionBtnText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 2 }
});

export default Catagorization_History;
