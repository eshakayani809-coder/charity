
import React, { useEffect, useState, useCallback } from 'react';
import APIbase from '../../APIbase';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  Platform,
  UIManager,
  StatusBar,
  ActivityIndicator,
  Image,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import ImagePicker from 'react-native-image-crop-picker';

const { width } = Dimensions.get('window');

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ── Constants ──────────────────────────────────────────────────────────────────
const BASE_URL = `${APIbase.BASE_URL}/api/`;

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

const DONATION_TYPES = [
  {
    id: '1',
    title: 'NGO / Organization',
    desc: 'Requesting for a registered charitable organization.',
    icon: 'office-building-outline',
  },
  {
    id: '2',
    title: 'On Behalf of Someone',
    desc: 'A friend, neighbor, or family member in need.',
    icon: 'account-group-outline',
  },
  {
    id: '3',
    title: 'For Myself',
    desc: 'Personal request for essential clothing items.',
    icon: 'account-outline',
  },
];

const ITEM_TYPES = ['Shirt', 'Pant', 'Jacket', 'Trouser', 'Shalwar Qameez', 'Winter Shawl'];
const CATEGORIES = ['Male', 'Female'];
const SEASONS = ['Summer', 'Winter', 'All-Season'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '11-12', '8-10', '5-7', '2-4', 'INFANTS (UPTO 1 Y)'];

// ── makeDefaultItem declared here so it is available before any component ─────
const makeDefaultItem = () => ({
  id: Date.now() + Math.random(),
  type: 'Shirt',
  category: 'Male',
  size: 'M',
  season: 'Summer',
  quantity: 1,
});

const COLORS = {
  primary: '#6366f1',
  primaryLight: '#eef2ff',
  primaryBorder: '#a5b4fc',
  emerald: '#10b981',
  emeraldLight: '#f0fdf4',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray900: '#0f172a',
  red: '#ef4444',
  redLight: '#fef2f2',
  yellow: '#f59e0b',
  yellowLight: '#fffbeb',
  orange: '#f97316',
  orangeLight: '#fff7ed',
  blue: '#3b82f6',
  blueLight: '#eff6ff',
  white: '#ffffff',
};

// ── Helpers ────────────────────────────────────────────────────────────────────
const isAllowedImage = (path) => {
  if (!path) return false;
  const ext = path.split('.').pop().toLowerCase().split('?')[0];
  return ALLOWED_EXTENSIONS.includes(ext);
};

// ── Sub-components ─────────────────────────────────────────────────────────────

/** Stepper pill at the top */
const StepIndicator = ({ step }) => (
  <View style={s.stepRow}>
    {[1, 2].map((n) => (
      <React.Fragment key={n}>
        <View
          style={[
            s.stepCircle,
            step === n && s.stepCircleActive,
            step > n && s.stepCircleDone,
          ]}
        >
          {step > n ? (
            <MaterialCommunityIcons name="check" size={14} color={COLORS.white} />
          ) : (
            <Text style={[s.stepNum, (step === n || step > n) && s.stepNumActive]}>
              {n}
            </Text>
          )}
        </View>
        {n < 2 && (
          <View style={[s.stepLine, step > n && s.stepLineDone]} />
        )}
      </React.Fragment>
    ))}
  </View>
);

/** Simple inline picker row — tap to cycle through options */
const PickerRow = ({ label, value, options, onChange }) => {
  const currentIndex = options.indexOf(value);
  const handlePress = () => {
    const next = options[(currentIndex + 1) % options.length];
    onChange(next);
  };
  return (
    <View style={s.pickerBlock}>
      <Text style={s.pickerLabel}>{label}</Text>
      <TouchableOpacity style={s.pickerBtn} onPress={handlePress} activeOpacity={0.7}>
        <Text style={s.pickerValue} numberOfLines={1}>{value}</Text>
        <MaterialCommunityIcons name="chevron-down" size={14} color={COLORS.gray400} />
      </TouchableOpacity>
    </View>
  );
};

