import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Modal,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';


import APIbase from '../../APIbase';

const API_BASE = `${APIbase.BASE_URL}/api/`;


const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CONDITION_OPTIONS = [
  { val: 'Wearable', color: '#16a34a', bg: '#f0fdf4' },
  { val: 'Needs Wash', color: '#2563eb', bg: '#eff6ff' },
  { val: 'Needs Repair', color: '#d97706', bg: '#fffbeb' },
  { val: 'Not Wearable', color: '#dc2626', bg: '#fef2f2' },
];

const BLANK_ITEM = {
  name: '',
  category: 'Men',
  size: 'M',
  season: 'All-season',
  condition: 'Wearable',
  quantity: 1,
  imageUri: null,
  imageFile: null,
};

const PRIMARY = '#6366f1';
const PRIMARY_LIGHT = '#eef2ff';
const PRIMARY_DARK = '#4f46e5';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const conditionLabel = (c) =>
  ({ Good: 'Wearable', NeedWash: 'Needs Wash', NeedRepair: 'Needs Repair', NotWearable: 'Not Wearable' }[c] || c);

const categoryLabel = (c) =>
  ({ Male: 'Men', Female: 'Women', MaleChild: 'Kids', FemaleChild: 'Infant' }[c] || c);

const conditionStyle = (raw) => {
  const label = conditionLabel(raw);
  const map = {
    Wearable: { color: '#16a34a', bg: '#f0fdf4', short: 'Wearable' },
    'Needs Wash': { color: '#2563eb', bg: '#eff6ff', short: 'Wash' },
    'Needs Repair': { color: '#d97706', bg: '#fffbeb', short: 'Repair' },
    'Not Wearable': { color: '#dc2626', bg: '#fef2f2', short: 'Waste' },
  };
  return map[label] || { color: '#6b7280', bg: '#f9fafb', short: label };
};

// ─── ConditionBadge ──────────────────────────────────────────────────────────

const ConditionBadge = ({ condition }) => {
  const { color, bg, short } = conditionStyle(condition);
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{short.toUpperCase()}</Text>
    </View>
  );
};

// ─── Image Picker Component ──────────────────────────────────────────────────

const IMAGE_OPTIONS = {
  mediaType: 'photo',
  quality: 0.9,
  includeBase64: false,
  saveToPhotos: false,
};

