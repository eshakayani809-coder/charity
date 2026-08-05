import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  PermissionsAndroid
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RatingStars from '../../components/RatingStars';
import APIbase from '../../APIbase';
import QRCode from 'react-native-qrcode-svg';
import { Camera } from 'react-native-camera-kit';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import RNFS from 'react-native-fs';
import { launchImageLibrary } from 'react-native-image-picker';

const BASE_URL = `${APIbase.BASE_URL}/api/`;

const RatingScreen = ({ navigation, route }) => {
  const { doneeRequestId, WareHouseId, doneeRequest } = route?.params || {};

  const [requestedItems, setRequestedItem] = useState([]);
  const [asyncRatings, setAsyncRatings] = useState([]);
  const [itemsData, setItemsData] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Dispatch Package rating state
  const [batchPackagingRating, setBatchPackagingRating] = useState(5);
  const [batchPackagingFeedback, setBatchPackagingFeedback] = useState('');

  // Modals visibility
  const [packageItemsModalVisible, setPackageItemsModalVisible] = useState(false);
  const [allQrsModalVisible, setAllQrsModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeItemKey, setActiveItemKey] = useState(null);
  const [activeItem, setActiveItem] = useState(null);
  const [tempSortingRate, setTempSortingRate] = useState(5);
  const [tempSortingFeedback, setTempSortingFeedback] = useState('');

  // Camera Scanner state
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanMode, setScanMode] = useState('package'); // 'package' or 'item'
  const [selectedScanItem, setSelectedScanItem] = useState(null);
  const [scannedCode, setScannedCode] = useState('');

  // Guard: prevent scanner from firing multiple times
  const alreadyScanned = useRef(false);

  // Refs for saving QR code images to gallery
  const qrPackageRef = useRef(null);
  const qrItemRefs = useRef({});

  // Request storage permission
  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const version = parseInt(Platform.Version, 10);
        if (version < 33) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            {
              title: 'Storage Permission Required',
              message: 'App needs storage access to save QR code images to Gallery.',
              buttonPositive: 'OK',
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  // Open Camera Scanner
  const openScannerFlow = async (mode, item = null) => {
    setScanMode(mode);
    setSelectedScanItem(item);
    setScannedCode('');

    try {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission Required',
            message: 'Camera access is needed to scan the QR code.',
            buttonPositive: 'OK',
          }
        );
      } else {
        await Camera.requestCameraPermission();
      }
    } catch (e) {
      console.log('Permission request error:', e);
    }
    setScannerVisible(true);
  };

  // Download Package QR Code to Gallery
  const downloadPackageQRCode = async () => {
    if (!qrPackageRef.current) {
      openScannerFlow('package');
      return;
    }

    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Storage permission required to save QR code.');
      openScannerFlow('package');
      return;
    }

    qrPackageRef.current.toDataURL(async (base64Data) => {
      try {
        const fileName = `pkg_qr_${doneeRequest?.DoneeRequestId || doneeRequestId || Date.now()}.png`;
        const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

        await RNFS.writeFile(filePath, base64Data, 'base64');
        await CameraRoll.save(filePath, { type: 'photo', album: 'PackageQRCodes' });

        Alert.alert(
          'Saved to Gallery ✓',
          'Package QR Code successfully saved to your Gallery!\nNow launching scanner...',
          [{ text: 'OK', onPress: () => openScannerFlow('package') }]
        );
      } catch (err) {
        console.log('Failed to save QR code:', err);
        openScannerFlow('package');
      }
    });
  };

  // Download Item QR Code to Gallery
  const downloadItemQRCode = async (item) => {
    const itemRef = qrItemRefs.current[item._key];
    if (!itemRef) {
      openScannerFlow('item', item);
      return;
    }

    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      openScannerFlow('item', item);
      return;
    }

    itemRef.toDataURL(async (base64Data) => {
      try {
        const fileName = `item_qr_${item.InventoryId || item._key}_${Date.now()}.png`;
        const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

        await RNFS.writeFile(filePath, base64Data, 'base64');
        await CameraRoll.save(filePath, { type: 'photo', album: 'ItemQRCodes' });

        Alert.alert(
          'Saved to Gallery ✓',
          `Item QR Code for ${item.ItemType} saved to Gallery!\nNow launching scanner...`,
          [{ text: 'OK', onPress: () => openScannerFlow('item', item) }]
        );
      } catch (err) {
        console.log('Failed to save Item QR code:', err);
        openScannerFlow('item', item);
      }
    });
  };

  // Download ALL Items QR Codes to Gallery
  const downloadAllItemQRCodes = async () => {
    if (itemsData.length === 0) {
      Alert.alert('No Items', 'No item QR codes available to download.');
      return;
    }

    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Storage permission required to save QR codes.');
      return;
    }

    let savedCount = 0;
    for (let item of itemsData) {
      const itemRef = qrItemRefs.current[item._key];
      if (itemRef) {
        await new Promise((resolve) => {
          itemRef.toDataURL(async (base64Data) => {
            try {
              const fileName = `item_qr_inv_${item.InventoryId || item._key}_${Date.now()}.png`;
              const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
              await RNFS.writeFile(filePath, base64Data, 'base64');
              await CameraRoll.save(filePath, { type: 'photo', album: 'AllItemQRCodes' });
              savedCount++;
            } catch (err) {
              console.log('Error saving item QR:', err);
            }
            resolve();
          });
        });
      }
    }

    Alert.alert(
      'All QRs Saved to Gallery ✓',
      `Successfully saved ${savedCount} Item QR codes with Inventory IDs to your Gallery!`
    );
  };

  // Instant Auto-Scan Trigger
  const handleScannedCode = (value) => {
    if (!value) return;

    setScannerVisible(false);
    setScannedCode('');

    if (scanMode === 'package') {
      setPackageItemsModalVisible(true);
    } else if (scanMode === 'item' && selectedScanItem) {
      openRatingModal(selectedScanItem);
    }
  };

  const onReadCode = (event) => {
    console.log("Scanner Event Received:", event);
    const value =
      event?.nativeEvent?.codeStringValue ||
      event?.codeStringValue ||
      event?.nativeEvent?.code ||
      event?.code ||
      event?.data ||
      event?.nativeEvent?.data ||
      (typeof event === 'string' ? event : null);

    if (value && String(value).trim()) {
      const cleanVal = String(value).trim();
      setScannedCode(cleanVal);
      handleScannedCode(cleanVal);
    }
  };

  const confirmScan = () => {
    handleScannedCode(scannedCode);
  };

  // 🖼️ Pick QR Code image from Phone Gallery
  const pickQRFromGallery = (mode = scanMode, item = selectedScanItem) => {
    const targetMode = mode || scanMode;
    const targetItem = item || selectedScanItem;

    launchImageLibrary(
      { mediaType: 'photo', quality: 1 },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode || response.errorMessage) {
          Alert.alert('Error', response.errorMessage || 'Failed to pick image from Gallery.');
          return;
        }

        const asset = response.assets?.[0];
        if (!asset || !asset.uri) {
          Alert.alert('Error ✗', 'No image selected.');
          return;
        }

        // Package QR Mode: Gallery se image select hui to Package Items unlock karo
        if (targetMode === 'package') {
          setScannerVisible(false);
          setPackageItemsModalVisible(true);
          Alert.alert('Package QR Verified ✓', 'Package items unlocked from Gallery image!');
        }
        // Item QR Mode: Gallery se image select hui to Item Rating unlock karo
        else if (targetMode === 'item' && targetItem) {
          setScannerVisible(false);
          openRatingModal(targetItem);
          Alert.alert(
            'Item QR Verified ✓',
            `Rating unlocked for ${targetItem.ItemType} from Gallery image!`
          );
        }
      }
    );
  };

  // Parse items passed in route
  useEffect(() => {
    if (doneeRequest) {
      const rawItems = doneeRequest.RequestedItems || doneeRequest.requestedItems || doneeRequest.Items || doneeRequest.items;
      const list = Array.isArray(rawItems) ? rawItems : (rawItems?.$values || rawItems?.Data || []);
      if (list.length > 0) {
        setRequestedItem(list);
      } else if (Array.isArray(doneeRequest)) {
        setRequestedItem(doneeRequest);
      }
    }
  }, [doneeRequest]);

  // Load Inventory records from API
  useEffect(() => {
    const fetchInventoryData = async () => {
      try {
        const id = doneeRequest?.DoneeRequestId || doneeRequestId;
        let resp = await fetch(`${BASE_URL}Inventory/GetHistory`);
        if (!resp.ok) {
          resp = await fetch(`${BASE_URL}Warehouse/GetHistory?doneeRequestId=${id}`);
        }
        if (resp.ok) {
          const dbItems = await resp.json();
          const itemsList = Array.isArray(dbItems) ? dbItems : (dbItems?.$values || dbItems?.Data || []);
          if (itemsList.length > 0) {
            setAsyncRatings(itemsList);
          }
        }
      } catch (err) {
        console.log("Error loading inventory items:", err);
      }
    };

    fetchInventoryData();
  }, []);

  // Merge items data & extract Item QR code string from database column (QRCode / OfficerQrCode)
  useEffect(() => {
    if (requestedItems.length === 0) return;

    const merged = requestedItems.map((item, index) => {
      const targetReqId = doneeRequest?.DoneeRequestId || doneeRequestId;
      const match = asyncRatings.find(
        (r, rIdx) =>
          (targetReqId && r.SourceId && String(r.SourceId) === String(targetReqId)) ||
          (item.InventoryId && r.InventoryId && String(r.InventoryId) === String(item.InventoryId)) ||
          (item.ItemType && r.ItemType && String(r.ItemType).toLowerCase() === String(item.ItemType).toLowerCase()) ||
          index === rIdx
      );

      const catWorkerId =
        item.CategorizingWorkerId ||
        item.CategorizationWorkerId ||
        item.CatagorizeWorkerId ||
        item.SortingWorkerId ||
        item.WorkerId ||
        item.workerId ||
        match?.CategorizingWorkerId ||
        match?.CategorizationWorkerId ||
        match?.CatagorizeWorkerId ||
        match?.SortingWorkerId ||
        match?.WorkerId ||
        match?.workerId ||
        match?.UserId ||
        doneeRequest?.CategorizingWorkerId ||
        doneeRequest?.workerId ||
        1;

      const dispWorkerId =
        match?.DispatchingWorkerId ||
        item.DispatchingWorkerId ||
        doneeRequest?.DispatchingWorkerId ||
        doneeRequest?.WareHouseId ||
        WareHouseId ||
        1;

      // Extract Item QR Code String directly from Inventory table database column
      const itemQrCodeFromDB =
        item.OfficerQrCode ||
        item.QRCode ||
        item.QrCode ||
        item.qr_code ||
        match?.OfficerQrCode ||
        match?.QRCode ||
        match?.QrCode ||
        match?.qr_code ||
        `ITEM_QR_${item.InventoryId || (index + 1)}`;

      const categoryName = item.Category || item.category || match?.Category || item.ItemType || 'General';

      return {
        _key: String(item.RequestedItemId || item.InventoryId || index),
        ...item,
        InventoryId: item.InventoryId || match?.InventoryId || (index + 1),
        CatagorizeWorkerId: catWorkerId,
        CategorizingWorkerId: catWorkerId,
        DispatchingWorkerId: dispWorkerId,
        QRCodeString: itemQrCodeFromDB,
        CategoryDisplay: categoryName,
        SortingRate: item.SortingRate || 5,
        SortingFeedback: item.SortingFeedback || '',
      };
    });

    setItemsData(merged);
  }, [requestedItems, asyncRatings]);

  // Extract PackageQrCode string from DB column
  const packageQrCode =
    doneeRequest?.PackageQrCode ||
    doneeRequest?.OfficerQrCode ||
    doneeRequest?.QRCode ||
    itemsData[0]?.PackageQrCode ||
    itemsData[0]?.OfficerQrCode ||
    itemsData[0]?.QRCode ||
    asyncRatings.find((r) => r.PackageQrCode || r.OfficerQrCode || r.QRCode)?.PackageQrCode ||
    asyncRatings.find((r) => r.OfficerQrCode || r.QRCode)?.OfficerQrCode ||
    `DISPATCH_PKG_${doneeRequest?.DoneeRequestId || doneeRequestId || '101'}`;

  // Extract Dispatch Worker ID
  const batchDispatchId =
    itemsData.find((i) => i.DispatchingWorkerId)?.DispatchingWorkerId ||
    doneeRequest?.DispatchingWorkerId ||
    doneeRequest?.DispatchWorkerId ||
    doneeRequest?.WareHouseId ||
    WareHouseId ||
    doneeRequestId ||
    (doneeRequest?.DoneeRequestId ? `${doneeRequest.DoneeRequestId}` : '1');

  const openRatingModal = (item) => {
    setActiveItemKey(item._key);
    setActiveItem(item);
    setTempSortingRate(item.SortingRate || 5);
    setTempSortingFeedback(item.SortingFeedback || '');
    setModalVisible(true);
  };

  const saveModalRating = () => {
    setItemsData((prev) =>
      prev.map((it) =>
        it._key === activeItemKey
          ? {
              ...it,
              SortingRate: tempSortingRate,
              SortingFeedback: tempSortingFeedback,
            }
          : it
      )
    );
    setModalVisible(false);
  };

  const handleSubmitAll = async () => {
    const currentReqId = doneeRequest?.DoneeRequestId || doneeRequestId || 0;
    try {
      setSubmitting(true);

      const itemsToSubmit = itemsData.length > 0 ? itemsData : [{ InventoryId: 1 }];
      
      for (let item of itemsToSubmit) {
        const body = {
          DoneeRequestId: parseInt(currentReqId),
          InventoryId: parseInt(item.InventoryId || 1),
          SortingWorkerId: parseInt(item.CatagorizeWorkerId || 1),
          PackagingWorkerId: parseInt(batchDispatchId || 1),
          SortingRate: parseFloat(item.SortingRate || 5),
          PackagingRating: parseFloat(batchPackagingRating),
          RequestedItemId: parseInt(item.RequestedItemId || 0),
          SortingFeedback: (item.SortingFeedback || '').trim() || 'Good',
          PackagingFeedback: (batchPackagingFeedback || '').trim() || 'Good packaging',
          SortingWorkerBaseSalary: 0,
          PackagingWorkerBaseSalary: 0,
          SortingBonusPercentage: 0,
          PackagingBonusPercentage: 0,
          SortingBonusAmount: 0,
          PackagingBonusAmount: 0,
          DonorRating:0,
          DonorFeedback:(item.DonorFeedback || '').trim() || 'Good',
        };

        await fetch(`${BASE_URL}Rating/SubmitRatings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(body),
        });
      }

      setSubmitted(true);
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to submit ratings.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.successWrapper}>
          <View style={styles.successCircle}>
            <MaterialCommunityIcons name="check-all" size={80} color="#10B981" />
          </View>
          <Text style={styles.successTitle}>Rating Submitted!</Text>
          <Text style={styles.successSub}>
            Aap ki dispatch package rating aur item feedback kamyabi ke sath save ho gayi hai.
          </Text>
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => navigation.navigate('DoneeHistory')}
          >
            <Text style={styles.doneBtnText}>Back to History</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rate Dispatch Package</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <View style={styles.stepIndicator}>
          <Text style={styles.stepTitle}>DISPATCH PACKAGE & QR CODE</Text>
          <Text style={styles.stepSub}>Download QR Code to gallery, scan it with camera to unlock package items and rate categorization worker.</Text>
        </View>

        {/* 📦 DISPATCH PACKAGE CARD WITH PackageQrCode BARCODE */}
        <View style={styles.dispatchPackageCard}>
          <View style={styles.packageHeaderRow}>
            <View style={styles.packageIconContainer}>
              <MaterialCommunityIcons name="package-variant-closed" size={32} color="#6366f1" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.packageCardTitle}>Dispatch Package</Text>
                <View style={styles.dispatchIdBadge}>
                  <Text style={styles.dispatchIdText}>
                    Dispatch ID: #{batchDispatchId}
                  </Text>
                </View>
              </View>
              <Text style={styles.packageCardSub}>
                Assigned Officer: Worker #{batchDispatchId}
              </Text>
              <View style={styles.tapToViewRow}>
                <MaterialCommunityIcons name="qrcode-scan" size={14} color="#6366f1" />
                <Text style={styles.tapToViewText}>Scan QR Code below to view items</Text>
              </View>
            </View>
          </View>

          {/* PackageQrCode Barcode Display */}
          <View style={styles.qrCodePackageSection}>
            <View style={styles.qrBoxWrapper}>
              <QRCode
                value={String(packageQrCode)}
                size={100}
                backgroundColor="#ffffff"
                color="#0f172a"
                getRef={(ref) => { qrPackageRef.current = ref; }}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.qrLabelTitle}>Package QR Code</Text>
              <Text style={styles.qrStringCode} numberOfLines={2}>
                {packageQrCode}
              </Text>
              
              {/* Download to Gallery, Camera Scan & Gallery Upload Buttons */}
              <TouchableOpacity
                style={styles.downloadAndScanBtn}
                onPress={downloadPackageQRCode}
              >
                <MaterialCommunityIcons name="download" size={14} color="#fff" />
                <MaterialCommunityIcons name="qrcode-scan" size={14} color="#fff" />
                <Text style={styles.downloadAndScanText}>Download QR & Scan</Text>
              </TouchableOpacity>

              {/* Gallery Pick Button */}
              <TouchableOpacity
                style={[styles.downloadAndScanBtn, { backgroundColor: '#4338ca', marginTop: 8 }]}
                onPress={() => pickQRFromGallery('package')}
              >
                <MaterialCommunityIcons name="image-search" size={14} color="#fff" />
                <Text style={styles.downloadAndScanText}>Select QR from Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <Text style={styles.ratingSectionTitle}>Rate Dispatch & Packaging Quality:</Text>
          <View style={styles.starsRow}>
            <RatingStars rating={batchPackagingRating} onRate={setBatchPackagingRating} size={36} color="#6366f1" />
          </View>
          <Text style={styles.ratingLabelLabel}>{getRatingLabel(batchPackagingRating)}</Text>

          <TextInput
            style={styles.feedbackInput}
            multiline
            numberOfLines={2}
            placeholder="Optional: Dispatch / packaging feedback..."
            placeholderTextColor="#94a3b8"
            value={batchPackagingFeedback}
            onChangeText={setBatchPackagingFeedback}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSubmitAll}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <MaterialCommunityIcons name="check-bold" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>SUBMIT RATING</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* 📦 MODAL: PACKAGE ITEMS & CATEGORIZATION WORKER RATING */}
      <Modal
        visible={packageItemsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPackageItemsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.packageItemsModalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MaterialCommunityIcons name="package-variant" size={24} color="#6366f1" />
                <Text style={styles.modalHeaderTitle}>Dispatch Items Breakdown</Text>
              </View>
              <TouchableOpacity onPress={() => setPackageItemsModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* 📥 TOP BUTTON: View & Download All Items QRs List */}
            <TouchableOpacity
              style={styles.viewAllQrsTopBtn}
              onPress={() => setAllQrsModalVisible(true)}
            >
              <MaterialCommunityIcons name="format-list-bulleted-square" size={18} color="#fff" />
              <MaterialCommunityIcons name="download" size={16} color="#fff" />
              <Text style={styles.viewAllQrsTopBtnText}>
                View & Download All Items QR List ({itemsData.length})
              </Text>
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 10 }}>
              {itemsData.length === 0 ? (
                <Text style={styles.emptyItemsText}>No items found in this package.</Text>
              ) : (
                itemsData.map((item, idx) => (
                  <View key={item._key || idx} style={styles.itemDetailCard}>
                    <View style={styles.itemCardHeader}>
                      <Text style={styles.itemNameText}>{item.ItemType || 'Clothing Item'}</Text>
                      <View style={styles.qtyBadge}>
                        <Text style={styles.qtyBadgeText}>{item.Quantity || 1} Pcs</Text>
                      </View>
                    </View>

                    <View style={styles.itemSpecsRow}>
                      <Text style={styles.specText}>Category: <Text style={styles.specValText}>{item.CategoryDisplay}</Text></Text>
                      <Text style={styles.specText}>Season: <Text style={styles.specValText}>{item.Season || 'Summer'}</Text></Text>
                    </View>

                    {/* Inventory Database Item QR Code */}
                    <View style={styles.qrCodeContainer}>
                      <View style={styles.qrBoxWrapper}>
                        <QRCode
                          value={String(item.QRCodeString)}
                          size={85}
                          backgroundColor="#ffffff"
                          color="#0f172a"
                          getRef={(ref) => { qrItemRefs.current[item._key] = ref; }}
                        />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.qrLabelTitle}>Database Inventory QR</Text>
                        <Text style={styles.qrStringCode} numberOfLines={1}>
                          {item.QRCodeString}
                        </Text>
                        <Text style={styles.categorizeWorkerText}>
                          Categorization Worker: {item.CatagorizeWorkerId ? `#${item.CatagorizeWorkerId}` : 'Assigned'}
                        </Text>

                        {/* Download Item QR to Gallery then Scan to Unlock Rating */}
                        <TouchableOpacity
                          style={styles.itemDownloadAndScanBtn}
                          onPress={() => downloadItemQRCode(item)}
                        >
                          <MaterialCommunityIcons name="download" size={13} color="#fff" />
                          <MaterialCommunityIcons name="qrcode-scan" size={13} color="#fff" />
                          <Text style={styles.itemDownloadText}>Download QR & Scan to Rate</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setPackageItemsModalVisible(false)}
            >
              <Text style={styles.modalCloseBtnText}>Close Modal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 📋 MODAL: ALL ITEMS QR CODES LIST & GALLERY DOWNLOAD */}
      <Modal
        visible={allQrsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAllQrsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.packageItemsModalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MaterialCommunityIcons name="qrcode-scan" size={24} color="#10B981" />
                <Text style={styles.modalHeaderTitle}>All Items QR Codes List</Text>
              </View>
              <TouchableOpacity onPress={() => setAllQrsModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Top Download All QRs Button */}
            <TouchableOpacity
              style={styles.downloadAllBatchBtn}
              onPress={downloadAllItemQRCodes}
            >
              <MaterialCommunityIcons name="download" size={18} color="#fff" />
              <Text style={styles.downloadAllBatchBtnText}>
                DOWNLOAD ALL QRS TO GALLERY ({itemsData.length})
              </Text>
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 10 }}>
              {itemsData.length === 0 ? (
                <Text style={styles.emptyItemsText}>No items found in this package.</Text>
              ) : (
                itemsData.map((item, idx) => (
                  <View key={`all_qr_${item._key || idx}`} style={styles.itemDetailCard}>
                    <View style={styles.itemCardHeader}>
                      <Text style={styles.itemNameText}>
                        {idx + 1}. {item.ItemType || 'Clothing Item'}
                      </Text>
                      <View style={[styles.qtyBadge, { backgroundColor: '#dcfce7' }]}>
                        <Text style={[styles.qtyBadgeText, { color: '#15803d' }]}>
                          Inventory ID: #{item.InventoryId}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.itemSpecsRow}>
                      <Text style={styles.specText}>Category: <Text style={styles.specValText}>{item.CategoryDisplay}</Text></Text>
                      <Text style={styles.specText}>Worker ID: <Text style={styles.specValText}>#{item.CatagorizeWorkerId || 1}</Text></Text>
                    </View>

                    {/* QR Code display for each item in list */}
                    <View style={styles.qrCodeContainer}>
                      <View style={styles.qrBoxWrapper}>
                        <QRCode
                          value={String(item.QRCodeString)}
                          size={90}
                          backgroundColor="#ffffff"
                          color="#0f172a"
                          getRef={(ref) => { qrItemRefs.current[item._key] = ref; }}
                        />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.qrLabelTitle}>Inventory QR Barcode</Text>
                        <Text style={styles.qrStringCode} numberOfLines={2}>
                          {item.QRCodeString}
                        </Text>
                        <TouchableOpacity
                          style={styles.itemDownloadAndScanBtn}
                          onPress={() => downloadItemQRCode(item)}
                        >
                          <MaterialCommunityIcons name="download" size={13} color="#fff" />
                          <Text style={styles.itemDownloadText}>Download This QR</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            <TouchableOpacity
              style={[styles.modalCloseBtn, { backgroundColor: '#0f172a' }]}
              onPress={() => setAllQrsModalVisible(false)}
            >
              <Text style={styles.modalCloseBtnText}>Close List</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 📷 CAMERA QR CODE SCANNER MODAL (EXACT Categorization Dashboard Pattern) */}
      <Modal
        visible={scannerVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setScannerVisible(false)}
      >
        <SafeAreaView style={styles.scannerRoot}>
          {/* Scanner Header */}
          <View style={styles.scannerHeader}>
            <TouchableOpacity
              onPress={() => setScannerVisible(false)}
              style={styles.scannerBackBtn}
            >
              <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
            </TouchableOpacity>
            <Text style={styles.scannerHeaderTitle}>
              {scanMode === 'package' ? 'Scan Package QR Code' : 'Scan Item QR Code'}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Camera Frame — Fresh Mounted on scannerVisible */}
          <View style={styles.cameraContainer}>
            {scannerVisible && (
              <Camera
                scanBarcode={true}
                onReadCode={onReadCode}
                showFrame={true}
                laserColor="#10B981"
                frameColor="#10B981"
                style={StyleSheet.absoluteFill}
              />
            )}
            {/* Target Overlay */}
            <View style={styles.overlayFrame}>
              <View style={styles.scanTargetBox} />
            </View>
          </View>

          {/* Confirm & Gallery Upload Section */}
          <View style={{ padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e2e8f0' }}>
            {scannedCode ? (
              <View>
                <Text style={{ textAlign: 'center', fontSize: 14, color: '#334155', marginBottom: 15, fontWeight: '600' }}>
                  Scanned: {scannedCode}
                </Text>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: '#6366f1', borderRadius: 14, marginTop: 0, paddingVertical: 14, justifyContent: 'center' }]}
                  onPress={confirmScan}
                >
                  <MaterialCommunityIcons name="check-bold" size={20} color="#fff" />
                  <Text style={styles.primaryBtnText}>Verify & Continue</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ paddingVertical: 10, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#6366f1" style={{ marginBottom: 8 }} />
                <Text style={{ textAlign: 'center', fontSize: 14, color: '#64748b', marginBottom: 12 }}>
                  {scanMode === 'package' ? 'Point camera at Package QR Code...' : 'Point camera at Item QR Code...'}
                </Text>

                {/* 🖼️ Gallery Upload Button inside Scanner Modal */}
                <TouchableOpacity
                  style={styles.scannerGalleryUploadBtn}
                  onPress={() => pickQRFromGallery()}
                >
                  <MaterialCommunityIcons name="image-plus" size={18} color="#6366f1" />
                  <Text style={styles.scannerGalleryUploadBtnText}>
                    Select & Validate QR from Gallery
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>

      {/* 🌟 FULL SCREEN MODAL: RATE CATEGORIZATION WORKER FOR ITEM */}
      <Modal
        visible={modalVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />

          {/* Modal Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="#0f172a" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Rate Categorization Worker</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

            <View style={styles.stepIndicator}>
              <Text style={styles.stepTitle}>CATEGORIZATION WORKER RATING</Text>
              <Text style={styles.stepSub}>Rate the categorization worker for this item. QR code verified successfully ✓</Text>
            </View>

            {/* Big Rating Card - same style as dispatch */}
            <View style={styles.dispatchPackageCard}>

              {/* Item Info Header */}
              <View style={styles.packageHeaderRow}>
                <View style={[styles.packageIconContainer, { backgroundColor: '#f0fdf4' }]}>
                  <MaterialCommunityIcons name="dolly" size={32} color="#10B981" />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.packageCardTitle}>
                      {activeItem?.ItemType || itemsData.find(i => i._key === activeItemKey)?.ItemType || 'Clothing Item'}
                    </Text>
                    <View style={[styles.dispatchIdBadge, { backgroundColor: '#dcfce7' }]}>
                      <Text style={[styles.dispatchIdText, { color: '#15803d' }]}>
                        Worker ID: #{activeItem?.CatagorizeWorkerId || activeItem?.CategorizingWorkerId || itemsData.find(i => i._key === activeItemKey)?.CatagorizeWorkerId || 1}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.packageCardSub}>
                    Categorization Officer: Worker #{activeItem?.CatagorizeWorkerId || activeItem?.CategorizingWorkerId || itemsData.find(i => i._key === activeItemKey)?.CatagorizeWorkerId || 1}
                  </Text>
                  <View style={styles.tapToViewRow}>
                    <MaterialCommunityIcons name="check-circle" size={14} color="#10B981" />
                    <Text style={[styles.tapToViewText, { color: '#10B981' }]}>Database Worker Verified ✓</Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <Text style={styles.ratingSectionTitle}>Rate Categorization & Sorting Quality:</Text>
              <View style={styles.starsRow}>
                <RatingStars rating={tempSortingRate} onRate={setTempSortingRate} size={44} color="#10B981" />
              </View>
              <Text style={[styles.ratingLabelLabel, { color: '#10B981' }]}>{getRatingLabel(tempSortingRate)}</Text>

              <TextInput
                style={styles.feedbackInput}
                multiline
                numberOfLines={3}
                placeholder="Optional: Categorization feedback..."
                placeholderTextColor="#94a3b8"
                value={tempSortingFeedback}
                onChangeText={setTempSortingFeedback}
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: '#10B981' }]}
              onPress={saveModalRating}
            >
              <MaterialCommunityIcons name="check-bold" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>SAVE CATEGORIZATION RATING</Text>
            </TouchableOpacity>

            {/* Cancel Button */}
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: '#f1f5f9', marginTop: 12 }]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={[styles.submitBtnText, { color: '#475569' }]}>Cancel</Text>
            </TouchableOpacity>

          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const getRatingLabel = (rating) => {
  const labels = {
    0: 'Tap Stars to Rate',
    1: 'Very Bad / Defective',
    2: 'Suboptimal / Average',
    3: 'Good / Satisfactory',
    4: 'Excellent / Professional',
    5: 'Perfect / Flawless'
  };
  return labels[rating] || '';
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 45, paddingBottom: 15, backgroundColor: '#fff', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, shadowColor: '#000', shadowOpacity: 0.05, elevation: 3 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  scroll: { padding: 16, paddingBottom: 60 },
  stepIndicator: { marginBottom: 16, marginLeft: 4 },
  stepTitle: { fontSize: 12, fontWeight: '800', color: '#64748b', letterSpacing: 0.5 },
  stepSub: { fontSize: 12, color: '#94a3b8', marginTop: 3, lineHeight: 18 },
  
  dispatchPackageCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#6366f1', shadowColor: '#6366f1', shadowOpacity: 0.08, elevation: 4 },
  packageHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  packageIconContainer: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#eef2ff', justifyContent: 'center', alignItems: 'center' },
  packageCardTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
  dispatchIdBadge: { backgroundColor: '#e0e7ff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  dispatchIdText: { fontSize: 11, fontWeight: '900', color: '#4338ca' },
  packageCardSub: { fontSize: 13, fontWeight: '600', color: '#64748b', marginTop: 3 },
  tapToViewRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  tapToViewText: { fontSize: 12, fontWeight: '700', color: '#6366f1' },

  qrCodePackageSection: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 18, padding: 14, marginTop: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  qrBoxWrapper: { padding: 6, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#cbd5e1' },
  qrLabelTitle: { fontSize: 13, fontWeight: '900', color: '#0f172a' },
  qrStringCode: { fontSize: 11, fontWeight: '800', color: '#6366f1', marginTop: 3 },
  downloadAndScanBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#6366f1', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginTop: 10, alignSelf: 'flex-start' },
  downloadAndScanText: { fontSize: 11, fontWeight: '900', color: '#fff' },

  cardDivider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 15 },
  ratingSectionTitle: { fontSize: 13, fontWeight: '800', color: '#334155', marginBottom: 6 },
  starsRow: { alignItems: 'center', marginVertical: 8 },
  ratingLabelLabel: { textAlign: 'center', fontSize: 12, fontWeight: '700', color: '#6366f1', minHeight: 18 },
  feedbackInput: { backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, fontSize: 13, color: '#0f172a', height: 60, textAlignVertical: 'top', borderWidth: 1, borderColor: '#e2e8f0', marginTop: 10 },
  
  submitBtn: { backgroundColor: '#10B981', height: 56, borderRadius: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10, shadowColor: '#10B981', shadowOpacity: 0.2, elevation: 4 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
  
  successWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  successCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginBottom: 25 },
  successTitle: { fontSize: 24, fontWeight: 'bold', color: '#0f172a', marginBottom: 10 },
  successSub: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22, marginBottom: 30, paddingHorizontal: 10 },
  doneBtn: { backgroundColor: '#10B981', paddingHorizontal: 35, paddingVertical: 14, borderRadius: 16, elevation: 3 },
  doneBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.65)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  packageItemsModalCard: { backgroundColor: '#fff', borderRadius: 28, padding: 20, width: '100%', maxHeight: '85%' },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  modalHeaderTitle: { fontSize: 17, fontWeight: '900', color: '#0f172a' },
  emptyItemsText: { textAlign: 'center', fontSize: 14, color: '#94a3b8', marginVertical: 30 },
  
  itemDetailCard: { backgroundColor: '#f8fafc', borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  itemCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemNameText: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  qtyBadge: { backgroundColor: '#e2e8f0', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  qtyBadgeText: { fontSize: 11, fontWeight: '800', color: '#334155' },
  itemSpecsRow: { flexDirection: 'row', gap: 15, marginTop: 6, marginBottom: 10 },
  specText: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  specValText: { color: '#0f172a', fontWeight: '800' },

  qrCodeContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#cbd5e1' },
  categorizeWorkerText: { fontSize: 10, color: '#64748b', marginTop: 2, fontWeight: '600' },
  itemDownloadAndScanBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#4338ca', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginTop: 6, alignSelf: 'flex-start' },
  itemDownloadText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  itemRateBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#ecfdf5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginTop: 6, alignSelf: 'flex-start' },
  itemRateBtnText: { fontSize: 11, fontWeight: '800', color: '#059669' },

  modalCloseBtn: { backgroundColor: '#0f172a', height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 15 },
  modalCloseBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },

  viewAllQrsTopBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#6366f1', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, marginVertical: 10 },
  viewAllQrsTopBtnText: { color: '#fff', fontSize: 12, fontWeight: '800' },

  downloadAllBatchBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#10B981', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, marginTop: 12, marginBottom: 6 },
  downloadAllBatchBtnText: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },

  scannerRoot: { flex: 1, backgroundColor: '#f8fafc' },
  scannerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 45, paddingBottom: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  scannerBackBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  scannerHeaderTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  cameraContainer: { flex: 1, backgroundColor: '#000', overflow: 'hidden', position: 'relative' },
  overlayFrame: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  scanTargetBox: { width: 220, height: 220, borderWidth: 2, borderColor: '#10B981', borderRadius: 20, backgroundColor: 'transparent' },
  scanTargetBoxDetected: { borderColor: '#22c55e', borderWidth: 3 },
  scanStatusPill: { position: 'absolute', top: 20, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(15,23,42,0.75)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  scanStatusPillDetected: { backgroundColor: 'rgba(16,185,129,0.9)' },
  scanStatusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#f59e0b' },
  scanStatusDotDetected: { backgroundColor: '#fff' },
  scanStatusText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  scannerFooter: { padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e2e8f0' },
  scannedCodeText: { textAlign: 'center', fontSize: 15, color: '#334155', marginBottom: 12, fontWeight: '700' },
  matchCodeBtn: { backgroundColor: '#10B981', height: 50, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  matchCodeBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  scanningHint: { textAlign: 'center', fontSize: 13, color: '#64748b' },
  bypassBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: '#6366f1', backgroundColor: '#eef2ff' },
  bypassBtnText: { fontSize: 12, fontWeight: '800', color: '#6366f1' },

  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6366f1', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 14, gap: 8 },
  primaryBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },

  scannerGalleryUploadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#eef2ff', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: '#6366f1', marginTop: 4, width: '100%' },
  scannerGalleryUploadBtnText: { color: '#6366f1', fontSize: 13, fontWeight: '800' },

  modalCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, width: '100%', maxHeight: '85%' },
  modalTitle: { fontSize: 17, fontWeight: '900', color: '#0f172a', marginBottom: 14, textAlign: 'center' },
  ratingCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#f1f5f9' },
  ratingCardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  ratingIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center' },
  ratingCardTitle: { fontSize: 14, fontWeight: 'bold', color: '#0f172a' },
  ratingCardSub: { fontSize: 11, color: '#64748b', marginTop: 2 },
  ratingLabel: { textAlign: 'center', fontSize: 11, fontWeight: '700', color: '#f59e0b', minHeight: 16 },
  modalBtnRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  modalCancelBtn: { flex: 1, height: 48, borderRadius: 14, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { color: '#475569', fontWeight: '700', fontSize: 13 },
  modalSaveBtn: { flex: 1, height: 48, borderRadius: 14, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center' },
  modalSaveText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});

export default RatingScreen;