/** Single item card */
const ItemCard = ({ item, index, onUpdate, onRemove }) => {
  const totalItems = index; // just used to decide if removable
  return (
    <View style={s.itemCard}>
      {/* Header */}
      <View style={s.itemCardHeader}>
        <View style={s.itemBadge}>
          <Text style={s.itemBadgeText}>ITEM #{index + 1}</Text>
        </View>
        <TouchableOpacity
          onPress={() => onRemove(item.id)}
          style={s.itemRemoveBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.red} />
        </TouchableOpacity>
      </View>

      {/* Type full-width */}
      <PickerRow
        label="ITEM TYPE"
        value={item.type}
        options={ITEM_TYPES}
        onChange={(v) => onUpdate(item.id, 'type', v)}
      />

      {/* Category + Season */}
      <View style={s.itemRow}>
        <View style={{ flex: 1 }}>
          <PickerRow
            label="CATEGORY"
            value={item.category}
            options={CATEGORIES}
            onChange={(v) => onUpdate(item.id, 'category', v)}
          />
        </View>
        <View style={{ width: 10 }} />
        <View style={{ flex: 1 }}>
          <PickerRow
            label="SEASON"
            value={item.season}
            options={SEASONS}
            onChange={(v) => onUpdate(item.id, 'season', v)}
          />
        </View>
      </View>

      {/* Size + Qty */}
      <View style={s.itemRow}>
        <View style={{ flex: 1 }}>
          <PickerRow
            label="SIZE"
            value={item.size}
            options={SIZES}
            onChange={(v) => onUpdate(item.id, 'size', v)}
          />
        </View>
        <View style={{ width: 10 }} />
        {/* Quantity stepper */}
        <View style={{ flex: 1 }}>
          <Text style={s.pickerLabel}>QTY</Text>
          <View style={s.qtyStepper}>
            <TouchableOpacity
              onPress={() => item.quantity > 1 && onUpdate(item.id, 'quantity', item.quantity - 1)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <MaterialCommunityIcons
                name="minus-circle-outline"
                size={22}
                color={item.quantity > 1 ? COLORS.primary : COLORS.gray200}
              />
            </TouchableOpacity>
            <Text style={s.qtyValue}>{item.quantity}</Text>
            <TouchableOpacity
              onPress={() => onUpdate(item.id, 'quantity', item.quantity + 1)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <MaterialCommunityIcons name="plus-circle-outline" size={22} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

/** Restriction banner for cooldown / limit errors */
const RestrictionBanner = ({ type, message }) => {
  if (!type) return null;
  const isCooldown = type === 'cooldown';
  return (
    <View
      style={[
        s.restrictionBanner,
        { backgroundColor: isCooldown ? COLORS.yellowLight : COLORS.orangeLight },
        { borderColor: isCooldown ? COLORS.yellow : COLORS.orange },
      ]}
    >
      <View
        style={[
          s.restrictionIconBox,
          { backgroundColor: isCooldown ? '#fef3c7' : '#ffedd5' },
        ]}
      >
        <MaterialCommunityIcons
          name="clock-outline"
          size={18}
          color={isCooldown ? COLORS.yellow : COLORS.orange}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.restrictionTitle, { color: isCooldown ? '#92400e' : '#7c2d12' }]}>
          {isCooldown ? 'Cooldown Period Active' : 'Request Limit Reached'}
        </Text>
        <Text style={[s.restrictionMsg, { color: isCooldown ? '#b45309' : '#c2410c' }]}>
          {message}
        </Text>
        {type === 'limit' && (
          <Text style={s.restrictionNote}>
            Maximum 3 requests are allowed within 6 months.
          </Text>
        )}
        <Text style={s.restrictionContact}>
          Contact the admin if you believe this is an error.
        </Text>
      </View>
    </View>
  );
};

// ── Main Screen ────────────────────────────────────────────────────────────────
const RequestForDonation = ({ navigation }) => {
  // ── UI state
  const [step, setStep] = useState(1);
  const [requestType, setRequestType] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ── Restriction state
  const [restrictionType, setRestrictionType] = useState(null); // 'cooldown' | 'limit' | null
  const [restrictionMessage, setRestrictionMessage] = useState('');

  // ── Images
  const [imageFiles, setImageFiles] = useState([]); // [{uri, name, type}]

  // ── Warehouse
  const [nearestWarehouse, setNearestWarehouse] = useState(null);
  const [warehouseLoading, setWarehouseLoading] = useState(true);
  const [warehouseError, setWarehouseError] = useState('');

  // ── Items  (explicit Array fallback guards against hot-reload undefined)
  const [items, setItems] = useState(() => [makeDefaultItem()]);

  // ── Scheduling
  const [scheduleMode, setScheduleMode] = useState('now'); // 'now' | 'later'
  const [scheduledDate, setScheduledDate] = useState(
    new Date(Date.now() + 2 * 60 * 60 * 1000), // default 2 hours from now
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState('NONE'); // 'NONE' | 'YEARLY'

  // ── Min date for schedule picker: 1hr from now
  const minDate = new Date(Date.now() + 60 * 60 * 1000);

  // ── Reference code for success modal
  const [refCode] = useState(`REQ-DW-${Date.now().toString().slice(-6)}`);

  // ── Fetch nearest warehouse on mount ──────────────────────────────────────
  useEffect(() => {
    const fetchWarehouse = async () => {
      try {
        const userStr = await AsyncStorage.getItem('currentUser');
        const user = userStr ? JSON.parse(userStr) : null;
        const lat = user?.Latitude || 33.6844;
        const lng = user?.Longitude || 73.0479;

        const res = await fetch(
          `${BASE_URL}Warehouse/GetNearestWarehouse?latitude=${lat}&longitude=${lng}`,
        );
        const data = await res.json();
        if (res.ok && data?.WareHouseId) {
          setNearestWarehouse(data);
        } else {
          setWarehouseError('No warehouse found near your location.');
        }
      } catch {
        setWarehouseError('Could not load nearest warehouse.');
      } finally {
        setWarehouseLoading(false);
      }
    };
    fetchWarehouse();
  }, []);

  // ── Image handling ─────────────────────────────────────────────────────────
  const handlePickImages = () => {
    if (imageFiles.length >= 6) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 6 photos.');
      return;
    }
    Alert.alert('Upload Photos', 'Choose a source', [
      { text: '📷 Camera', onPress: () => pickFromSource('camera') },
      { text: '🖼️ Gallery', onPress: () => pickFromSource('gallery') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const pickFromSource = async (source) => {
    try {
      const remaining = 6 - imageFiles.length;
      const options = {
        width: 1200,
        height: 1200,
        cropping: false,
        mediaType: 'photo',
        multiple: source === 'gallery',
        maxFiles: remaining,
      };
      const result =
        source === 'camera'
          ? await ImagePicker.openCamera(options)
          : await ImagePicker.openPicker(options);

      const raw = Array.isArray(result) ? result : [result];
      const valid = raw.filter((f) => isAllowedImage(f.path));

      if (valid.length !== raw.length) {
        Alert.alert(
          'Invalid Format',
          `Only ${ALLOWED_EXTENSIONS.join(', ')} files are allowed.`,
        );
      }

      const mapped = valid.map((f) => ({
        uri: Platform.OS === 'android' ? f.path : f.path.replace('file://', ''),
        name: f.path.split('/').pop() || 'photo.jpg',
        type: f.mime || 'image/jpeg',
      }));

      setImageFiles((prev) => [...prev, ...mapped].slice(0, 6));
    } catch (err) {
      if (err?.message && !err.message.includes('cancel')) {
        Alert.alert('Error', 'Could not access ' + source);
      }
    }
  };

  const removeImage = (index) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Item CRUD ──────────────────────────────────────────────────────────────
  const addItem = () => setItems((prev) => [makeDefaultItem(), ...(Array.isArray(prev) ? prev : [])]);

  const updateItem = (id, field, value) => {
    setItems((prev) => (Array.isArray(prev) ? prev : []).map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  // ── Validation for step 1 ─────────────────────────────────────────────────
  const handleStep1Continue = () => {
    if (!requestType) {
      setError('Please select a request type.');
      return;
    }
    setError('');
    setStep(2);
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setError('');
    setRestrictionType(null);
    setRestrictionMessage('');

    if (imageFiles.length === 0) {
      setError('Please upload at least one photo.');
      return;
    }
    if (!nearestWarehouse) {
      setError('No nearby warehouse found. Please try again.');
      return;
    }
    if (safeItems.length === 0) {
      setError('Please add at least one item.');
      return;
    }
    if (scheduleMode === 'later' && scheduledDate <= new Date()) {
      setError('Scheduled time must be in the future (at least 1 hour from now).');
      return;
    }

    try {
      setLoading(true);
      const userStr = await AsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (!user) {
        setError('Session expired. Please login again.');
        return;
      }

      const scheduledTime =
        scheduleMode === 'now' ? new Date().toISOString() : scheduledDate.toISOString();

      const requestedItems = safeItems.map((item) => ({
        ItemType: item.type,
        Category: item.category,
        Season: item.season,
        Age: item.size || null,
        Quantity: parseInt(item.quantity, 10),
      }));

      const formData = new FormData();
      formData.append('UserId', String(user.UserId));
      formData.append('RecipentId', String(requestType));
      formData.append('WareHouseId', String(nearestWarehouse.WareHouseId));
      formData.append('Latitude', String(user.Latitude || '33.6844'));
      formData.append('Longitude', String(user.Longitude || '73.0479'));
      formData.append('ScheduledTime', scheduledTime);
      formData.append('RecurrenceType', scheduleMode === 'later' ? recurrenceType : 'NONE');
      formData.append('RequestedItems', JSON.stringify(requestedItems));

      // Append each image file
      imageFiles.forEach((file, idx) => {
        formData.append('ImageFiles', {
          uri: file.uri,
          type: file.type,
          name: file.name || `photo_${idx}.jpg`,
        });
      });

      const response = await fetch(`${BASE_URL}Donee/create`, {
        method: 'POST',
        body: formData,
        headers: {
          // Let RN set multipart boundary automatically — do NOT set Content-Type manually
        },
      });

      const result = await response.json();

      if (response.ok && result?.success !== false) {
        setIsSubmitted(true);
        setTimeout(() => {
          setIsSubmitted(false);
          resetForm();
          navigation?.goBack?.();
        }, 3000);
      } else {
        const msg = result?.Message || result?.message || 'Something went wrong.';
        if (msg.toLowerCase().includes('cooldown') || msg.toLowerCase().includes('wait')) {
          setRestrictionType('cooldown');
          setRestrictionMessage(msg);
        } else if (
          msg.toLowerCase().includes('maximum') ||
          msg.toLowerCase().includes('3 request')
        ) {
          setRestrictionType('limit');
          setRestrictionMessage(msg);
        } else {
          setError(msg);
        }
      }
    } catch (err) {
      const msg = err?.message || 'Network error. Please try again.';
      if (msg.toLowerCase().includes('cooldown') || msg.toLowerCase().includes('wait')) {
        setRestrictionType('cooldown');
        setRestrictionMessage(msg);
      } else if (
        msg.toLowerCase().includes('maximum') ||
        msg.toLowerCase().includes('3 request')
      ) {
        setRestrictionType('limit');
        setRestrictionMessage(msg);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setRequestType(null);
    setImageFiles([]);
    setScheduleMode('now');
    setScheduledDate(new Date(Date.now() + 2 * 60 * 60 * 1000));
    setRecurrenceType('NONE');
    setItems([makeDefaultItem()]);
    setError('');
    setRestrictionType(null);
    setRestrictionMessage('');
  };

  const safeItems = Array.isArray(items) ? items : [];
  const totalUnits = safeItems.reduce((acc, i) => acc + (parseInt(i.quantity) || 0), 0);

  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => (step === 2 ? setStep(1) : navigation?.goBack?.())}
          style={s.backBtn}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.gray900} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Request Donation</Text>
          <Text style={s.headerSub}>APPLICATION WIZARD</Text>
        </View>
        <StepIndicator step={step} />
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* STEP 1 — Typology                                                   */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {step === 1 && (
          <View>
            <Text style={s.pageTitle}>Whom are you{'\n'}requesting for?</Text>
            <Text style={s.pageSubtitle}>
              Select the entity or individual that will receive the donation.
            </Text>

            <View style={s.typeGrid}>
              {DONATION_TYPES.map((type) => {
                const isSelected = requestType === type.id;
                return (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() => { setRequestType(type.id); setError(''); }}
                    activeOpacity={0.85}
                    style={[s.typeCard, isSelected && s.typeCardSelected]}
                  >
                    {/* Selected checkmark */}
                    {isSelected && (
                      <View style={s.typeCheckmark}>
                        <MaterialCommunityIcons name="check" size={11} color={COLORS.white} />
                      </View>
                    )}
                    <View style={[s.typeIconBox, isSelected && s.typeIconBoxSelected]}>
                      <MaterialCommunityIcons
                        name={type.icon}
                        size={24}
                        color={isSelected ? COLORS.primary : COLORS.gray400}
                      />
                    </View>
                    <Text style={s.typeTitle}>{type.title}</Text>
                    <Text style={s.typeDesc}>{type.desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Error */}
            {!!error && (
              <View style={s.errorBox}>
                <MaterialCommunityIcons name="alert-circle-outline" size={16} color={COLORS.red} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={s.continueBtn}
              onPress={handleStep1Continue}
              activeOpacity={0.85}
            >
              <Text style={s.continueBtnText}>CONTINUE</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* STEP 2 — Details                                                    */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {step === 2 && (
          <View>

            {/* Restriction banners */}
            <RestrictionBanner type={restrictionType} message={restrictionMessage} />

            {/* Generic error */}
            {!!error && (
              <View style={s.errorBox}>
                <MaterialCommunityIcons name="alert-circle-outline" size={16} color={COLORS.red} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            {/* ── Active type chip ─────────────────────────────────────────── */}
            <View style={s.activeTypeChip}>
              <View style={s.activeTypeDot} />
              <Text style={s.activeTypeText}>
                {DONATION_TYPES.find((t) => t.id === requestType)?.title?.toUpperCase()}
              </Text>
              <TouchableOpacity onPress={() => setStep(1)} style={s.changeTypeBtn}>
                <Text style={s.changeTypeText}>Change</Text>
              </TouchableOpacity>
            </View>

            {/* ── Photo Upload ─────────────────────────────────────────────── */}
            <View style={s.card}>
              <View style={s.cardHeader}>
                <View style={[s.cardIconBox, { backgroundColor: COLORS.primaryLight }]}>
                  <MaterialCommunityIcons name="image-multiple-outline" size={18} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={s.cardTitle}>Proof Photos</Text>
                  <Text style={s.cardSubtitle}>JPG, PNG, GIF, WEBP — max 6 images</Text>
                </View>
              </View>

              {/* Image grid */}
              {imageFiles.length > 0 && (
                <View style={s.imageGrid}>
                  {imageFiles.map((file, idx) => (
                    <View key={idx} style={s.imageThumb}>
                      <Image source={{ uri: file.uri }} style={s.thumbImg} />
                      <TouchableOpacity
                        style={s.thumbRemove}
                        onPress={() => removeImage(idx)}
                        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                      >
                        <MaterialCommunityIcons name="close" size={12} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {/* Upload button */}
              {imageFiles.length < 6 && (
                <TouchableOpacity style={s.uploadZone} onPress={handlePickImages} activeOpacity={0.7}>
                  <View style={s.uploadIconWrap}>
                    <MaterialCommunityIcons name="cloud-upload-outline" size={26} color={COLORS.gray500} />
                  </View>
                  <Text style={s.uploadText}>Tap to upload photos</Text>
                  <Text style={s.uploadSub}>{imageFiles.length}/6 uploaded</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* ── Nearest Warehouse ────────────────────────────────────────── */}
            <View style={s.card}>
              <View style={s.cardHeader}>
                <View style={[s.cardIconBox, { backgroundColor: COLORS.emeraldLight }]}>
                  <MaterialCommunityIcons name="office-building-outline" size={18} color={COLORS.emerald} />
                </View>
                <Text style={s.cardTitle}>Nearest Warehouse</Text>
              </View>

              {warehouseLoading ? (
                <View style={s.warehouseLoading}>
                  <ActivityIndicator color={COLORS.primary} size="small" />
                  <Text style={s.warehouseLoadingText}>Finding nearest warehouse...</Text>
                </View>
              ) : warehouseError ? (
                <View style={s.errorBox}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={16} color={COLORS.red} />
                  <Text style={s.errorText}>{warehouseError}</Text>
                </View>
              ) : !nearestWarehouse ? (
                <Text style={s.warehouseLoadingText}>No warehouse found.</Text>
              ) : (
                <View style={s.warehouseBox}>
                  <View style={s.warehouseRow}>
                    <MaterialCommunityIcons name="map-marker-outline" size={18} color={COLORS.emerald} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={s.warehouseName}>{nearestWarehouse.WareHouseName}</Text>
                      <Text style={s.warehouseZone}>{nearestWarehouse.ZoneName}</Text>
                    </View>
                    <View style={s.distanceBadge}>
                      <Text style={s.distanceText}>
                        {Number(nearestWarehouse.DistanceKm).toFixed(1)} km
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* ── Scheduling ───────────────────────────────────────────────── */}
            <View style={s.card}>
              <View style={s.cardHeader}>
                <View style={[s.cardIconBox, { backgroundColor: COLORS.blueLight }]}>
                  <MaterialCommunityIcons name="calendar-clock" size={18} color={COLORS.blue} />
                </View>
                <Text style={s.cardTitle}>Schedule Your Request</Text>
              </View>

              {/* Now / Later toggle */}
              <View style={s.scheduleToggle}>
                <TouchableOpacity
                  style={[s.scheduleBtn, scheduleMode === 'now' && s.scheduleBtnActive]}
                  onPress={() => { setScheduleMode('now'); setRecurrenceType('NONE'); }}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name="clock-outline"
                    size={16}
                    color={scheduleMode === 'now' ? COLORS.primary : COLORS.gray400}
                  />
                  <Text style={[s.scheduleBtnText, scheduleMode === 'now' && s.scheduleBtnTextActive]}>
                    Request Now
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.scheduleBtn, scheduleMode === 'later' && s.scheduleBtnActive]}
                  onPress={() => setScheduleMode('later')}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name="calendar-outline"
                    size={16}
                    color={scheduleMode === 'later' ? COLORS.primary : COLORS.gray400}
                  />
                  <Text style={[s.scheduleBtnText, scheduleMode === 'later' && s.scheduleBtnTextActive]}>
                    Schedule Later
                  </Text>
                </TouchableOpacity>
              </View>

              {scheduleMode === 'now' && (
                <Text style={s.scheduleNowText}>
                  Your request will be submitted to the warehouse immediately.
                </Text>
              )}

              {scheduleMode === 'later' && (
                <View>
                  <Text style={s.inputLabel}>PICKUP DATE & TIME</Text>
                  <Text style={s.scheduleNote}>Must be at least 1 hour from now.</Text>

                  {/* Date + Time row */}
                  <View style={s.dtRow}>
                    <TouchableOpacity
                      style={s.dtBtn}
                      onPress={() => setShowDatePicker(true)}
                      activeOpacity={0.8}
                    >
                      <Text style={s.dtLabel}>DATE</Text>
                      <View style={s.dtInner}>
                        <MaterialCommunityIcons name="calendar" size={16} color={COLORS.primary} />
                        <Text style={s.dtValue}>
                          {scheduledDate.toLocaleDateString('en-PK')}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={s.dtBtn}
                      onPress={() => setShowTimePicker(true)}
                      activeOpacity={0.8}
                    >
                      <Text style={s.dtLabel}>TIME</Text>
                      <View style={s.dtInner}>
                        <MaterialCommunityIcons name="clock-outline" size={16} color={COLORS.primary} />
                        <Text style={s.dtValue}>
                          {scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>

                  {showDatePicker && (
                    <DateTimePicker
                      value={scheduledDate}
                      mode="date"
                      display="default"
                      minimumDate={minDate}
                      onChange={(e, d) => {
                        setShowDatePicker(false);
                        if (d) {
                          const merged = new Date(scheduledDate);
                          merged.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
                          setScheduledDate(merged);
                        }
                      }}
                    />
                  )}
                  {showTimePicker && (
                    <DateTimePicker
                      value={scheduledDate}
                      mode="time"
                      display="default"
                      onChange={(e, d) => {
                        setShowTimePicker(false);
                        if (d) {
                          const merged = new Date(scheduledDate);
                          merged.setHours(d.getHours(), d.getMinutes());
                          setScheduledDate(merged);
                        }
                      }}
                    />
                  )}

                  {/* Recurrence */}
                  <Text style={[s.inputLabel, { marginTop: 16 }]}>RECURRENCE</Text>
                  <View style={s.scheduleToggle}>
                    <TouchableOpacity
                      style={[s.scheduleBtn, recurrenceType === 'NONE' && s.scheduleBtnActive]}
                      onPress={() => setRecurrenceType('NONE')}
                      activeOpacity={0.8}
                    >
                      <Text style={[s.scheduleBtnText, recurrenceType === 'NONE' && s.scheduleBtnTextActive]}>
                        One-Time
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[s.scheduleBtn, recurrenceType === 'YEARLY' && s.scheduleBtnActive]}
                      onPress={() => setRecurrenceType('YEARLY')}
                      activeOpacity={0.8}
                    >
                      <MaterialCommunityIcons
                        name="refresh"
                        size={14}
                        color={recurrenceType === 'YEARLY' ? COLORS.primary : COLORS.gray400}
                      />
                      <Text style={[s.scheduleBtnText, recurrenceType === 'YEARLY' && s.scheduleBtnTextActive]}>
                        Yearly
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {recurrenceType === 'YEARLY' && (
                    <View style={s.recurrenceNote}>
                      <MaterialCommunityIcons name="information-outline" size={13} color={COLORS.blue} />
                      <Text style={s.recurrenceNoteText}>
                        A new request will automatically be created on the same date next year
                        (e.g. for annual school drives).
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>

            {/* ── Items ────────────────────────────────────────────────────── */}
            <View style={s.card}>
              <View style={s.itemsHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={[s.cardIconBox, { backgroundColor: COLORS.blueLight }]}>
                    <MaterialCommunityIcons name="package-variant-closed" size={18} color={COLORS.blue} />
                  </View>
                  <View>
                    <Text style={s.cardTitle}>Required Items Batch</Text>
                    <View style={s.unitsBadge}>
                      <Text style={s.unitsBadgeText}>{totalUnits} UNITS SPECIFIED</Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity style={s.addItemBtn} onPress={addItem} activeOpacity={0.85}>
                  <MaterialCommunityIcons name="plus" size={16} color={COLORS.white} />
                  <Text style={s.addItemText}>ADD ITEM</Text>
                </TouchableOpacity>
              </View>

              {safeItems.map((item, index) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  index={index}
                  onUpdate={updateItem}
                 // onRemove={removeItem}
                />
              ))}
            </View>

            {/* ── Action Bar ───────────────────────────────────────────────── */}
            <View style={s.actionBar}>
              <View style={s.actionBarInfo}>
                <View style={s.actionBarIconBox}>
                  <MaterialCommunityIcons name="information-outline" size={20} color={COLORS.white} />
                </View>
                <Text style={s.actionBarText}>
                  Ensure all photos and items are correct before submitting.
                </Text>
              </View>

              <View style={s.actionBarBtns}>
                <TouchableOpacity style={s.modifyBtn} onPress={() => setStep(1)} activeOpacity={0.8}>
                  <Text style={s.modifyBtnText}>MODIFY TYPE</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    s.submitBtn,
                    (loading || !!restrictionType || imageFiles.length === 0 || safeItems.length === 0) && s.submitBtnDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={loading || !!restrictionType || imageFiles.length === 0 || safeItems.length === 0}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.white} size="small" />
                  ) : (
                    <>
                      <Text style={s.submitBtnText}>
                        {scheduleMode === 'later' ? 'SCHEDULE REQUEST' : 'SEND REQUEST'}
                      </Text>
                      <MaterialCommunityIcons
                        name={scheduleMode === 'later' ? 'calendar-clock' : 'send-outline'}
                        size={18}
                        color={COLORS.white}
                        style={{ marginLeft: 8 }}
                      />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>

          </View>
        )}

      </ScrollView>

      {/* ── Success Modal ────────────────────────────────────────────────────── */}
      <Modal visible={isSubmitted} transparent animationType="fade">
        <View style={s.successOverlay}>
          <View style={s.successModal}>
            <View style={s.successIconCircle}>
              <MaterialCommunityIcons name="check-circle-outline" size={44} color={COLORS.white} />
            </View>
            <Text style={s.successTitle}>
              {scheduleMode === 'later' ? 'Request Scheduled!' : 'Request Logged!'}
            </Text>
            <Text style={s.successDesc}>
              {scheduleMode === 'later'
                ? `Your request is scheduled. It will become active on ${scheduledDate.toLocaleDateString('en-PK', { dateStyle: 'long' })}.`
                : 'Your donation request has been submitted for verification. We will notify you once a donor is matched.'}
            </Text>
            <View style={s.successDivider} />
            <Text style={s.refLabel}>REFERENCE CODE</Text>
            <View style={s.refBox}>
              <Text style={s.refCode}>{refCode}</Text>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

// ── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray50 },
  scroll: { padding: 16, paddingBottom: 60 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 16 : 12,
    paddingBottom: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '900', color: COLORS.gray900 },
  headerSub: { fontSize: 9, fontWeight: '900', color: COLORS.gray400, letterSpacing: 1.5, marginTop: 1 },

  // Step indicator
  stepRow: { flexDirection: 'row', alignItems: 'center' },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleActive: { backgroundColor: COLORS.primary },
  stepCircleDone: { backgroundColor: COLORS.emerald },
  stepNum: { fontSize: 11, fontWeight: '900', color: COLORS.gray400 },
  stepNumActive: { color: COLORS.white },
  stepLine: { width: 24, height: 2, backgroundColor: COLORS.gray200, marginHorizontal: 4 },
  stepLineDone: { backgroundColor: COLORS.emerald },

  // Step 1
  pageTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.gray900,
    letterSpacing: -0.5,
    marginBottom: 8,
    marginTop: 8,
  },
  pageSubtitle: { fontSize: 14, color: COLORS.gray500, fontWeight: '500', marginBottom: 24 },

  typeGrid: { gap: 12, marginBottom: 20 },
  typeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: COLORS.gray100,
  },
  typeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  typeCheckmark: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeIconBoxSelected: { backgroundColor: '#ddd6fe' },
  typeTitle: { fontSize: 15, fontWeight: '900', color: COLORS.gray900, marginBottom: 4 },
  typeDesc: { fontSize: 12, color: COLORS.gray400, lineHeight: 18 },

  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray900,
    borderRadius: 18,
    paddingVertical: 16,
    gap: 8,
    marginTop: 4,
  },
  continueBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '900', letterSpacing: 2 },

  // Cards (step 2)
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.gray100,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  cardIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.gray900 },
  cardSubtitle: { fontSize: 11, color: COLORS.gray400, marginTop: 1 },

  // Active type chip
  activeTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    gap: 8,
  },
  activeTypeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.emerald },
  activeTypeText: { flex: 1, fontSize: 11, fontWeight: '900', color: COLORS.gray900, letterSpacing: 0.5 },
  changeTypeBtn: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  changeTypeText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },

  // Images
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  imageThumb: {
    width: (width - 32 - 16 * 2 - 8 * 2) / 3,
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbRemove: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadZone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.gray200,
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 6,
  },
  uploadIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  uploadText: { fontSize: 14, fontWeight: '700', color: COLORS.gray500 },
  uploadSub: { fontSize: 11, color: COLORS.gray400 },

  // Warehouse
  warehouseLoading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  warehouseLoadingText: { fontSize: 13, color: COLORS.gray500 },
  warehouseBox: {
    backgroundColor: COLORS.emeraldLight,
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.emerald,
  },
  warehouseRow: { flexDirection: 'row', alignItems: 'center' },
  warehouseName: { fontSize: 14, fontWeight: '800', color: COLORS.gray900 },
  warehouseZone: { fontSize: 12, color: COLORS.gray500, marginTop: 2 },
  distanceBadge: { backgroundColor: COLORS.white, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  distanceText: { fontSize: 12, fontWeight: '800', color: COLORS.emerald },

  // Scheduling
  scheduleToggle: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  scheduleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.gray200,
  },
  scheduleBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  scheduleBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.gray400 },
  scheduleBtnTextActive: { color: COLORS.primary },
  scheduleNowText: { fontSize: 13, color: COLORS.gray500 },
  scheduleNote: { fontSize: 11, color: COLORS.gray400, marginBottom: 10 },
  inputLabel: { fontSize: 10, fontWeight: '900', color: COLORS.gray400, letterSpacing: 1.5, marginBottom: 6 },
  dtRow: { flexDirection: 'row', gap: 10 },
  dtBtn: {
    flex: 1,
    backgroundColor: COLORS.gray50,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  dtLabel: { fontSize: 9, fontWeight: '900', color: COLORS.gray400, letterSpacing: 1 },
  dtInner: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  dtValue: { fontSize: 13, fontWeight: '700', color: COLORS.gray900 },
  recurrenceNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.blueLight,
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
  },
  recurrenceNoteText: { flex: 1, fontSize: 12, color: COLORS.blue, fontWeight: '600', lineHeight: 18 },

  // Items
  itemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  unitsBadge: {
    backgroundColor: COLORS.blueLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  unitsBadgeText: { fontSize: 9, fontWeight: '900', color: COLORS.blue, letterSpacing: 0.5 },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray900,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  addItemText: { fontSize: 10, fontWeight: '900', color: COLORS.white, letterSpacing: 1 },

  itemCard: {
    backgroundColor: COLORS.gray50,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray100,
  },
  itemCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  itemBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  itemBadgeText: { fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: 0.5 },
  itemRemoveBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  itemRow: { flexDirection: 'row', marginTop: 8 },

  // Picker
  pickerBlock: { marginBottom: 0 },
  pickerLabel: { fontSize: 9, fontWeight: '900', color: COLORS.gray400, letterSpacing: 1, marginBottom: 5 },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  pickerValue: { fontSize: 13, fontWeight: '700', color: COLORS.gray900, flex: 1 },

  // Quantity stepper
  qtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  qtyValue: { fontSize: 16, fontWeight: '900', color: COLORS.gray900 },

  // Action bar
  actionBar: {
    backgroundColor: COLORS.gray900,
    borderRadius: 24,
    padding: 20,
    marginTop: 4,
    gap: 16,
  },
  actionBarInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionBarIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBarText: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 18 },
  actionBarBtns: { flexDirection: 'row', gap: 10 },
  modifyBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  modifyBtnText: { color: COLORS.white, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  submitBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitBtnText: { color: COLORS.white, fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },

  // Restriction banner
  restrictionBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  restrictionIconBox: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  restrictionTitle: { fontSize: 13, fontWeight: '800', marginBottom: 3 },
  restrictionMsg: { fontSize: 12, lineHeight: 18 },
  restrictionNote: { fontSize: 11, color: '#c2410c', marginTop: 4 },
  restrictionContact: { fontSize: 11, color: COLORS.gray400, marginTop: 4 },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.redLight,
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorText: { flex: 1, fontSize: 13, color: COLORS.red, fontWeight: '600' },

  // Success modal
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  successModal: {
    backgroundColor: COLORS.white,
    borderRadius: 32,
    padding: 28,
    width: '100%',
    alignItems: 'center',
  },
  successIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.emerald,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: { fontSize: 24, fontWeight: '900', color: COLORS.gray900, marginBottom: 10 },
  successDesc: {
    fontSize: 13,
    color: COLORS.gray500,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
  successDivider: { width: '100%', height: 1, backgroundColor: COLORS.gray100, marginVertical: 20 },
  refLabel: { fontSize: 10, fontWeight: '900', color: COLORS.gray400, letterSpacing: 2, marginBottom: 10 },
  refBox: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  refCode: { fontSize: 13, fontWeight: '900', color: COLORS.primary, letterSpacing: 3 },
});

export default RequestForDonation;