const ImageCapture = ({ value, onChange }) => {
  const openCamera = () => {
    launchCamera(IMAGE_OPTIONS, (response) => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (asset) onChange({ uri: asset.uri, file: asset });
    });
  };

  const openGallery = () => {
    launchImageLibrary(IMAGE_OPTIONS, (response) => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (asset) onChange({ uri: asset.uri, file: asset });
    });
  };

  const pickImage = () => {
    Alert.alert('Add Photo', 'Choose a source', [
      { text: 'Camera', onPress: openCamera },
      { text: 'Gallery', onPress: openGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const clear = () => onChange(null);

  if (value?.uri) {
    return (
      <View style={styles.imageCaptureContainer}>
        <Image source={{ uri: value.uri }} style={styles.capturedImage} resizeMode="cover" />
        <TouchableOpacity style={styles.clearImageBtn} onPress={clear}>
          <Text style={styles.clearImageBtnText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.capturedLabel}>
          <Text style={styles.capturedLabelText}>✓ CAPTURED</Text>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity style={styles.imagePlaceholder} onPress={pickImage} activeOpacity={0.7}>
      <View style={styles.imagePlaceholderInner}>
        <Text style={styles.imagePlaceholderIcon}>📷</Text>
        <Text style={styles.imagePlaceholderTitle}>Add Photo</Text>
        <Text style={styles.imagePlaceholderSub}>Tap to capture or upload</Text>
      </View>
      <View style={styles.imageButtonRow}>
        <TouchableOpacity
          style={[styles.imageActionBtn, { backgroundColor: '#111827' }]}
          onPress={openCamera}
        >
          <Text style={[styles.imageActionBtnText, { color: '#fff' }]}>📷 Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.imageActionBtn, { backgroundColor: '#f3f4f6' }]}
          onPress={openGallery}
        >
          <Text style={[styles.imageActionBtnText, { color: '#374151' }]}>🖼 Gallery</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

// ─── Picker Row Helper ───────────────────────────────────────────────────────

const PickerRow = ({ label, value, options, onChange }) => (
  <View style={styles.pickerContainer}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={styles.pickerWrapper}>
      <Picker
        selectedValue={value}
        onValueChange={onChange}
        style={styles.picker}
        dropdownIconColor="#64748B"
        itemStyle={{ fontSize: 14, color: '#0F172A' }} // for iOS
      >
        {options.map((o) => (
          <Picker.Item key={o} label={o} value={o} color="#0F172A" /> // for Android
        ))}
      </Picker>
    </View>
  </View>
);

// ─── Categorize Modal ─────────────────────────────────────────────────────────

const CategorizeModal = ({ visible, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [donations, setDonations] = useState([]);
  const [donationsLoading, setDonLoading] = useState(true);
  const [donationsError, setDonError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedDonation, setSelected] = useState(null);
  const [itemList, setItemList] = useState([]);
  const [currentItem, setCurrentItem] = useState({ ...BLANK_ITEM });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'batch'


  // Add this near your other constants at the top of the file
const ITEM_TYPE_OPTIONS = ['Shirt', 'Pant', 'Jacket', 'Shalwar Qameez', 'Shoes', 'Other'];

  // Fetch warehouse ID from AsyncStorage
  const [warehouseId, setWarehouseId] = useState(null);

  useEffect(() => {
    const loadWarehouseId = async () => {
      try {
        const userStr = await AsyncStorage.getItem('user');

        console.log('Raw user string:', userStr);

        if (userStr) {
          const user = JSON.parse(userStr);

          console.log('Parsed user object:', user);
          console.log('Warehouse ID:', user.WarehouseId);

          setWarehouseId(user.WarehouseId);
        }
      } catch (error) {
        console.log('AsyncStorage Error:', error);
      }
    };

    loadWarehouseId();
  }, []);

  const getDonorRequestsByWarehouse = async (warehouseId) => {
    try {
      if (!warehouseId) {
        throw new Error('Warehouse ID not found');
      }

      const response = await fetch(
        `${API_BASE}Warehouse/GetReadyForCategorization?wareHouseId=${warehouseId}`
      );

      console.log('Donor Request API Response:', response);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();

      console.log('Parsed Donor Requests:', data);

      return data;

    } catch (error) {
      console.log('Fetch Donor Requests Error:', error);

      throw new Error(
        error.message || 'Failed to fetch donor requests'
      );
    }
  };

  // Fetch pending donations
  useEffect(() => {
    if (!visible) return;
    (async () => {
      setDonLoading(true);
      setDonError('');
      try {
        if (!warehouseId) {
          setDonError('No warehouse assigned to this account.');
          return;
        }
        const data = await getDonorRequestsByWarehouse(warehouseId);
        console.log('Fetched donations:', data);
        setDonations(Array.isArray(data) ? data : []);
      } catch (e) {
        setDonError(e.message);
      } finally {
        setDonLoading(false);
      }
    })();
  }, [visible, warehouseId]);

  const reset = () => {
    setStep(1);
    setSelected(null);
    setItemList([]);
    setCurrentItem({ ...BLANK_ITEM });
    setSaveError('');
    setSearch('');
    setActiveTab('form');
  };

  const handleClose = () => {
    if (saving) return;
    reset();
    onClose();
  };

  const filteredDonations = useMemo(
    () =>
      donations.filter(
        (d) =>
          search === '' ||
          String(d.DonorRequestId ?? d.Id ?? '').includes(search) ||
          (d.DonorName ?? '').toLowerCase().includes(search.toLowerCase()),
      ),
    [donations, search],
  );

  const addItem = () => {
    if (!currentItem.name.trim()) {
      Alert.alert('Validation', 'Item type is required.');
      return;
    }
    setItemList((prev) => [...prev, { ...currentItem, _id: Date.now() }]);
    setCurrentItem({
      ...BLANK_ITEM,
      category: currentItem.category,
      season: currentItem.season,
    });
    setActiveTab('batch');
  };

  const removeItem = (id) => setItemList((prev) => prev.filter((i) => i._id !== id));

  const handleFinalize = async () => {
    if (!itemList.length || !selectedDonation) return;
    setSaving(true);
    setSaveError('');

    try {
      const userStr = await AsyncStorage.getItem('user');
      const userObj = userStr ? JSON.parse(userStr) : null;

      const fd = new FormData();
      fd.append('SourceType', 'DONOR');
      fd.append('SourceId', String(selectedDonation.DonorRequestId ?? selectedDonation.Id));
      if (userObj && userObj.UserId) {
        fd.append('WorkerId', userObj.UserId);
      }

      itemList.forEach((item, idx) => {
        fd.append(`Items[${idx}].ItemType`, item.name);
        fd.append(`Items[${idx}].Category`, item.category);
        fd.append(`Items[${idx}].Size`, item.size);
        fd.append(`Items[${idx}].Season`, item.season);
        fd.append(`Items[${idx}].Condition`, item.condition);
        fd.append(`Items[${idx}].Quantity`, item.quantity.toString());
        fd.append(`Items[${idx}].HasImage`, item.imageFile ? 'true' : 'false');
        if (item.imageFile) {
          const uri = item.imageFile.uri;
          const name = uri.split('/').pop();
          const type = 'image/jpeg';
          fd.append(`ItemImages_${idx}`, { uri, name, type });
        }
      });

      await saveCategorizedBatch(fd);
      onSuccess?.();
      reset();
      onClose();
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  };
  const saveCategorizedBatch = async (formData) => {
    try {
      const response = await fetch(`${API_BASE}Inventory/SaveCategorizedBatch`, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
          // ✅ DO NOT set Content-Type here — fetch must auto-generate it
          // with the multipart boundary string, e.g.:
          // Content-Type: multipart/form-data; boundary=----FormBoundaryXYZ
          // If you set it manually, the boundary is missing and the server
          // throws "Error reading MIME multipart body part."
        },
      });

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

  // ── Step 1: Select Donation ──
  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by ID or donor name…"
          placeholderTextColor="#9ca3af"
        />
      </View>

      {donationsLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={styles.loadingText}>Loading pending requests…</Text>
        </View>
      ) : donationsError ? (
        <View style={[styles.centerState, { backgroundColor: '#fef2f2', borderRadius: 16 }]}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorStateText}>{donationsError}</Text>
        </View>
      ) : filteredDonations.length === 0 ? (
        <View style={[styles.centerState, styles.emptyState]}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyText}>No pending donations found</Text>
        </View>
      ) : (
        <FlatList
          data={filteredDonations}
          keyExtractor={(d) => String(d.DonorRequestId ?? d.Id)}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item: d }) => {
            const id = d.DonorRequestId ?? d.Id;
            return (
              <TouchableOpacity
                style={styles.donationCard}
                onPress={() => {
                  setSelected(d);
                  setStep(2);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.donationIconBox}>
                  <Text style={{ fontSize: 22 }}>📦</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.donationCardRow}>
                    <Text style={styles.donationCardTitle}>Request #{id}</Text>
                    <View style={styles.donorTag}>
                      <Text style={styles.donorTagText}>DONOR</Text>
                    </View>
                  </View>
                  {d.DonorName ? (
                    <Text style={styles.donationCardSub}>{d.DonorName}</Text>
                  ) : null}
                  {d.Description ? (
                    <Text style={styles.donationCardDesc} numberOfLines={1}>
                      {d.Description}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.donationCardRight}>
                  {d.CreatedAt ? (
                    <Text style={styles.donationDate}>
                      {new Date(d.CreatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  ) : null}
                  <View style={styles.readyBadge}>
                    <Text style={styles.readyBadgeText}>Ready</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );

  // ── Step 2: Add Items ──
  const renderStep2 = () => (
    <View style={{ flex: 1 }}>
      {/* Tab toggle */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'form' && styles.tabBtnActive]}
          onPress={() => setActiveTab('form')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'form' && styles.tabBtnTextActive]}>
            ➕ Add Item
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'batch' && styles.tabBtnActive]}
          onPress={() => setActiveTab('batch')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'batch' && styles.tabBtnTextActive]}>
            📋 Batch ({itemList.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'form' ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.formScroll}
            keyboardShouldPersistTaps="handled"
          >
            {/* Item Type */}
            {/* <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>ITEM TYPE *</Text>
              <TextInput
                style={styles.textInput}
                value={currentItem.name}
                onChangeText={(t) => setCurrentItem({ ...currentItem, name: t })}
                placeholder="e.g. Winter Jacket"
                placeholderTextColor="#9ca3af"
              />
            </View>
             */}

             <View style={styles.fieldGroup}>
  <Text style={styles.fieldLabel}>ITEM TYPE *</Text>

  {/* Dropdown buttons */}
  <View style={styles.itemTypeGrid}>
    {ITEM_TYPE_OPTIONS.map((opt) => (
      <TouchableOpacity
        key={opt}
        style={[
          styles.itemTypeBtn,
          currentItem.name === opt && styles.itemTypeBtnActive,
          opt === 'Other' && styles.itemTypeOtherBtn,
          currentItem.isOther && opt === 'Other' && styles.itemTypeBtnActive,
        ]}
        onPress={() => {
          if (opt === 'Other') {
            setCurrentItem({ ...currentItem, name: '', isOther: true });
          } else {
            setCurrentItem({ ...currentItem, name: opt, isOther: false });
          }
        }}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.itemTypeBtnText,
          (currentItem.name === opt || (currentItem.isOther && opt === 'Other'))
            && styles.itemTypeBtnTextActive,
        ]}>
          {opt}
        </Text>
      </TouchableOpacity>
    ))}
  </View>

  {/* Manual input shown only when Other is selected */}
  {currentItem.isOther && (
    <TextInput
      style={[styles.textInput, { marginTop: 10 }]}
      value={currentItem.name}
      onChangeText={(t) => setCurrentItem({ ...currentItem, name: t })}
      placeholder="Type item name e.g. Winter Shawl"
      placeholderTextColor="#9ca3af"
      autoFocus
    />
  )}
</View>

            {/* Category / Size / Season */}
            <View style={styles.row3}>
              <View style={{ flex: 1 }}>
                <PickerRow
                  label="CATEGORY"
                  value={currentItem.category}
                  options={['Men', 'Women', 'Kids', 'Infant']}
                  onChange={(v) => setCurrentItem({ ...currentItem, category: v })}
                />
              </View>
              
              <View style={{ flex: 1, marginHorizontal: 6 }}>
                <PickerRow
                  label="SIZE"
                  value={currentItem.size}
                  options={['XS', 'S', 'M', 'L', 'XL', 'XXL']}
                  onChange={(v) => setCurrentItem({ ...currentItem, size: v })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PickerRow
                  label="SEASON"
                  value={currentItem.season}
                  options={['Summer', 'Winter', 'All-season']}
                  onChange={(v) => setCurrentItem({ ...currentItem, season: v })}
                />
              </View>
            </View>

            {/* Condition */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>CONDITION</Text>
              <View style={styles.conditionGrid}>
                {CONDITION_OPTIONS.map((c) => {
                  const isSelected = currentItem.condition === c.val;
                  return (
                    <TouchableOpacity
                      key={c.val}
                      style={[
                        styles.conditionBtn,
                        isSelected && {
                          backgroundColor: c.bg,
                          borderColor: c.color,
                          borderWidth: 2,
                        },
                      ]}
                      onPress={() => setCurrentItem({ ...currentItem, condition: c.val })}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.conditionBtnText,
                          { color: isSelected ? c.color : '#64748B' },
                        ]}
                      >
                        {c.val}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Quantity */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>QUANTITY</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity
                  style={{ backgroundColor: PRIMARY_LIGHT, padding: 12, borderRadius: 8 }}
                  onPress={() => setCurrentItem(p => ({ ...p, quantity: Math.max(1, p.quantity - 1) }))}
                >
                  <Text style={{ color: PRIMARY, fontSize: 18, fontWeight: 'bold' }}>-</Text>
                </TouchableOpacity>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginHorizontal: 20 }}>
                  {currentItem.quantity}
                </Text>
                <TouchableOpacity
                  style={{ backgroundColor: PRIMARY_LIGHT, padding: 12, borderRadius: 8 }}
                  onPress={() => setCurrentItem(p => ({ ...p, quantity: p.quantity + 1 }))}
                >
                  <Text style={{ color: PRIMARY, fontSize: 18, fontWeight: 'bold' }}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Image */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>ITEM PHOTO (OPTIONAL)</Text>
              <ImageCapture
                value={
                  currentItem.imageUri
                    ? { uri: currentItem.imageUri, file: currentItem.imageFile }
                    : null
                }
                onChange={(v) =>
                  setCurrentItem({
                    ...currentItem,
                    imageUri: v?.uri ?? null,
                    imageFile: v?.file ?? null,
                  })
                }
              />
            </View>

            {/* Add to Batch */}
            <TouchableOpacity style={styles.addBatchBtn} onPress={addItem} activeOpacity={0.85}>
              <Text style={styles.addBatchBtnText}>➕  ADD TO BATCH</Text>
            </TouchableOpacity>

            {saveError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>⚠️  {saveError}</Text>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        // Batch list tab
        <View style={{ flex: 1 }}>
          {itemList.length === 0 ? (
            <View style={[styles.centerState, { flex: 1 }]}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyText}>Batch is empty</Text>
              <Text style={styles.emptySubText}>Add items using the form.</Text>
            </View>
          ) : (
            <FlatList
              data={[...itemList].reverse()}
              keyExtractor={(i) => String(i._id)}
              contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
              renderItem={({ item, index }) => (
                <View style={styles.batchCard}>
                  {item.imageUri ? (
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.batchCardImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.batchCardImage, styles.batchCardNoImage]}>
                      <Text style={{ color: '#d1d5db', fontSize: 18 }}>🖼</Text>
                    </View>
                  )}
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.batchCardNum}>#{itemList.length - index}</Text>
                      <Text style={styles.batchCardName} numberOfLines={1}>
                        {item.name}
                      </Text>
                    </View>
                    <Text style={styles.batchCardMeta}>
                      {item.category} · {item.size} · {item.season}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <ConditionBadge condition={item.condition} />
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => removeItem(item._id)}
                    >
                      <Text style={styles.removeBtnText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          )}
        </View>
      )}
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.modalTitle}>
              {step === 1 ? 'Select Donation Request' : 'Categorize Items'}
            </Text>
            {step === 2 && selectedDonation ? (
              <View style={styles.modalSubRow}>
                <View style={styles.modalSubBadge}>
                  <Text style={styles.modalSubBadgeText}>
                    📦 Request #{selectedDonation.DonorRequestId ?? selectedDonation.Id}
                  </Text>
                </View>
                {selectedDonation.DonorName ? (
                  <View style={styles.modalSubBadge}>
                    <Text style={styles.modalSubBadgeText}>👤 {selectedDonation.DonorName}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
          <TouchableOpacity
            style={styles.modalCloseBtn}
            onPress={handleClose}
            disabled={saving}
          >
            <Text style={styles.modalCloseBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Back button and Mark Complete in step 2 */}
        {step === 2 ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 }}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(1)}
              disabled={saving}
            >
              <Text style={styles.backBtnText}>‹ Back to Selection</Text>
            </TouchableOpacity>
            {selectedDonation && (
              <TouchableOpacity
                style={[styles.backBtn, { backgroundColor: '#10b981', marginLeft: 10 }]}
                disabled={saving}
                onPress={async () => {
                  try {
                    const reqId = selectedDonation.DonorRequestId ?? selectedDonation.Id;
                    const response = await fetch(`${API_BASE}Warehouse/UpdateDonationStatus?donorRequestId=${reqId}&status=7`, { method: 'POST' });
                    if (response.ok) {
                      Alert.alert('Success', 'Donation marked as fully categorized');
                      if (warehouseId) {
                        getDonorRequestsByWarehouse(warehouseId).then((d) => setDonations(Array.isArray(d) ? d : []));
                      }
                      setStep(1);
                    } else {
                      Alert.alert('Error', 'Failed to update status');
                    }
                  } catch (e) {
                    Alert.alert('Error', 'Failed to update status');
                  }
                }}
              >
                <Text style={[styles.backBtnText, { color: '#fff' }]}>✓ Mark Complete</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        {/* Content */}
        <View style={{ flex: 1 }}>
          {step === 1 ? renderStep1() : renderStep2()}
        </View>

        {/* Bottom actions */}
        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={[styles.cancelBtn, saving && { opacity: 0.4 }]}
            onPress={handleClose}
            disabled={saving}
          >
            <Text style={styles.cancelBtnText}>CANCEL & RESET</Text>
          </TouchableOpacity>
          {step === 2 ? (
            <TouchableOpacity
              style={[
                styles.finalizeBtn,
                (itemList.length === 0 || !selectedDonation || saving) && { opacity: 0.35 },
              ]}
              onPress={handleFinalize}
              disabled={itemList.length === 0 || !selectedDonation || saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <>
                  <ActivityIndicator color="#fff" size="small" style={{ marginRight: 6 }} />
                  <Text style={styles.finalizeBtnText}>SAVING…</Text>
                </>
              ) : (
                <TouchableOpacity
                  style={[styles.finalizeBtn, (itemList.length === 0 || saving) && { opacity: 0.5 }]}
                  disabled={itemList.length === 0 || saving}
                  onPress={handleFinalize}                >
                  {saving ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.finalizeBtnText}>FINALIZE BATCH ({itemList.length})</Text>
                  )}
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

// ─── Filter Panel ─────────────────────────────────────────────────────────────

const FilterPanel = ({ filters, setFilters, onClear }) => (
  <View style={styles.filterPanel}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[
          { label: 'CATEGORY', key: 'category', opts: ['All', 'Men', 'Women', 'Kids', 'Infant'] },
          { label: 'SIZE', key: 'size', opts: ['All', 'XS', 'S', 'M', 'L', 'XL', 'XXL'] },
          { label: 'SEASON', key: 'season', opts: ['All', 'Summer', 'Winter', 'All-season'] },
          {
            label: 'CONDITION',
            key: 'condition',
            opts: ['All', 'Wearable', 'Needs Wash', 'Needs Repair', 'Not Wearable'],
          },
        ].map((f) => (
          <View key={f.key} style={styles.filterPickerGroup}>
            <Text style={styles.filterLabel}>{f.label}</Text>
            <View style={styles.filterPickerWrapper}>
              <Picker
                selectedValue={filters[f.key]}
                onValueChange={(v) => setFilters((prev) => ({ ...prev, [f.key]: v }))}
                style={styles.filterPicker}
                dropdownIconColor="#64748B"
                itemStyle={{ fontSize: 13, color: '#0F172A' }}
              >
                {f.opts.map((o) => (
                  <Picker.Item key={o} label={o} value={o} color="#0F172A" />
                ))}
              </Picker>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
    <TouchableOpacity onPress={onClear}>
      <Text style={styles.clearFiltersText}>✕  Clear Filters</Text>
    </TouchableOpacity>
  </View>
);

// ─── Stats Card ───────────────────────────────────────────────────────────────

const StatCard = ({ label, value, color = PRIMARY }) => (
  <View style={[styles.statCard, { borderBottomColor: color }]}>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// ─── Item Table Row ───────────────────────────────────────────────────────────

const TableRow = ({ item }) => (
  <View style={styles.tableRow}>
    <View style={styles.tableCell}>
      {item.ItemImage ? (
        <Image
          source={{ uri: `${API_BASE}${item.ItemImage}` }}
          style={styles.tableThumb}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.tableThumb, styles.tableThumbEmpty]}>
          <Text style={{ color: '#d1d5db', fontSize: 14 }}>🖼</Text>
        </View>
      )}
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.tableItemName} numberOfLines={1}>
          {item.ItemType}
        </Text>
        <Text style={styles.tableItemId}>ID #{item.InventoryId}</Text>
      </View>
    </View>
    <View style={styles.tableMeta}>
      {[categoryLabel(item.Category), item.Size, item.Season].map((t) => (
        <View key={t} style={styles.metaChip}>
          <Text style={styles.metaChipText}>{t}</Text>
        </View>
      ))}
    </View>
    <View style={styles.tableBottom}>
      <ConditionBadge condition={item.Condition} />
      <Text style={styles.tableSource}>
        {item.SourceType}-{item.SourceId}
      </Text>
      {item.CreatedAt ? (
        <Text style={styles.tableDate}>
          {new Date(item.CreatedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      ) : null}
    </View>
  </View>
);

// ─── Item Grid Card ───────────────────────────────────────────────────────────

const GridCard = ({ item }) => (
  <View style={styles.gridCard}>
    <View style={styles.gridImageBox}>
      {item.ItemImage ? (
        <Image
          source={{ uri: `${API_BASE}${item.ItemImage}` }}
          style={styles.gridImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.gridImage, styles.gridImageEmpty]}>
          <Text style={{ color: '#d1d5db', fontSize: 32 }}>🖼</Text>
        </View>
      )}
      <View style={styles.gridBadgePos}>
        <ConditionBadge condition={item.Condition} />
      </View>
    </View>
    <View style={styles.gridCardBody}>
      <Text style={styles.gridCardTitle} numberOfLines={1}>
        {item.ItemType}
      </Text>
      <Text style={styles.gridCardId}>
        #{item.InventoryId} · {item.SourceType}-{item.SourceId}
      </Text>
      <View style={styles.gridChipRow}>
        {[categoryLabel(item.Category), item.Size, item.Season].map((t) => (
          <View key={t} style={styles.gridChip}>
            <Text style={styles.gridChipText}>{t}</Text>
          </View>
        ))}
      </View>
    </View>
  </View>
);

// ─── Main Inventory Screen ────────────────────────────────────────────────────

const Inventory = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAddModalOpen, setIsAddModal] = useState(false);
  const [inventoryItems, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    category: 'All',
    size: 'All',
    season: 'All',
    condition: 'All',
  });

  const StatCard = ({ label, value, color = PRIMARY }) => (
  <View style={[styles.statCard, { borderTopColor: color }]}>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

  const getCategorizedHistory = async () => {
    try {
      const response = await fetch(`${API_BASE}Donor/GetHistory`);

      console.log('API response:', response);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();

      console.log('Parsed data:', data);

      return data;
    } catch (error) {
      const data = error.response?.data;

      let msg = 'Failed to fetch categorization history';
      if (typeof data === 'string') {
        msg = data;
      } else if (data?.message) {
        msg = data.message;
      } else if (data?.title) {
        msg = data.title;
      } else if (data) {
        msg = JSON.stringify(data);
      }
      throw new Error(msg);
    }
  };
  const fetchInventory = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const data = await getCategorizedHistory();
      console.log('Fetched inventory:', data);
      setInventory(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const stats = useMemo(
    () => ({
      total: inventoryItems.length,
      wearable: inventoryItems.filter((i) => conditionLabel(i.Condition) === 'Wearable').length,
      wash: inventoryItems.filter((i) => conditionLabel(i.Condition) === 'Needs Wash').length,
      repair: inventoryItems.filter((i) => conditionLabel(i.Condition) === 'Needs Repair').length,
      waste: inventoryItems.filter((i) => conditionLabel(i.Condition) === 'Not Wearable').length,
    }),
    [inventoryItems],
  );

  const filteredItems = useMemo(() => {
    return inventoryItems.filter((item) => {
      const catFriendly = categoryLabel(item.Category);
      const condFriendly = conditionLabel(item.Condition);

      const matchSearch =
        searchQuery === '' ||
        (item.ItemType ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(item.InventoryId ?? '').includes(searchQuery) ||
        String(item.SourceId ?? '').includes(searchQuery);

      const matchCat = filters.category === 'All' || catFriendly === filters.category;
      const matchSize = filters.size === 'All' || item.Size === filters.size;
      const matchSea = filters.season === 'All' || item.Season === filters.season;
      const matchCond = filters.condition === 'All' || condFriendly === filters.condition;

      return matchSearch && matchCat && matchSize && matchSea && matchCond;
    });
  }, [inventoryItems, searchQuery, filters]);

  const clearFilters = () =>
    setFilters({ category: 'All', size: 'All', season: 'All', condition: 'All' });

  const renderHeader = () => (
    <>
      {/* Page Header */}
      <View style={styles.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.pageTitle}>Inventory Master</Text>
          <Text style={styles.pageSubtitle}>
            Global view of categorized stock with condition tracking.
          </Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{stats.total} Items</Text>
        </View>
      </View>

      {/* Header Buttons */}
      <View style={styles.headerButtons}>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={() => fetchInventory()}
          disabled={loading}
        >
          <Text style={styles.refreshBtnText}>↻  Refresh</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.categorizeBtn}
          onPress={() => setIsAddModal(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.categorizeBtnText}>➕  Categorize New</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
        <StatCard label="Total Stock" value={stats.total} color={PRIMARY} />
        <StatCard label="Wearable" value={stats.wearable} color="#16a34a" />
      </ScrollView>

      {/* Search + Controls */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchInputWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.mainSearchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by ID, Type, Source…"
            placeholderTextColor="#9ca3af"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.searchClear}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
        <View style={styles.controlRow}>
          {filteredItems.length > 0 ? (
            <View style={styles.foundBadge}>
              <Text style={styles.foundBadgeText}>{filteredItems.length} Found</Text>
            </View>
          ) : null}
          <TouchableOpacity
            style={[styles.filterToggleBtn, isFilterOpen && { backgroundColor: PRIMARY }]}
            onPress={() => setIsFilterOpen((v) => !v)}
          >
            <Text style={[styles.filterToggleBtnText, isFilterOpen && { color: '#fff' }]}>
              ⚙ Filters
            </Text>
          </TouchableOpacity>
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('list')}
            >
              <Text
                style={[
                  styles.viewToggleBtnText,
                  viewMode === 'list' && styles.viewToggleBtnTextActive,
                ]}
              >
                ☰
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('grid')}
            >
              <Text
                style={[
                  styles.viewToggleBtnText,
                  viewMode === 'grid' && styles.viewToggleBtnTextActive,
                ]}
              >
                ⊞
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Filter Panel */}
      {isFilterOpen ? (
        <FilterPanel filters={filters} setFilters={setFilters} onClear={clearFilters} />
      ) : null}
    </>
  );

  if (loading && inventoryItems.length === 0) {
    return (
      <View style={styles.fullscreenState}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Loading inventory…</Text>
      </View>
    );
  }

  if (error && inventoryItems.length === 0) {
    return (
      <View style={styles.fullscreenState}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorStateTitle}>Failed to load inventory</Text>
        <Text style={styles.errorStateText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => fetchInventory()}>
          <Text style={styles.retryBtnText}>↻  Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {viewMode === 'list' ? (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => String(item.InventoryId)}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => <TableRow item={item} />}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyText}>No items found</Text>
              <Text style={styles.emptySubText}>Try adjusting your filters.</Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchInventory(true)}
              tintColor={PRIMARY}
            />
          }
        />
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => String(item.InventoryId)}
          ListHeaderComponent={renderHeader}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          renderItem={({ item }) => <GridCard item={item} />}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyText}>No inventory items</Text>
              <Text style={styles.emptySubText}>Try adjusting your filters or add new items.</Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchInventory(true)}
              tintColor={PRIMARY}
            />
          }
        />
      )}

      <CategorizeModal
        visible={isAddModalOpen}
        onClose={() => setIsAddModal(false)}
        onSuccess={() => fetchInventory()}
      />
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? 10 : 0,
  },
  listContent: {
    paddingBottom: 100,
  },
  fullscreenState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    color: '#64748B',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorStateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#EF4444',
    marginBottom: 8,
  },
  errorStateText: {
    fontSize: 14,
    color: '#F87171',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  retryBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  retryBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // ── Page Header ──
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    fontWeight: '500',
    lineHeight: 20,
  },
  headerBadge: {
    backgroundColor: PRIMARY_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  headerBadgeText: {
    color: PRIMARY,
    fontSize: 12,
    fontWeight: '800',
  },
  headerButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    backgroundColor: '#fff',
  },
  refreshBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingVertical: 14,
    backgroundColor: '#F8FAFC',
    gap: 8,
  },
  refreshBtnText: {
    color: '#475569',
    fontWeight: '700',
    fontSize: 14,
  },
  categorizeBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 16,
    paddingVertical: 14,
    gap: 8,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  categorizeBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },

  // ── Stats ──
  statsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginRight: 12,
    minWidth: 140,
    borderTopWidth: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 32,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
  },

  // ── Search Bar ──
  searchBarContainer: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 16,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
    color: '#94A3B8',
  },
  mainSearchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },
  searchClear: {
    fontSize: 16,
    color: '#94A3B8',
    paddingLeft: 8,
    paddingVertical: 4,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  foundBadge: {
    backgroundColor: PRIMARY_LIGHT,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  foundBadgeText: {
    color: PRIMARY,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#fff',
    gap: 6,
  },
  filterToggleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
  },
  viewToggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  viewToggleBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  viewToggleBtnText: {
    fontSize: 15,
    color: '#94A3B8',
  },
  viewToggleBtnTextActive: {
    color: PRIMARY,
  },

  // ── Filter Panel ──
  filterPanel: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPickerGroup: {
    width: 140,
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingLeft: 4,
  },
  filterPickerWrapper: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  filterPicker: {
    height: 44,
    width: '100%',
  },
  clearFiltersText: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 13,
    marginTop: 12,
    alignSelf: 'flex-end',
    padding: 4,
  },

  // ── Table Row ──
  tableRow: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  tableCell: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  tableThumb: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
  },
  tableThumbEmpty: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tableItemName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  tableItemId: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 4,
  },
  tableMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  metaChip: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  metaChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tableSource: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginLeft: 8,
    flex: 1,
  },
  tableDate: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },

  // ── Grid Card ──
  gridCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderBottomWidth: 3,
    borderBottomColor: PRIMARY,
  },
  gridImageBox: {
    aspectRatio: 1,
    backgroundColor: '#F8FAFC',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridImageEmpty: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridBadgePos: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  gridCardBody: {
    padding: 16,
  },
  gridCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  gridCardId: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 12,
  },
  gridChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gridChip: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  gridChipText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },

  // ── Badge ──
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // ── Empty State ──
  emptyList: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    minHeight: 250,
  },
  emptyState: {
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    margin: 20,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },

  // ── Modal ──
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: PRIMARY,
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -0.5,
  },
  modalSubRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  modalSubBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  modalSubBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  modalCloseBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
    backgroundColor: PRIMARY_LIGHT,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  backBtnText: {
    color: PRIMARY,
    fontWeight: '800',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalFooter: {
    padding: 20,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cancelBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#475569',
    fontWeight: '800',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  finalizeBtn: {
    paddingVertical: 18,
    borderRadius: 16,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  finalizeBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // ── Step container ──
  stepContainer: {
    flex: 1,
    padding: 20,
  },
  searchRow: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === 'ios' ? 16 : 12,
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },

  // ── Donation Card ──
  donationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
    gap: 16,
  },
  donationIconBox: {
    width: 56,
    height: 56,
    backgroundColor: PRIMARY_LIGHT,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  donationCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  donationCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  donorTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  donorTagText: {
    color: '#3B82F6',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  donationCardSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  donationCardDesc: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
    marginTop: 6,
    lineHeight: 18,
  },
  donationCardRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  donationDate: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  readyBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginTop: 8,
  },
  readyBadgeText: {
    color: '#16A34A',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },

  // ── Tab bar ──
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginVertical: 16,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 6,
    gap: 6,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  tabBtnTextActive: {
    color: PRIMARY,
    fontWeight: '800',
  },

  // ── Form ──
  formScroll: {
    padding: 20,
    paddingBottom: 40,
  },
  fieldGroup: {
    marginBottom: 10,
    marginTop: 10,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    paddingLeft: 4,
  },
  row3: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  pickerContainer: {
    flex: 1,
  },
  pickerWrapper: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    overflow: 'hidden',
  },
  picker: {
    height: 52,
    width: '100%',
  },

  // ── Condition ──
  conditionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  conditionBtn: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  conditionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // ── Image Capture ──
  imageCaptureContainer: {
    aspectRatio: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#16A34A',
    position: 'relative',
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  clearImageBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearImageBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  capturedLabel: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: '#16A34A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  capturedLabelText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  imagePlaceholder: {
    aspectRatio: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  imagePlaceholderInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  imagePlaceholderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  imagePlaceholderSub: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 4,
  },
  imageButtonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 20,
  },
  imageActionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageActionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // ── Add to Batch Btn ──
  addBatchBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  addBatchBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 15,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },

  // ── Error Banner ──
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorBannerText: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 14,
  },

  // ── Batch Card ──
  batchCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },

  itemTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  itemTypeBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#fff',
  },
  itemTypeBtnActive: {
    backgroundColor: '#EEF2FF',
    borderColor: PRIMARY,
  },
  itemTypeOtherBtn: {
    borderStyle: 'dashed',
  },
  itemTypeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  itemTypeBtnTextActive: {
    color: PRIMARY,
    fontWeight: '700',
  },
  batchCardImage: {
    width: 64,
    height: 64,
    borderRadius: 16,
  },
  batchCardNoImage: {
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  batchCardNum: {
    fontSize: 11,
    fontWeight: '800',
    color: '#CBD5E1',
  },
  batchCardName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
  },
  batchCardMeta: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: {
    color: '#EF4444',
    fontWeight: '900',
    fontSize: 14,
  },
});

export default Inventory;