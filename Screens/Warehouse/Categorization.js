import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import APIbase from '../../APIbase';




const { width } = Dimensions.get('window');


// ─── Constants ────────────────────────────────────────────────────────────────

const ITEM_TYPES = ['Shirt', 'Pant', 'Jacket', 'Shalwar Qameez'];
const CATEGORIES = ['Men', 'Women', 'Kids', 'Infant'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SEASONS = ['Summer', 'Winter', 'All-season'];

const BLANK_ITEM = {
  id: '',
  name: ITEM_TYPES[0],   // default to first dropdown option
  color: '',
  category: 'Men',
  size: 'M',
  season: 'Summer',
  condition: 'Wearable',
};

const MENU_ITEMS = [
  { icon: 'view-dashboard', label: 'Dashboard', screen: 'WarehouseDashboard' },
  { icon: 'bell-outline', label: 'Incoming Requests', screen: 'IncomingRequestsScreen' },
  { icon: 'clock-outline', label: 'Requests in Process', screen: 'RequestsInProcess' },
  { icon: 'package-variant-closed', label: 'Inventory', screen: 'Inventory', active: true },
  { icon: 'office-building', label: 'Request to Warehouse', screen: 'ReqToWarehouse' },
  { icon: 'bullhorn-outline', label: 'Broadcast to Donor', screen: 'BroadcastMessageToDonor' },
];

// ─── Condition Button (stable helper outside main component) ──────────────────

const ConditionButton = ({ label, icon, activeColor, currentCondition, onPress }) => {
  const isActive = currentCondition === label;
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.conditionBtn,
        isActive && { borderColor: activeColor, backgroundColor: activeColor + '18' },
      ]}
    >
      <Icon name={icon} size={20} color={isActive ? activeColor : '#9ca3af'} />
      <Text style={[styles.conditionText, isActive && { color: activeColor }]}>{label}</Text>
    </TouchableOpacity>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Categorization = () => {
  const navigation = useNavigation();
  const API_BASE = `${APIbase.BASE_URL}/api/`;

  const [menuVisible, setMenuVisible] = useState(false);
  const [step, setStep] = useState(2);
  const [itemList, setItemList] = useState([]);
  const [currentItem, setCurrentItem] = useState({ ...BLANK_ITEM });
  const [saving, setSaving] = useState(false);

  // ─── Helpers ─────────────────────────────────────────────────────────────

  const setField = (key, val) => setCurrentItem(prev => ({ ...prev, [key]: val }));

  const navigateTo = (screen) => {
    setMenuVisible(false);
    if (screen) navigation.navigate(screen);
  };

  // ─── Add item to local batch list ────────────────────────────────────────

  const addItemToBatch = () => {
    if (!currentItem.name) return;
    setItemList(prev => [{ ...currentItem, id: Date.now().toString() }, ...prev]);
    setCurrentItem({ ...BLANK_ITEM });
  };

  const removeItem = (id) => setItemList(prev => prev.filter(item => item.id !== id));

  const saveCategorizedBatch = async (formData) => {
    try {
      const response = await fetch(
        `${API_BASE}Donor/SaveCategorizedBatch`,
        {
          method: 'POST',
          body: formData,
          headers: {
            Accept: 'application/json',
          },
        }
      );

      const data = await response.json();

      console.log('API Response:', data);

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to save categorized batch');
      }

      return data;
    } catch (error) {
      console.log('Save Error:', error);
      throw new Error(error.message || 'Failed to save categorized batch');
    }
  };

  const handleFinalize = async () => {
    Alert.alert("Hello", "This will finalize the batch and save to the database. Proceed?");
    if (itemList.length === 0) return;
    setSaving(true);

    try {
      const fd = new FormData();
      fd.append('SourceType', 'DONOR');
      // SourceId: attach the batch/donation id here if you have it in props/state
      // fd.append('SourceId', donationId);

      itemList.forEach((item, idx) => {
        fd.append(`Items[${idx}].ItemType`, item.name);
        fd.append(`Items[${idx}].Category`, item.category);
        fd.append(`Items[${idx}].Size`, item.size);
        fd.append(`Items[${idx}].Season`, item.season);
        fd.append(`Items[${idx}].Condition`, item.condition);
        fd.append(`Items[${idx}].Color`, item.color);
        fd.append(`Items[${idx}].HasImage`, 'false');
      });

      await saveCategorizedBatch(fd);
      Alert.alert('Success', 'Batch saved successfully!');
      setItemList([]);
      setCurrentItem({ ...BLANK_ITEM });
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to save batch');
    } finally {
      setSaving(false);
    }
  };

  // ─── Cancel ──────────────────────────────────────────────────────────────

  const handleCancel = () => {
    setItemList([]);
    setCurrentItem({ ...BLANK_ITEM });
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Side Menu Modal ── */}
      <Modal
        animationType="fade"
        transparent
        visible={menuVisible}
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.sideMenu}>
            <Text style={styles.menuBrand}>KindHand</Text>
            <ScrollView>
              {MENU_ITEMS.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.menuLink, item.active && styles.activeLink]}
                  onPress={() => navigateTo(item.screen)}
                >
                  <Icon name={item.icon} size={22} color={item.active ? '#4f46e5' : '#64748b'} />
                  <Text style={[styles.menuText, item.active && styles.activeText]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={() => navigation.replace('Login')}
            >
              <Icon name="logout" size={22} color="#ef4444" />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContainer}>

        {/* ── Top Nav ── */}
        <View style={styles.topNavRow}>
          <TouchableOpacity style={styles.menuTrigger} onPress={() => setMenuVisible(true)}>
            <Icon name="menu" size={26} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(1)}>
            <Icon name="arrow-left" size={16} color="#4f46e5" />
            <Text style={styles.backBtnText}>BACK TO SELECTION</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mainLayout}>

          {/* ── Form Card ── */}
          <View style={styles.formCard}>

            {/* ── Row 1: Item Type (FIX 2: dropdown) + Color ── */}
            <View style={styles.row}>
              {/* FIX 2: Item Type is now a Picker dropdown */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>ITEM TYPE</Text>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={currentItem.name}
                    onValueChange={(val) => setField('name', val)}
                    style={styles.picker}
                    dropdownIconColor="#374151"
                  >
                    {ITEM_TYPES.map(opt => (
                      <Picker.Item
                        key={opt}
                        label={opt}
                        value={opt}
                        color="#111827"   // FIX 3: black text
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>COLOR</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Black"
                  placeholderTextColor="#9ca3af"
                  value={currentItem.color}
                  onChangeText={(val) => setField('color', val)}
                />
              </View>
            </View>

            {/* ── Row 2: Category / Size / Season — FIX 3: black text ── */}
            <View style={styles.row}>
              {[
                { label: 'CATEGORY', key: 'category', opts: CATEGORIES },
                { label: 'SIZE', key: 'size', opts: SIZES },
                { label: 'SEASON', key: 'season', opts: SEASONS },
              ].map(({ label, key, opts }) => (
                <View key={key} style={styles.inputGroupSmall}>
                  <Text style={styles.label}>{label}</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={currentItem[key]}
                      onValueChange={(val) => setField(key, val)}
                      style={styles.picker}
                      dropdownIconColor="#374151"
                    >
                      {opts.map(opt => (
                        <Picker.Item
                          key={opt}
                          label={opt}
                          value={opt}
                          color="#111827"   // FIX 3: black text
                        />
                      ))}
                    </Picker>
                  </View>
                </View>
              ))}
            </View>

            {/* ── Condition ── */}
            <Text style={styles.label}>ITEM CONDITION</Text>
            <View style={styles.conditionGrid}>
              <ConditionButton
                label="Wearable" icon="check-circle"
                activeColor="#10b981"
                currentCondition={currentItem.condition}
                onPress={() => setField('condition', 'Wearable')}
              />
              <ConditionButton
                label="Needs Wash" icon="washing-machine"
                activeColor="#3b82f6"
                currentCondition={currentItem.condition}
                onPress={() => setField('condition', 'Needs Wash')}
              />
              <ConditionButton
                label="Needs Repair" icon="wrench"
                activeColor="#f59e0b"
                currentCondition={currentItem.condition}
                onPress={() => setField('condition', 'Needs Repair')}
              />
              <ConditionButton
                label="Not Wearable" icon="alert-circle"
                activeColor="#ef4444"
                currentCondition={currentItem.condition}
                onPress={() => setField('condition', 'Not Wearable')}
              />
            </View>

            {/* ── FIX 4: Camera area — added marginTop so it doesn't crowd condition grid ── */}
            <Text style={[styles.label, styles.documentationLabel]}>ITEM DOCUMENTATION</Text>
            <TouchableOpacity style={styles.cameraArea}>
              <View style={styles.cameraCircle}>
                <Icon name="eye-outline" size={32} color="#d1d5db" />
              </View>
              <Text style={styles.cameraTitle}>Virtual Lens</Text>
              <Text style={styles.cameraSub}>Capture image for database</Text>
              <View style={styles.cameraBadge}>
                <Icon name="plus" size={16} color="#fff" />
                <Text style={styles.cameraBadgeText}>CAMERA ACTIVE</Text>
              </View>
            </TouchableOpacity>

            {/* ── Save Item ── */}
            <TouchableOpacity style={styles.saveBtn} onPress={addItemToBatch}>
              <Text style={styles.saveBtnText}>SAVE ITEM & REFRESH FORM</Text>
            </TouchableOpacity>
          </View>

          {/* ── Batch List ── */}
          <View style={styles.batchHeader}>
            <View style={styles.batchTitleRow}>
              <Text style={styles.batchTitle}>CURRENT BATCH</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{itemList.length}</Text>
              </View>
            </View>
            <View style={styles.linkedRow}>
              <Icon name="shield-check" size={14} color="#6366f1" />
              <Text style={styles.linkedText}>LINKED: BATCH-2026-04</Text>
            </View>
          </View>

          {itemList.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="package-variant" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>BATCH IS EMPTY</Text>
            </View>
          ) : (
            itemList.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <TouchableOpacity style={styles.removeBtn} onPress={() => removeItem(item.id)}>
                  <Icon name="close" size={12} color="#fff" />
                </TouchableOpacity>
                <View style={styles.itemContent}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    {item.category} • {item.size} • {item.color || '—'}
                  </Text>
                  {/* FIX: was <div> in original — changed to <View> */}
                  <View style={styles.tagRow}>
                    <Text style={styles.seasonTag}>{item.season}</Text>
                    <Text style={styles.conditionTag}>{item.condition}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* ── Footer Actions ── */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelBtnText}>CANCEL & RESET</Text>
        </TouchableOpacity>

        {/* FIX 1: onPress wired to handleFinalize */}
        <TouchableOpacity
          style={[styles.finalizeBtn, (itemList.length === 0 || saving) && { opacity: 0.5 }]}
          disabled={itemList.length === 0 || saving}
          onPress={handleFinalize}
        >
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.finalizeBtnText}>FINALIZE BATCH ({itemList.length})</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', marginTop: 40 },
  scrollContainer: { paddingBottom: 160 },

  // ── Nav ──
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    gap: 12,
  },
  menuTrigger: { padding: 8 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnText: {
    color: '#4f46e5',
    fontSize: 10,
    fontWeight: '900',
    marginLeft: 8,
    letterSpacing: 1,
  },

  // ── Layout ──
  mainLayout: { paddingHorizontal: 20, marginTop: 10 },
  formCard: { gap: 16 },
  row: { flexDirection: 'row', gap: 12 },
  inputGroup: { flex: 1, gap: 6 },
  inputGroupSmall: { flex: 1, gap: 4 },

  // ── Labels ──
  label: {
    fontSize: 10,
    fontWeight: '900',
    color: '#9ca3af',
    letterSpacing: 1.5,
    paddingLeft: 4,
  },
  // FIX 4: enough top margin so camera block doesn't crowd condition buttons
  documentationLabel: {
    marginTop: 24,
  },

  // ── Inputs ──
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },

  // ── FIX 2 & 3: Picker wrapper (replaces pickerPlaceholder) ──
  pickerWrapper: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  picker: {
    height: 46,
    color: '#111827',   // FIX 3: black text on Android
    width: '100%',
  },

  // ── Condition ──
  conditionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  conditionBtn: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    backgroundColor: '#fff',
    gap: 8,
  },
  conditionText: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: '#9ca3af',
  },

  // ── Camera ──
  cameraArea: {
    height: 200,
    backgroundColor: '#f9fafb',
    borderRadius: 32,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  cameraTitle: { fontSize: 12, fontWeight: '900', marginTop: 10 },
  cameraSub: { fontSize: 9, fontWeight: '700', color: '#9ca3af' },
  cameraBadge: {
    position: 'absolute',
    bottom: 20,
    backgroundColor: '#111827',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  cameraBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900', marginLeft: 6 },

  // ── Save button ──
  saveBtn: {
    backgroundColor: '#4f46e5',
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 10,
    elevation: 4,
  },
  saveBtnText: { color: '#fff', fontWeight: '900', letterSpacing: 2, fontSize: 12 },

  // ── Batch list ──
  batchHeader: {
    marginTop: 40,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 20,
  },
  batchTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  batchTitle: { fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  countBadge: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  linkedRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
  linkedText: { fontSize: 10, color: '#9ca3af', fontWeight: '700' },
  emptyState: { alignItems: 'center', padding: 40, opacity: 0.5 },
  emptyText: { fontSize: 10, fontWeight: '900', color: '#9ca3af', marginTop: 10 },

  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    marginTop: 12,
    elevation: 1,
  },
  itemContent: { paddingTop: 4 },
  removeBtn: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 24,
    height: 24,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  itemName: { fontSize: 14, fontWeight: '900', color: '#111827' },
  itemMeta: { fontSize: 10, color: '#9ca3af', fontWeight: '700', marginTop: 4 },
  tagRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  seasonTag: {
    fontSize: 8,
    fontWeight: '900',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    color: '#9ca3af',
  },
  conditionTag: {
    fontSize: 8,
    fontWeight: '900',
    backgroundColor: '#ecfdf5',
    color: '#10b981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },

  // ── Footer ──
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    gap: 10,
  },
  cancelBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cancelBtnText: { color: '#9ca3af', fontSize: 11, fontWeight: '900' },
  finalizeBtn: {
    backgroundColor: '#4f46e5',
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 16,
  },
  finalizeBtnText: { color: '#fff', fontSize: 11, fontWeight: '900' },

  // ── Side Menu ──
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sideMenu: {
    width: width * 0.75,
    backgroundColor: '#fff',
    height: '100%',
    padding: 20,
    paddingTop: 50,
  },
  menuBrand: { fontSize: 24, fontWeight: '900', color: '#4f46e5', marginBottom: 30 },
  menuLink: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 5 },
  activeLink: { backgroundColor: '#eef2ff' },
  menuText: { marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#334155' },
  activeText: { color: '#4f46e5' },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    marginTop: 10,
  },
  logoutText: { marginLeft: 12, fontSize: 15, fontWeight: '800', color: '#ef4444' },
});

export default Categorization;