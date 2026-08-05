import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Alert,
  ActivityIndicator,
  StatusBar,
  Modal,
  FlatList,
  Platform,
  PermissionsAndroid,
  KeyboardAvoidingView,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import QRCode from 'react-native-qrcode-svg';
import ViewShot from 'react-native-view-shot';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { Camera } from 'react-native-camera-kit';

import APIbase from '../../APIbase';
// ─── Constants ────────────────────────────────────────────────────────────────

const API_BASE = `${APIbase.BASE_URL}/api`;

const { width, height } = Dimensions.get('window');

// ─── Catagorization_Dashboard ─────────────────────────────────────────────────

const Catagorization_Dashboard = (route) => {
    const { sourceId,  InventoryId } = route?.params || {};
  const navigation = useNavigation();
  const viewShotRef = useRef(null);

  // ── Navigation / UI state ──
  const [step, setStep] = useState(0); // Starts with Officer Verification (Step 0)
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showItemTypePicker, setShowItemTypePicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isOtherItem, setIsOtherItem] = useState(false);
   const [requestedItems, setRequestedItem] = useState([]);
    const [asyncRatings, setAsyncRatings] = useState([]);

  // ── QR Modal states ──
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [qrCodeDonor , setqrCodeDonor]= useState(false);
  const [savedItemsForQr, setSavedItemsForQr] = useState([]);
  const [currentQrIndex, setCurrentQrIndex] = useState(0);
  const [firstOrLast , setFirstOrLase] = useState(0);

  // ── Warehouse / Auth ──
  const [warehouseId, setWarehouseId] = useState(null);
  const [userObj, setUserObj] = useState(null);
  const [DonorObj , setDonorObj] = useState(null);
  const [isOfficerVerified, setIsOfficerVerified] = useState(false);
  const [isScanningOfficer, setIsScanningOfficer] = useState(false);
  const [scannedOfficerQr, setScannedOfficerQr] = useState('');
  const [scannedOfficerCode, setScannedOfficerCode] = useState('');
  const [scannedDonorCode , setscannedDonorCode] = useState('');
  const [ScannedDonorQR, setscannedDonorQR] = useState('');
  const [DonorRating ,setDonorRating ] = useState(0);
  const isProcessingOfficerScan = useRef(false);
  const officerQrShotRef = useRef(null);

  // ── Donor requests (Step 1) ──
  const [donorRequests, setDonorRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState('');
  const [DonorQRVerify , setDonorQRVerify] = useState(false);

  // ── Batch (Step 2) ──
  const [itemList, setItemList] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const qrPackageRef = useRef(null);
    const qrItemRefs = useRef({});
  

  // ── Current item form ──
  const [currentItem, setCurrentItem] = useState({
    name: '',
    category: 'Men',
    size: 'M',
    season: 'All-season',
    condition: 'Wearable',
    color: 'White',
    quantity: 1,
    images: [],       // array of { uri, file } objects
  });

  // ─── Static options ───────────────────────────────────────────────────────

  const itemTypes = [
    'Shirt', 'T-Shirt', 'Pants', 'Jeans', 'Jacket',
    'Sweater', 'Dress', 'Skirt', 'Shoes', 'Other',
  ];

  const colors = [
    { name: 'White',  hex: '#FFFFFF' },
    { name: 'Black',  hex: '#000000' },
    { name: 'Red',    hex: '#EF4444' },
    { name: 'Blue',   hex: '#3B82F6' },
    { name: 'Green',  hex: '#10B981' },
    { name: 'Yellow', hex: '#F59E0B' },
    { name: 'Grey',   hex: '#64748B' },
    { name: 'Navy',   hex: '#1E3A8A' },
  ];

  const conditionConfig = [
    { val: 'Wearable',     icon: 'check-decagram',  color: '#10b981', label: 'Good'   },
    // { val: 'Needs Wash',   icon: 'washing-machine', color: '#3b82f6', label: 'Wash'   },
    { val: 'Needs Repair', icon: 'wrench',          color: '#f59e0b', label: 'Repair' },
    { val: 'Not Wearable', icon: 'alert-decagram',  color: '#ef4444', label: 'Reject' },
  ];

  // ─── Load warehouseId from AsyncStorage ──────────────────────────────────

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
          setUserObj(user);
          setDonorObj(user);
        }
      } catch (error) {
        console.log('AsyncStorage Error:', error);
      }
    };
    loadWarehouseId();
  }, []);

  // ─── API: Fetch donor requests by warehouse ───────────────────────────────

  const getDonorRequestsByWarehouse = async (whId) => {
    if (!whId) throw new Error('Warehouse ID not found');

    const response = await fetch(
      `${API_BASE}/Donor/GetDonorRequestsByWarehouse?warehouseId=${whId}`
    );
    console.log('Donor Request API Response:', response);

    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

    const data = await response.json();
    console.log('Parsed Donor Requests:', data);
    return data;
  };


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
    
    
          // Extract Item QR Code String directly from Inventory table database column
          const itemQrCodeFromDB =
            item.QRConorCode ||
            item.QRConorCode ||
            item.QRConorCode ||
            item.QRConorCode ||
            match?.QRConorCode ||
            match?.QRConorCode ||
            match?.QRConorCode ||
            match?.QRConorCode ||
            `Donor_QR_${item.sourceId || (index + 1)}`;
    
          const categoryName = item.Category || item.category || match?.Category || item.ItemType || 'General';
    
          return {
            _key: String(item.sourceId || item.sourceId || index),
            ...item,
            InventoryId: item.InventoryId || match?.InventoryId || (index + 1),
            CatagorizeWorkerId: catWorkerId,
            CategorizingWorkerId: catWorkerId,
            DispatchingWorkerId: dispWorkerId,
            QRCodeString: itemQrCodeFromDB,
            SortingRate: item.SortingRate || 5,
            SortingFeedback: item.SortingFeedback || '',
          };
        });
    
        setItemsData(merged);
      }, [requestedItems, asyncRatings]);

       useEffect(() => {
          if (sourceId) {
            const rawItems = doneeRequest.RequestedItems || doneeRequest.requestedItems || doneeRequest.Items || doneeRequest.items;
            const list = Array.isArray(rawItems) ? rawItems : (rawItems?.$values || rawItems?.Data || []);
            if (list.length > 0) {
              setRequestedItem(list);
            } else if (Array.isArray(sourceId)) {
              setRequestedItem(sourceId);
            }
          }
        }, [sourceId]);

  // Fetch whenever warehouseId becomes available
  useEffect(() => {

    const fetchRequests = async () => {
      setRequestsLoading(true);
      setRequestsError('');
      try {
        if (!warehouseId) {
          setRequestsError('No warehouse assigned to this account.');
          return;
        }
        const data = await getDonorRequestsByWarehouse(warehouseId);
        setDonorRequests(Array.isArray(data) ? data : []);
      } catch (e) {
        console.log('Fetch Donor Requests Error:', e);
        setRequestsError(e.message || 'Failed to fetch donor requests');
      } finally {
        setRequestsLoading(false);
      }
    };

    fetchRequests();
    TestFuntion();
  }, [warehouseId]);

  // ─── API: Save categorized batch ─────────────────────────────────────────

//   const saveCategorizedBatch = async (formData) => {
//     const response = await fetch(`${API_BASE}/Donor/SaveCategorizedBatch`, {
//       method: 'POST',
//       body: formData,
//       headers: { Accept: 'application/json' },
//     });

//     // const data = await response.json();

//     const text = await response.text();

// console.log('Response Status:', response.status);
// console.log('Response Body:', text);

// let data;

// try {
//   data = JSON.parse(text);
// } catch (err) {
//   throw new Error(
//     `Server returned non-JSON response. Status: ${response.status}`
//   );
// }
//     console.log('Save Batch API Response:', data);

//     if (!response.ok) {
//       throw new Error(data?.message || 'Failed to save categorized batch');
//     }
//     return data;
//   };


const saveCategorizedBatch = async (formData) => {
  const response = await fetch(`${API_BASE}/Donor/SaveCategorizedBatch`, {
    method: 'POST',
    body: formData,
    headers: { Accept: 'application/json' },
  });

  const text = await response.text();

  console.log('Response Status:', response.status);
  console.log('Response Body:', text);

  let data;

  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new Error(
      `Server returned non-JSON response. Status: ${response.status}`
    );
  }

  console.log('Save Batch API Response:', data);

  if (!response.ok) {
    // API error responses aa saktay hain 3 shapes mein:
    // 1) plain string  → "Invalid SourceId."
    // 2) { Message: "..." }  → CreateErrorResponse (capital M)
    // 3) { message: "..." }  → custom object (lowercase m)
    let errorMessage = 'Failed to save categorized batch';

    if (typeof data === 'string') {
      errorMessage = data;
    } else if (data?.message) {
      errorMessage = data.message;
    } else if (data?.Message) {
      errorMessage = data.Message;
    } else if (data?.ExceptionMessage) {
      // ASP.NET Web API ExceptionMessage bhi include kar sakta hai
      errorMessage = data.ExceptionMessage;
    }

    throw new Error(errorMessage);
  }

  return data;
};

  // ─── Filtered donor requests ──────────────────────────────────────────────

  const filteredRequests = useMemo(
    () =>
      donorRequests.filter(
        (d) =>
          searchQuery === '' ||
          String(d.DonorRequestId ?? d.Id ?? '').includes(searchQuery) ||
          (d.DonorName ?? '').toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [donorRequests, searchQuery],
  );

  // ─── Image picker ─────────────────────────────────────────────────────────

  const handleImagePick = async (type) => {
    const options = { mediaType: 'photo', quality: 0.7, selectionLimit: 5 };

    const launcher = type === 'camera'
      ? launchCamera
      : launchImageLibrary;

    launcher(options, (result) => {
      if (result.didCancel || result.errorCode) return;
      if (result.assets) {
        const newImages = result.assets.map((asset) => ({
          uri: asset.uri,
          file: asset,
        }));
        setCurrentItem((prev) => ({
          ...prev,
          images: [...prev.images, ...newImages].slice(0, 5),
        }));
      }
    });
  };

  const removeImage = (index) => {
    setCurrentItem((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // ─── Quantity ─────────────────────────────────────────────────────────────

  const updateQuantity = (val) => {
    setCurrentItem((prev) => ({
      ...prev,
      quantity: Math.max(1, prev.quantity + val),
    }));
  };

  // ─── Add item to local batch ──────────────────────────────────────────────

  const addItemToBatch = () => {
    if (!currentItem.name.trim()) {
      Alert.alert('Incomplete Form', 'Please specify the item type.');
      return;
    }
    setItemList((prev) => [...prev, { ...currentItem, _id: Date.now() }]);
    setCurrentItem((prev) => ({
      ...prev,
      name: '',
      quantity: 1,
      images: [],
    }));
    setIsOtherItem(false);
  };


   const TestFuntion = async () => {
    const userData = await AsyncStorage.getItem('Inventory');
    if (!userData) return;
    const user = JSON.parse(userData);
    console.log('Raw user data from AsyncStorage:', user);

    }
  // ─── Finalize batch → POST to API ────────────────────────────────────────

  // const downloadQrCode = async () => {
  //   try {
  //     if (!viewShotRef.current) return;
  //     const uri = await viewShotRef.current.capture();
  //     await CameraRoll.saveAsset(uri, { type: 'photo' });
  //     Alert.alert('Saved!', 'QR Code image saved to your gallery successfully.');
  //   } catch (error) {
  //     console.log('Download QR Error:', error);
  //     Alert.alert('Error', 'Failed to save QR Code image to gallery.');
  //   }
  // };

  const closeQrModalAndReset = () => {
    setQrModalVisible(false);
    setqrCodeDonor(false);
    setSavedItemsForQr([]);
    
    // Reset
    setStep(1);
    setItemList([]);
    setSelectedRequest(null);
    setSaveError('');

    if (warehouseId) {
      getDonorRequestsByWarehouse(warehouseId)
        .then((d) => setDonorRequests(Array.isArray(d) ? d : []))
        .catch(() => {});
    }
  };

  // const finalizeBatch = async () => {


  // const userData = await AsyncStorage.getItem('user');
  // const user = JSON.parse(userData);
  // console.log("🔍 USER OBJECT FROM STORAGE:", user.WarehouseId,user.UserId);
  //   if (!itemList.length || !selectedRequest) return;
  //   setSaving(true);
  //   setSaveError('');

  //   try {
  //     const fd = new FormData();
  //     fd.append('SourceType', 'DONOR');
  //     fd.append(
  //       'SourceId',
  //       String(selectedRequest.DonorRequestId ?? selectedRequest.Id),
  //     );
  //     fd.append('WarehouseId',user.WarehouseId);
  //     fd.append('workerId',user.UserId);
  //     fd.append('OfficerQrCode', scannedOfficerQr);

  //     itemList.forEach((item, idx) => {
  //       fd.append(`Items[${idx}].ItemType`, item.name);
  //       fd.append(`Items[${idx}].Category`, item.category);
  //       fd.append(`Items[${idx}].Size`, item.size);
  //       fd.append(`Items[${idx}].Season`, item.season);
  //       fd.append(`Items[${idx}].Condition`, item.condition);
  //       fd.append(`Items[${idx}].HasImage`, item.images?.length > 0 ? 'true' : 'false');

  //       // Attach first image per item (same pattern as Inventory.js)
  //       if (item.images?.length > 0) {
  //         const firstImg = item.images[0];
  //         const uri = firstImg.uri ?? firstImg;
  //         const name = uri.split('/').pop();
  //         fd.append(`ItemImages_${idx}`, { uri, name, type: 'image/jpeg' });
  //       }
  //     });

  //     const data = await saveCategorizedBatch(fd);

  //     // Fetch history to match generated InventoryIds
  //     let itemsWithIds = [];
  //     try {
  //       const historyResponse = await fetch(`${API_BASE}/Inventory/GetHistory`);
  //       if (historyResponse.ok) {
  //         const historyData = await historyResponse.json();
  //         const sourceId = selectedRequest.DonorRequestId ?? selectedRequest.Id;
          
  //         const filtered = historyData
  //           .filter(item => String(item.SourceId) === String(sourceId) && item.SourceType === 'DONOR')
  //           .sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
          
  //         itemsWithIds = filtered.slice(0, data.count || itemList.length).map(item => ({
  //           ...item,
  //           OfficerQrCode: item.OfficerQrCode || scannedOfficerQr,
  //         }));
  //       }
  //     } catch (err) {
  //       console.log("Failed to fetch history, using fallback", err);
  //     }

  //     if (itemsWithIds.length === 0) {
  //       const sourceId = selectedRequest.DonorRequestId ?? selectedRequest.Id;
  //       itemsWithIds = itemList.map((item, idx) => ({
  //         InventoryId: `${sourceId}-${idx}`,
  //         OfficerQrCode: scannedOfficerQr,
  //         ItemType: item.name,
  //         Category: item.category,
  //         Size: item.size,
  //         Season: item.season,
  //         Condition: item.condition
  //       }));
  //     }

  //     setSavedItemsForQr(itemsWithIds);
  //     setCurrentQrIndex(0);
  //     setQrModalVisible(true);

  //     const totalCount = itemList.reduce((s, i) => s + (i.quantity || 1), 0);
  //     Alert.alert(
  //       'Batch Saved ✓',
  //       `${itemList.length} item type(s) saved successfully.\nTotal quantity: ${totalCount}`,
  //       [{ text: 'OK' }],
  //     );

  //   } catch (e) {
  //     console.log('Save Error:', e);
  //     setSaveError(e.message || 'Failed to save batch');
  //   } finally {
  //     setSaving(false);
  //   }
  // };

  // ─── Logout ───────────────────────────────────────────────────────────────

  const finalizeBatch = async () => {
  const userData = await AsyncStorage.getItem('user');
  const user = JSON.parse(userData);
  console.log("🔍 USER OBJECT FROM STORAGE:", user.WarehouseId, user.UserId);

  if (!itemList.length || !selectedRequest) return;
  setSaving(true);
  setSaveError('');

  try {
    const fd = new FormData();
    fd.append('SourceType', 'DONOR');
    fd.append(
      'SourceId',
      String(selectedRequest.DonorRequestId ?? selectedRequest.Id),
    );
    fd.append('WarehouseId', String(user.WarehouseId));
    fd.append('workerId', String(user.UserId));
    fd.append('OfficerQrCode', scannedOfficerQr);
    fd.append('QRConorCode' , ScannedDonorQR);
    fd.append('DonorRating' , DonorRating );

    itemList.forEach((item, idx) => {
      fd.append(`Items[${idx}].ItemType`, item.name);
      fd.append(`Items[${idx}].Category`, item.category);
      fd.append(`Items[${idx}].Size`, item.size);
      fd.append(`Items[${idx}].Season`, item.season);
      fd.append(`Items[${idx}].Condition`, item.condition);
      fd.append(`Items[${idx}].HasImage`, item.images?.length > 0 ? 'true' : 'false');

      if (item.images?.length > 0) {
        const firstImg = item.images[0];
        const uri = firstImg.uri ?? firstImg;
        const name = uri.split('/').pop();
        fd.append(`ItemImages_${idx}`, { uri, name, type: 'image/jpeg' });
      }
    });

    const data = await saveCategorizedBatch(fd);

    // Backend ab InventoryId + QRCode direct return karta hai,
    // items[] ke order mein (idx-wise), itemList ke order se match karta hai
    let itemsWithIds = [];

    if (Array.isArray(data?.items) && data.items.length > 0) {
      itemsWithIds = itemList.map((item, idx) => ({
        InventoryId: data.items[idx]?.InventoryId,
        QRCode: data.items[idx]?.QRCode,
        OfficerQrCode: scannedOfficerQr,
        QRConorCode: ScannedDonorQR,
        ItemType: item.name,
        Category: item.category,
        Size: item.size,
        Season: item.season,
        Condition: item.condition,
      }));
    } else {
      // Fallback agar backend items[] na bheje (purana response format)
      const sourceId = selectedRequest.DonorRequestId ?? selectedRequest.Id;
      itemsWithIds = itemList.map((item, idx) => ({
        InventoryId: `${sourceId}-${idx}`,
        OfficerQrCode: scannedOfficerQr,
        QRConorCode: ScannedDonorQR,
        ItemType: item.name,
        Category: item.category,
        Size: item.size,
        Season: item.season,
        Condition: item.condition,
      }));
    }

    setSavedItemsForQr(itemsWithIds);
    setCurrentQrIndex(0);
    setFirstOrLase(0);
    setqrCodeDonor(true);

    const totalCount = itemList.reduce((s, i) => s + (i.quantity || 1), 0);
    Alert.alert(
      'Batch Saved ✓',
      `${itemList.length} item type(s) saved successfully.\nTotal quantity: ${totalCount}`,
      [{ text: 'OK' }],
    );

  } catch (e) {
    console.log('Save Error:', e);
    setSaveError(e.message || 'Failed to save batch');
  } finally {
    setSaving(false);
  }
};
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: () => {
          setIsOfficerVerified(false);
          setDonorQRVerify(false);
          setscannedDonorQR('');
          setScannedOfficerQr('');
          navigation.replace('LoginScreen');
        },
        style: 'destructive',
      },
    ]);
  };

  // ─── Reusable Picker Modal ────────────────────────────────────────────────

  const PickerModal = ({ visible, data, onSelect, onClose, title }) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.pickerModalContent}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialCommunityIcons name="close" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={data}
            keyExtractor={(item) => (typeof item === 'string' ? item : item.name)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => { onSelect(item); onClose(); }}
              >
                {typeof item !== 'string' && (
                  <View style={[styles.colorDot, { backgroundColor: item.hex }]} />
                )}
                <Text style={styles.pickerItemText}>
                  {typeof item === 'string' ? item : item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  // ─── Step 1: Select Donation Request ─────────────────────────────────────

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      {/* Search */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={22} color="#6366f1" />
          <TextInput
            placeholder="Search by ID or donor name…"
            placeholderTextColor="#94a3b8"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Incoming Requests</Text>
        {!requestsLoading && (
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{filteredRequests.length}</Text>
          </View>
        )}
      </View>

      {/* States */}
      {requestsLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.stateText}>Loading pending requests…</Text>
        </View>
      ) : requestsError ? (
        <View style={styles.errorState}>
          <MaterialCommunityIcons name="alert-circle-outline" size={40} color="#ef4444" />
          <Text style={styles.errorStateText}>{requestsError}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => {
              if (warehouseId) {
                setRequestsLoading(true);
                setRequestsError('');
                getDonorRequestsByWarehouse(warehouseId)
                  .then((d) => setDonorRequests(Array.isArray(d) ? d : []))
                  .catch((e) => setRequestsError(e.message))
                  .finally(() => setRequestsLoading(false));
              }
            }}
          >
            <Text style={styles.retryBtnText}>↻  Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredRequests.length === 0 ? (
        <View style={styles.centerState}>
          <MaterialCommunityIcons name="package-variant" size={48} color="#cbd5e1" />
          <Text style={styles.stateText}>No pending donations found</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {filteredRequests.map((req) => {
            const id = req.DonorRequestId ?? req.Id;
            return (
              <TouchableOpacity
                key={String(id)}
                style={styles.reqCard}
                onPress={() => { setSelectedRequest(req); setStep(2); }}
                activeOpacity={0.7}
              >
                <View style={styles.reqCardLeft}>
                  <View style={styles.reqIconBox}>
                    <MaterialCommunityIcons name="account-heart" size={24} color="#6366f1" />
                  </View>
                  <View style={styles.reqInfo}>
                    <Text style={styles.reqIdText}>Request #{id}</Text>
                    {req.DonorName ? (
                      <Text style={styles.reqRequester}>{req.DonorName}</Text>
                    ) : null}
                    {req.Description ? (
                      <Text style={styles.reqDesc} numberOfLines={1}>{req.Description}</Text>
                    ) : null}
                    {req.CreatedAt ? (
                      <Text style={styles.reqMetaText}>
                        {new Date(req.CreatedAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </Text>
                    ) : null}
                  </View>
                </View>
                <View style={styles.reqRight}>
                  <View style={styles.readyBadge}>
                    <Text style={styles.readyBadgeText}>READY</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );

  // ─── Step 2: Categorization Form ─────────────────────────────────────────

  const renderStep2 = () => (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.stepContent}>
        {/* Back nav */}
        <View style={styles.formNav}>
          <TouchableOpacity onPress={() => setStep(1)} style={styles.backCircle}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
          </TouchableOpacity>
          <View style={styles.formNavText}>
            <Text style={styles.formNavTitle}>Categorization Form</Text>
            <Text style={styles.formNavSubtitle}>
              Request #{selectedRequest?.DonorRequestId ?? selectedRequest?.Id}
              {selectedRequest?.DonorName ? `  ·  ${selectedRequest.DonorName}` : ''}
            </Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>

          {/* ── Item Type ── */}
          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabelRow}>
              <MaterialCommunityIcons name="tag-outline" size={16} color="#6366f1" />
              <Text style={styles.fieldLabel}>Item Type *</Text>
            </View>
            <TouchableOpacity
              style={styles.dropdownTrigger}
              onPress={() => setShowItemTypePicker(true)}
            >
              <Text style={[styles.dropdownValue, !currentItem.name && { color: '#94a3b8' }]}>
                {currentItem.name || 'Select Item Type'}
              </Text>
              <MaterialCommunityIcons name="chevron-down" size={20} color="#6366f1" />
            </TouchableOpacity>
            {isOtherItem && (
              <View style={[styles.inputHighlight, { marginTop: 10 }]}>
                <TextInput
                  placeholder="Enter item name…"
                  placeholderTextColor="#94a3b8"
                  style={styles.mainInput}
                  value={currentItem.name === 'Other' ? '' : currentItem.name}
                  onChangeText={(val) => setCurrentItem({ ...currentItem, name: val })}
                />
              </View>
            )}
          </View>

          {/* ── Category / Size / Season ── */}
          <View style={styles.threeColRow}>
            {[
              { label: 'CATEGORY', key: 'category', opts: ['Men', 'Women', 'Kids', 'Infant'] },
              { label: 'SIZE',     key: 'size',     opts: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
              { label: 'SEASON',   key: 'season',   opts: ['Summer', 'Winter', 'All-season'] },
            ].map((f) => (
              <View key={f.key} style={styles.threeColItem}>
                <Text style={styles.specLabel}>{f.label}</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginTop: 6 }}
                >
                  {f.opts.map((o) => (
                    <TouchableOpacity
                      key={o}
                      style={[
                        styles.chipBtn,
                        currentItem[f.key] === o && styles.chipBtnActive,
                      ]}
                      onPress={() => setCurrentItem({ ...currentItem, [f.key]: o })}
                    >
                      <Text
                        style={[
                          styles.chipBtnText,
                          currentItem[f.key] === o && styles.chipBtnTextActive,
                        ]}
                      >
                        {o}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ))}
          </View>

          {/* ── Color & Quantity ── */}
          <View style={styles.specsRow}>
            <View style={[styles.specItem, { flex: 1.2 }]}>
              <Text style={styles.specLabel}>COLOR</Text>
              <TouchableOpacity
                style={styles.specPicker}
                onPress={() => setShowColorPicker(true)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View
                    style={[
                      styles.colorDotSmall,
                      {
                        backgroundColor:
                          colors.find((c) => c.name === currentItem.color)?.hex ?? '#fff',
                        borderWidth: currentItem.color === 'White' ? 1 : 0,
                        borderColor: '#e2e8f0',
                      },
                    ]}
                  />
                  <Text style={styles.specValue}>{currentItem.color}</Text>
                </View>
                <MaterialCommunityIcons name="chevron-down" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>QUANTITY</Text>
              <View style={styles.qtyContainer}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(-1)}>
                  <MaterialCommunityIcons name="minus" size={18} color="#6366f1" />
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{currentItem.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(1)}>
                  <MaterialCommunityIcons name="plus" size={18} color="#6366f1" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* ── Condition ── */}
          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabelRow}>
              <MaterialCommunityIcons name="heart-pulse" size={16} color="#6366f1" />
              <Text style={styles.fieldLabel}>Item Condition</Text>
            </View>
            <View style={styles.conditionGrid}>
              {conditionConfig.map((c) => (
                <TouchableOpacity
                  key={c.val}
                  onPress={() => setCurrentItem({ ...currentItem, condition: c.val })}
                  style={[
                    styles.condCard,
                    currentItem.condition === c.val && {
                      borderColor: c.color,
                      backgroundColor: c.color + '10',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.condIconBox,
                      {
                        backgroundColor:
                          currentItem.condition === c.val ? c.color : '#f8fafc',
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={c.icon}
                      size={22}
                      color={currentItem.condition === c.val ? '#fff' : '#94a3b8'}
                    />
                  </View>
                  <Text
                    style={[
                      styles.condLabel,
                      currentItem.condition === c.val && { color: c.color },
                    ]}
                  >
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Photos ── */}
          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabelRow}>
              <MaterialCommunityIcons name="camera-outline" size={16} color="#6366f1" />
              <Text style={styles.fieldLabel}>
                Item Documentation ({currentItem.images.length}/5)
              </Text>
            </View>
            <View style={styles.photoActionRow}>
              <TouchableOpacity
                style={styles.cameraActionBtn}
                onPress={() => handleImagePick('camera')}
              >
                <MaterialCommunityIcons name="camera-plus" size={24} color="#fff" />
                <Text style={styles.cameraActionText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.galleryActionBtn}
                onPress={() => handleImagePick('gallery')}
              >
                <MaterialCommunityIcons name="image-multiple" size={24} color="#6366f1" />
                <Text style={styles.galleryActionText}>Gallery</Text>
              </TouchableOpacity>
            </View>
            {currentItem.images.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.imageList}
              >
                {currentItem.images.map((img, index) => (
                  <View key={index} style={styles.imagePreviewWrapper}>
                    <Image
                      source={{ uri: img.uri ?? img }}
                      style={styles.previewImg}
                    />
                    <TouchableOpacity
                      style={styles.removeImgBtn}
                      onPress={() => removeImage(index)}
                    >
                      <MaterialCommunityIcons name="close-circle" size={20} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* ── Add to Batch ── */}
          <TouchableOpacity style={styles.primaryBtn} onPress={addItemToBatch}>
            <MaterialCommunityIcons name="plus-circle" size={24} color="#fff" />
            <Text style={styles.primaryBtnText}>Add to Current Batch</Text>
          </TouchableOpacity>

          {/* ── Save Error Banner ── */}
          {saveError ? (
            <View style={styles.errorBanner}>
              <MaterialCommunityIcons name="alert" size={18} color="#dc2626" />
              <Text style={styles.errorBannerText}>{saveError}</Text>
            </View>
          ) : null}

          {/* ── Batch Summary ── */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>BATCH SUMMARY</Text>
              <Text style={styles.summaryBadgeText}>{itemList.length} ITEM TYPE(S)</Text>
            </View>
            {itemList.length > 0 ? (
              <View style={styles.summaryList}>
                {[...itemList].reverse().slice(0, 5).map((item) => (
                  <View key={String(item._id)} style={styles.summaryItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.summaryItemName}>
                        {item.name}  ×{item.quantity}
                      </Text>
                      <Text style={styles.summaryItemMeta}>
                        {item.category} · {item.size} · {item.condition}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() =>
                        setItemList((prev) => prev.filter((i) => i._id !== item._id))
                      }
                    >
                      <MaterialCommunityIcons
                        name="close-circle-outline"
                        size={20}
                        color="#475569"
                      />
                    </TouchableOpacity>
                  </View>
                ))}
                {itemList.length > 5 && (
                  <Text style={styles.moreText}>+{itemList.length - 5} more items…</Text>
                )}
              </View>
            ) : (
              <Text style={styles.emptySummaryText}>No items added yet</Text>
            )}
          </View>
        </ScrollView>

        {/* ── Floating Finalize ── */}
        {itemList.length > 0 && (
          <View style={styles.floatingAction}>
            <TouchableOpacity
              style={[styles.finalizeButton, saving && { opacity: 0.6 }]}
              onPress={finalizeBatch}
              disabled={saving}
            >
              {saving ? (
                <>
                  <ActivityIndicator color="#fff" size="small" style={{ marginRight: 8 }} />
                  <Text style={styles.finalizeButtonText}>SAVING…</Text>
                </>
              ) : (
                <Text style={styles.finalizeButtonText}>
                  CONFIRM & SAVE BATCH ({itemList.length})
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ── Pickers ── */}
        <PickerModal
          visible={showItemTypePicker}
          title="Select Item Type"
          data={itemTypes}
          onClose={() => setShowItemTypePicker(false)}
          onSelect={(type) => {
            if (type === 'Other') {
              setIsOtherItem(true);
              setCurrentItem({ ...currentItem, name: 'Other' });
            } else {
              setIsOtherItem(false);
              setCurrentItem({ ...currentItem, name: type });
            }
          }}
        />
        <PickerModal
          visible={showColorPicker}
          title="Select Item Color"
          data={colors}
          onClose={() => setShowColorPicker(false)}
          onSelect={(colorObj) =>
            setCurrentItem({ ...currentItem, color: colorObj.name })
          }
        />
      </View>
    </KeyboardAvoidingView>
  );

  // ─── Officer Verification ──────────────────────────────────────────────────

  const downloadOfficerQrCode = async () => {
    try {
      if (!officerQrShotRef.current) return;
      const uri = await officerQrShotRef.current.capture();
      await CameraRoll.saveAsset(uri, { type: 'photo' });
      Alert.alert('Saved!', 'Officer QR Code image saved to your gallery successfully.');
    } catch (error) {
      console.log('Download Officer QR Error:', error);
      Alert.alert('Error', 'Failed to save Officer QR Code image to gallery.');
    }
  };

  // ── Officer QR scan: read code from Camera component (RatingScreen pattern) ──
  const onReadOfficerCode = (event) => {
    const value =
      event?.nativeEvent?.codeStringValue ||
      event?.codeStringValue ||
      event?.data ||
      event?.nativeEvent?.data ||
      (typeof event === 'string' ? event : null);

    if (value && value.trim()) {
      setScannedOfficerCode(value.trim());
    }
    if (value && value.trim()) {
      setscannedDonorQR(value.trim());
    }
  };

  const confirmOfficerScan = () => {
    const codeString = scannedOfficerCode.trim();
    const DonorString = scannedDonorCode.trim();
    if (!codeString) return;

    setIsScanningOfficer(false);
    setScannedOfficerCode('');

    setscannedDonorQR(false);
    setscannedDonorCode ('');
    isProcessingOfficerScan.current = false;

    const expectedCode = `OFFICER-ID:${userObj?.UserId ?? userObj?.workerId}`;
    const expectedDonorCode = `Donor-ID:${DonorObj?.sourceId ?? DonorObj?.sourceId}`
    if (codeString === expectedCode) {
      setIsOfficerVerified(true);
      setScannedOfficerQr(codeString);
      //setscannedDonorQR(DonorString);
      setStep(1);
      Alert.alert('Verified ✓', 'Officer identity confirmed successfully.');
    } else {
      Alert.alert('Verification Failed ✗', 'Scanned QR code does not match the logged in officer.');
    }

     if (DonorString === expectedDonorCode) {
      setDonorQRVerify(true);
      setscannedDonorQR(DonorString);
      setStep(1);
      Alert.alert('Verified ✓', 'Officer identity confirmed successfully.');
    } else {
      Alert.alert('Verification Failed ✗', 'Scanned QR code does not match the logged in officer.');
    }
  };

  const openOfficerScanner = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission Required',
            message: 'Camera access is needed to scan the Officer QR code.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Camera Permission Denied', 'Camera permission was denied.');
        }
      }
    } catch (e) {
      console.log('Permission request error:', e);
    }
    setScannedOfficerCode('');
    isProcessingOfficerScan.current = false;
    setIsScanningOfficer(true);
  };

  const renderStep0 = () => (
    <View style={[styles.stepContent, { justifyContent: 'center', alignItems: 'center', paddingVertical: 40 }]}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: '#0f172a', marginBottom: 5 }}>
        Officer Registration
      </Text>
      <Text style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 25, paddingHorizontal: 20 }}>
        Welcome! Please download your unique QR code below, print or save it, and then scan it to verify your session.
      </Text>

      {userObj && (
        <ViewShot ref={officerQrShotRef} options={{ format: 'png', quality: 1.0 }} style={{ backgroundColor: '#fff', padding: 20, borderRadius: 16, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, marginBottom: 25 }}>
          <View style={{ alignItems: 'center', backgroundColor: '#fff' }}>
            <QRCode
              value={`OFFICER-ID:${userObj?.UserId ?? userObj?.workerId}`}
              size={200}
            />

              <QRCode
              value={`Donor-ID:${userObj?.sourceId ?? userObj?.sourceId}`}
              size={200}
            />
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#0f172a', marginTop: 12 }}>
              {userObj?.Name}
            </Text>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#64748b', marginTop: 2 }}>
              ID: #{userObj?.UserId ?? userObj?.workerId} · Role: {userObj?.RoleId === 7 ? 'Categorization Officer' : 'Staff'}
            </Text>
          </View>
        </ViewShot>
      )}

      <TouchableOpacity
        style={[styles.primaryBtn, { width: '100%', backgroundColor: '#10b981', marginBottom: 12 }]}
        onPress={downloadOfficerQrCode}
      >
        <MaterialCommunityIcons name="download" size={24} color="#fff" />
        <Text style={styles.primaryBtnText}>Download QR Code</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.primaryBtn, { width: '100%', backgroundColor: '#6366f1' }]}
        onPress={openOfficerScanner}
      >
        <MaterialCommunityIcons name="qrcode-scan" size={24} color="#fff" />
        <Text style={styles.primaryBtnText}>Scan & Verify QR Code</Text>
      </TouchableOpacity>
    </View>
  );

  // ─── Root render ──────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.headerTop}>
        <View>
          <Text style={styles.headerTopTitle}>Categorization</Text>
          <Text style={styles.headerTopSub}>Staff Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={{ flex: 1 }}>
        {step === 0 ? renderStep0() : step === 1 ? renderStep1() : renderStep2()}
      </View>

      {/* Bottom Tab */}
      <View style={styles.bottomTab}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => { if (isOfficerVerified) { setStep(1); setSelectedRequest(null); } }}
        >
          <MaterialCommunityIcons
            name="view-dashboard"
            size={24}
            color={step === 1 ? '#6366f1' : '#94a3b8'}
          />
          <Text style={[styles.tabLabelText, step === 1 && { color: '#6366f1' }]}>
            Dashboard
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => { if (isOfficerVerified) navigation.navigate('Catagorization_History'); }}
        >
          <MaterialCommunityIcons name="history" size={24} color="#94a3b8" />
          <Text style={styles.tabLabelText}>History</Text>
        </TouchableOpacity>
      </View>
      {/* QR Code Modal */}
      {/* <Modal visible={qrModalVisible} transparent={true} animationType="slide">
        <View style={styles.qrModalOverlay}>
          <View style={styles.qrModalContent}>
            <Text style={styles.qrModalTitle}>Item QR Code</Text>
            <Text style={styles.qrModalSubtitle}>
              Item {currentQrIndex + 1} of {savedItemsForQr.length}
            </Text>

            {savedItemsForQr.length > 0 && (
              <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }} style={styles.qrCaptureArea}>
                <View style={styles.qrCodeWrapper}>
                  <QRCode
                    value={String(savedItemsForQr[currentQrIndex]?.OfficerQrCode || scannedOfficerQr)}
                    size={180}
                  />
                  <Text style={styles.qrCodeText}>
                    Officer QR: {savedItemsForQr[currentQrIndex]?.OfficerQrCode || scannedOfficerQr}
                  </Text>
                  <Text style={styles.qrCodeDetails}>
                    Item ID: {savedItemsForQr[currentQrIndex]?.InventoryId}
                  </Text>
                  <Text style={styles.qrCodeDetails}>
                    {savedItemsForQr[currentQrIndex]?.ItemType} • {savedItemsForQr[currentQrIndex]?.Category} • {savedItemsForQr[currentQrIndex]?.Size}
                  </Text>
                </View>
              </ViewShot>
            )} */}


            {/* <TouchableOpacity style={styles.qrDownloadBtn} onPress={downloadQrCode}>
              <MaterialCommunityIcons name="download" size={20} color="#fff" />
              <Text style={styles.qrDownloadBtnText}>DOWNLOAD TO GALLERY</Text>
            </TouchableOpacity> */}

            {/* <View style={styles.qrModalNavigation}>
              <TouchableOpacity
                style={[styles.qrNavBtn, currentQrIndex === 0 && { opacity: 0.5 }]}
                disabled={currentQrIndex === 0}
                onPress={() => setCurrentQrIndex(prev => prev - 1)}
              >
                <Text style={styles.qrNavBtnText}>PREVIOUS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.qrNavBtn, currentQrIndex === savedItemsForQr.length - 1 && { opacity: 0.5 }]}
                disabled={currentQrIndex === savedItemsForQr.length - 1}
                onPress={() => setCurrentQrIndex(prev => prev + 1)}
              >
                <Text style={styles.qrNavBtnText}>NEXT</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.qrCloseBtn} onPress={closeQrModalAndReset}>
              <Text style={styles.qrCloseBtnText}>CLOSE & RESET</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal> */}


        <Modal visible={qrCodeDonor} transparent={true} animationType="slide">
        <View style={styles.qrModalOverlay}>
          <View style={styles.qrModalContent}>
            <Text style={styles.qrModalTitle}>Donor QR Code</Text>
            <Text style={styles.qrModalSubtitle}>
              Item {firstOrLast + 1} of {savedItemsForQr.length}
            </Text>

           

             {savedItemsForQr.length > 0 && (
              <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }} style={styles.qrCaptureArea}>
                <View style={styles.qrCodeWrapper}>
                  <QRCode
                    value={String(savedItemsForQr[currentQrIndex]?.scannedDonorCode || ScannedDonorQR)}
                    size={180}
                  />
                  <Text style={styles.qrCodeText}>
                    Donor QR: {savedItemsForQr[currentQrIndex]?.scannedDonorCode || ScannedDonorQR}
                  </Text>
                  <Text style={styles.qrCodeDetails}>
                    Source ID: {savedItemsForQr[currentQrIndex]?.sourceId}
                  </Text>
                  <Text style={styles.qrCodeDetails}>
                    {savedItemsForQr[currentQrIndex]?.ItemType} • {savedItemsForQr[currentQrIndex]?.category} • {savedItemsForQr[currentQrIndex]?.Size}
                  </Text>
                </View>
              </ViewShot>
            )}

          

            <View style={styles.qrModalNavigation}>
              <TouchableOpacity
                style={[styles.qrNavBtn, firstOrLast === 0 && { opacity: 0.5 }]}
                disabled={currentQrIndex === 0}
                onPress={() => setFirstOrLase(prev => prev - 1)}
              >
                <Text style={styles.qrNavBtnText}>PREVIOUS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.qrNavBtn, firstOrLast === savedItemsForQr.length - 1 && { opacity: 0.5 }]}
                disabled={currentQrIndex === savedItemsForQr.length - 1}
                onPress={() => setFirstOrLase(prev => prev + 1)}
              >
                <Text style={styles.qrNavBtnText}>NEXT</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.qrCloseBtn} onPress={closeQrModalAndReset}>
              <Text style={styles.qrCloseBtnText}>CLOSE & RESET</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Officer QR Scanner Modal — same pattern as RatingScreen */}
      <Modal
        visible={isScanningOfficer}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setIsScanningOfficer(false)}
      >
        <SafeAreaView style={styles.scannerRoot}>
          {/* Scanner Header */}
          <View style={styles.scannerHeader}>
            <TouchableOpacity
              onPress={() => setIsScanningOfficer(false)}
              style={styles.scannerBackBtn}
            >
              <MaterialCommunityIcons name="close" size={24} color="#0f172a" />
            </TouchableOpacity>
            <Text style={styles.scannerHeaderTitle}>Scan Officer QR Code</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Camera Frame */}
          <View style={styles.cameraContainer}>
            <Camera
              scanBarcode={true}
              onReadCode={onReadOfficerCode}
              showFrame={false}
              laserColor='transparent'
              frameColor='white'
              style={StyleSheet.absoluteFill}
            />
            {/* Target Overlay */}
            <View style={styles.overlayFrame}>
              <View style={styles.scanTargetBox} />
            </View>
          </View>

          {/* Confirm Section */}
          <View style={{ padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e2e8f0' }}>
            {scannedOfficerCode ? (
              <View>
                <Text style={{ textAlign: 'center', fontSize: 14, color: '#334155', marginBottom: 15, fontWeight: '600' }}>
                  Scanned: {scannedOfficerCode}
                </Text>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: '#6366f1', borderRadius: 14, marginTop: 0, paddingVertical: 14, justifyContent: 'center' }]}
                  onPress={confirmOfficerScan}
                >
                  <MaterialCommunityIcons name="check-bold" size={20} color="#fff" />
                  <Text style={styles.primaryBtnText}>Verify & Continue</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ paddingVertical: 15 }}>
                <ActivityIndicator size="small" color="#6366f1" style={{ marginBottom: 10 }} />
                <Text style={{ textAlign: 'center', fontSize: 15, color: '#64748b' }}>
                  Point camera at your Officer QR Code...
                </Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', marginTop: 40 },

  // ── Header ──
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerTopTitle: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  headerTopSub: { fontSize: 12, fontWeight: '600', color: '#94a3b8', marginTop: -2 },
  logoutBtn: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: '#fef2f2',
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Step Content ──
  stepContent: { flex: 1, paddingHorizontal: 20 },

  // ── Search ──
  searchWrapper: { paddingVertical: 20 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 15, height: 55,
    borderRadius: 18, borderWidth: 1, borderColor: '#e2e8f0',
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#1e293b' },

  // ── Section header ──
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 16, gap: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  countBadge: {
    backgroundColor: '#f5f3ff',
    paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 20,
  },
  countBadgeText: { color: '#6366f1', fontSize: 11, fontWeight: '900' },

  // ── States ──
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  stateText: { fontSize: 14, fontWeight: '600', color: '#94a3b8' },
  errorState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  errorStateText: { fontSize: 13, fontWeight: '600', color: '#ef4444', textAlign: 'center', paddingHorizontal: 24 },
  retryBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 24, paddingVertical: 10,
    borderRadius: 12, marginTop: 4,
  },
  retryBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  // ── Request Card ──
  reqCard: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff', padding: 16,
    borderRadius: 24, marginBottom: 12,
    borderWidth: 1, borderColor: '#f1f5f9',
  },
  reqCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  reqIconBox: {
    width: 48, height: 48, borderRadius: 16,
    backgroundColor: '#f5f3ff',
    alignItems: 'center', justifyContent: 'center',
  },
  reqInfo: { marginLeft: 15, flex: 1 },
  reqIdText: { fontSize: 15, fontWeight: '900', color: '#0f172a' },
  reqRequester: { fontSize: 13, fontWeight: '700', color: '#475569', marginTop: 2 },
  reqDesc: { fontSize: 11, fontWeight: '600', color: '#94a3b8', marginTop: 2 },
  reqMetaText: { fontSize: 10, fontWeight: '600', color: '#94a3b8', marginTop: 3 },
  reqRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  readyBadge: {
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 20,
  },
  readyBadgeText: { color: '#16a34a', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },

  // ── Form Nav ──
  formNav: { flexDirection: 'row', alignItems: 'center', paddingVertical: 20 },
  backCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 2,
  },
  formNavText: { flex: 1, marginLeft: 15 },
  formNavTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  formNavSubtitle: { fontSize: 12, fontWeight: '600', color: '#94a3b8' },

  // ── Field Group ──
  fieldGroup: { marginBottom: 25 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: '#6366f1', textTransform: 'uppercase' },

  // ── Dropdown ──
  dropdownTrigger: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0',
    paddingHorizontal: 20, paddingVertical: 15,
  },
  dropdownValue: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  inputHighlight: { backgroundColor: '#fff', borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0' },
  mainInput: { paddingHorizontal: 20, paddingVertical: 15, fontSize: 14, fontWeight: '700', color: '#1e293b' },

  // ── Three-col chip row (Category / Size / Season) ──
  threeColRow: { marginBottom: 25, gap: 14 },
  threeColItem: {},
  chipBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: '#e2e8f0',
    backgroundColor: '#fff', marginRight: 8,
  },
  chipBtnActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  chipBtnText: { fontSize: 12, fontWeight: '700', color: '#64748b' },
  chipBtnTextActive: { color: '#fff' },

  // ── Specs row (Color / Qty) ──
  specsRow: { flexDirection: 'row', gap: 10, marginBottom: 25 },
  specItem: { flex: 1 },
  specLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase' },
  specPicker: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', padding: 12, borderRadius: 16,
    borderWidth: 1, borderColor: '#f1f5f9',
  },
  specValue: { fontSize: 13, fontWeight: '800', color: '#1e293b' },
  qtyContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16,
    borderWidth: 1, borderColor: '#f1f5f9',
    padding: 4, justifyContent: 'space-between',
  },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#f5f3ff',
    alignItems: 'center', justifyContent: 'center',
  },
  qtyValue: { fontSize: 16, fontWeight: '900', color: '#0f172a' },

  // ── Condition ──
  conditionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  condCard: {
    flex: 1, minWidth: width * 0.4,
    flexDirection: 'row', alignItems: 'center',
    padding: 12, backgroundColor: '#fff',
    borderRadius: 20, borderWidth: 2, borderColor: '#f1f5f9', gap: 12,
  },
  condIconBox: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  condLabel: { fontSize: 12, fontWeight: '800', color: '#64748b' },

  // ── Photos ──
  photoActionRow: { flexDirection: 'row', gap: 12, marginBottom: 15 },
  cameraActionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#6366f1', paddingVertical: 15, borderRadius: 20, gap: 8,
  },
  cameraActionText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  galleryActionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#f5f3ff', paddingVertical: 15, borderRadius: 20,
    borderWidth: 1, borderColor: '#e2e8f0', gap: 8,
  },
  galleryActionText: { color: '#6366f1', fontWeight: '800', fontSize: 14 },
  imageList: { flexDirection: 'row' },
  imagePreviewWrapper: { marginRight: 12, position: 'relative' },
  previewImg: { width: 80, height: 80, borderRadius: 16 },
  removeImgBtn: { position: 'absolute', top: -5, right: -5, backgroundColor: '#fff', borderRadius: 10 },

  // ── Primary / Finalize Buttons ──
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#6366f1', paddingVertical: 18,
    borderRadius: 24, elevation: 8, gap: 10, marginVertical: 10,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },

  // ── Error banner ──
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca',
    borderRadius: 14, padding: 14, marginTop: 4, marginBottom: 4,
  },
  errorBannerText: { color: '#dc2626', fontWeight: '700', fontSize: 13, flex: 1 },

  // ── Summary Card ──
  summaryCard: { backgroundColor: '#1e293b', borderRadius: 28, padding: 20, marginTop: 20 },
  summaryHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 15,
  },
  summaryTitle: { fontSize: 10, fontWeight: '900', color: '#94a3b8' },
  summaryBadgeText: { fontSize: 10, fontWeight: '900', color: '#cbd5e1' },
  summaryList: { gap: 10 },
  summaryItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#334155',
  },
  summaryItemName: { fontSize: 14, fontWeight: '800', color: '#fff' },
  summaryItemMeta: { fontSize: 10, fontWeight: '600', color: '#64748b', marginTop: 2 },
  moreText: { color: '#475569', fontSize: 11, fontWeight: '700', marginTop: 4 },
  emptySummaryText: { color: '#475569', textAlign: 'center' },

  // ── Floating action ──
  floatingAction: { position: 'absolute', bottom: 30, left: 0, right: 0, paddingHorizontal: 20 },
  finalizeButton: {
    backgroundColor: '#10b981', paddingVertical: 20,
    borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  finalizeButtonText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },

  // ── Bottom Tab ──
  bottomTab: {
    flexDirection: 'row', backgroundColor: '#fff',
    paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9', elevation: 20,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabLabelText: { fontSize: 11, fontWeight: '700', color: '#94a3b8' },

  // ── Picker Modal ──
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 30 },
  pickerModalContent: {
    backgroundColor: '#fff', borderRadius: 24, padding: 20, maxHeight: height * 0.6,
  },
  pickerHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 20,
  },
  pickerTitle: { fontSize: 18, fontWeight: '900', color: '#1e293b' },
  pickerItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
  },
  pickerItemText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  colorDot: { width: 24, height: 24, borderRadius: 12, marginRight: 15 },
  colorDotSmall: { width: 14, height: 14, borderRadius: 7 },

  // ── QR Modal ──
  qrModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrModalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  qrModalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  qrModalSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 20,
  },
  qrCaptureArea: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  qrCodeWrapper: {
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  qrCodeText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 12,
  },
  qrCodeDetails: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 4,
  },
  qrDownloadBtn: {
    flexDirection: 'row',
    backgroundColor: '#10b981',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    width: '100%',
  },
  qrDownloadBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  qrModalNavigation: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
    width: '100%',
  },
  qrNavBtn: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  qrNavBtnText: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 13,
  },
  qrCloseBtn: {
    marginTop: 15,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  qrCloseBtnText: {
    color: '#ef4444',
    fontWeight: '700',
    fontSize: 14,
  },

  // ── Scanner Modal (same as RatingScreen) ──
  scannerRoot: { flex: 1, backgroundColor: '#f8fafc' },
  scannerHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 45, paddingBottom: 15,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
  },
  scannerBackBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center',
  },
  scannerHeaderTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  cameraContainer: { flex: 1, backgroundColor: '#000', overflow: 'hidden', position: 'relative' },
  overlayFrame: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  scanTargetBox: {
    width: 220, height: 220, borderWidth: 2, borderColor: '#6366f1',
    borderRadius: 20, backgroundColor: 'transparent',
  },
});

export default Catagorization_Dashboard;




// import React, { useState, useEffect, useMemo } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Dimensions,
//   TextInput,
//   Image,
//   Alert,
//   ActivityIndicator,
//   StatusBar,
//   Modal,
//   FlatList,
//   Platform,
//   KeyboardAvoidingView,
//   SafeAreaView, // React Native ka original component use kiya taake undefined na aaye
// } from 'react-native';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useNavigation } from '@react-navigation/native';
// import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { CameraScreen } from 'react-native-camera-kit';

// // Provider ko hum use karenge taake navigation and scaling layout setup thik rahe
// import { SafeAreaProvider } from 'react-native-safe-area-context';

// import APIbase from '../../APIbase';

// // ─── Constants ────────────────────────────────────────────────────────────────
// const API_BASE = `${APIbase.BASE_URL}/api`;
// const { width, height } = Dimensions.get('window');

// // ─── Catagorization_Dashboard ─────────────────────────────────────────────────
// const Catagorization_Dashboard = () => {
//   const navigation = useNavigation();

//   // ── Flow Steps ──
//   // ✅ NEW: step 0 = worker QR verification gate, step 1 = barcode gate (existing), 2 = list, 3 = form
//   const [step, setStep] = useState(0); // ✅ NEW: dashboard ab step 0 (worker verify) se start hoga

//   const [selectedRequest, setSelectedRequest] = useState(null);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [showItemTypePicker, setShowItemTypePicker] = useState(false);
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const [isOtherItem, setIsOtherItem] = useState(false);

//   // ── Warehouse / Auth ──
//   const [warehouseId, setWarehouseId] = useState(null);
//   const [loggedInWorkerId, setLoggedInWorkerId] = useState(null);

//   // ✅ NEW: worker verification states
//   const [storedWorkerEmail, setStoredWorkerEmail] = useState(null); // ✅ NEW: AsyncStorage se loaded login email
//   const [isWorkerVerified, setIsWorkerVerified] = useState(false); // ✅ NEW: scan match hua ya nahi
//   const [isWorkerCameraOpen, setIsWorkerCameraOpen] = useState(false); // ✅ NEW: worker QR camera modal toggle
//   const [workerVerifyLoading, setWorkerVerifyLoading] = useState(false); // ✅ NEW: scan check loading

//   // ── Scanner & Input States ──
//   const [barcodeInput, setBarcodeInput] = useState('');
//   const [isScanning, setIsScanning] = useState(false);
//   const [isCameraOpen, setIsCameraOpen] = useState(false); 

//   // ── Donor requests data ──
//   const [donorRequests, setDonorRequests] = useState([]);
//   const [requestsLoading, setRequestsLoading] = useState(false);
//   const [requestsError, setRequestsError] = useState('');

//   // ── Batch items ──
//   const [itemList, setItemList] = useState([]);
//   const [saving, setSaving] = useState(false);
//   const [saveError, setSaveError] = useState('');

//   // ── Current item form ──
//   const [currentItem, setCurrentItem] = useState({
//     name: '',
//     category: 'Men',
//     size: 'M',
//     season: 'All-season',
//     condition: 'Wearable',
//     color: 'White',
//     quantity: 1,
//     images: [], 
//   });

//   const itemTypes = [
//     'Shirt', 'T-Shirt', 'Pants', 'Jeans', 'Jacket',
//     'Sweater', 'Dress', 'Skirt', 'Shoes', 'Other',
//   ];

//   const colors = [
//     { name: 'White',  hex: '#FFFFFF' },
//     { name: 'Black',  hex: '#000000' },
//     { name: 'Red',    hex: '#EF4444' },
//     { name: 'Blue',   hex: '#3B82F6' },
//     { name: 'Green',  hex: '#10B981' },
//     { name: 'Yellow', hex: '#F59E0B' },
//     { name: 'Grey',   hex: '#64748B' },
//     { name: 'Navy',   hex: '#1E3A8A' },
//   ];

//   const conditionConfig = [
//     { val: 'Wearable',     icon: 'check-decagram',  color: '#10b981', label: 'Good'   },
//     { val: 'Needs Repair', icon: 'wrench',          color: '#f59e0b', label: 'Repair' },
//     { val: 'Not Wearable', icon: 'alert-decagram',  color: '#ef4444', label: 'Reject' },
//   ];

//   useEffect(() => {
//     const loadWarehouseAndWorkerData = async () => {
//       try {
//         const userStr = await AsyncStorage.getItem('user');
//         if (userStr) {
//           const user = JSON.parse(userStr);
//           setWarehouseId(user.WarehouseId);
//           setLoggedInWorkerId(user.UserId || user.workerId);
//           // ✅ NEW: login ke waqt save hua email yahan se uthaya, lowercase+trim normalize kiya
//           setStoredWorkerEmail((user.Email || '').trim().toLowerCase());
//         }
//       } catch (error) {
//         console.log('AsyncStorage Reading Error:', error);
//       }
//     };
//     loadWarehouseAndWorkerData();
//   }, []);

//   // ✅ NEW: worker QR scan handler — scanned email ko stored login email se match karta hai
//   const onWorkerCodeRead = (event) => {
//     if (workerVerifyLoading) return;
//     const scannedEmail = (event.nativeEvent.codeStringValue || '').trim().toLowerCase();

//     if (!scannedEmail) {
//       Alert.alert('Scan Error', 'QR code padha nahi gaya, dobara try karein.');
//       return;
//     }

//     setWorkerVerifyLoading(true);

//     if (!storedWorkerEmail) {
//       setWorkerVerifyLoading(false);
//       setIsWorkerCameraOpen(false);
//       Alert.alert('Login Data Missing', 'Login session nahi mila. Dobara login karein.', [
//         { text: 'OK', onPress: () => navigation.replace('LoginScreen') },
//       ]);
//       return;
//     }

//     if (scannedEmail === storedWorkerEmail) {
//       setIsWorkerCameraOpen(false);
//       setWorkerVerifyLoading(false);
//       setIsWorkerVerified(true);
//       setStep(1); // ✅ NEW: verify hote hi original barcode gate (step 1) par bhej diya
//       Alert.alert('Verified ✓', 'Worker identity confirmed.');
//     } else {
//       setWorkerVerifyLoading(false);
//       Alert.alert('Mismatch ✗', 'Scanned QR aapke login email se match nahi karta.');
//     }
//   };

//   const getDonorRequestsByWarehouse = async (whId) => {
//     if (!whId) throw new Error('Warehouse token missing');
//     const response = await fetch(
//       `${API_BASE}/Donor/GetDonorRequestsByWarehouse?warehouseId=${whId}`
//     );
//     if (!response.ok) throw new Error(`HTTP System Error: ${response.status}`);
//     return await response.json();
//   };

//   const processAndVerifyBarcode = async (scannedId) => {
//     if (!scannedId || scannedId.trim() === '') {
//       Alert.alert('Scan Error', 'No tracking ID matrix detected.');
//       return;
//     }

//     if (!warehouseId) {
//       Alert.alert('Configuration Error', 'No active warehouse cluster mapped to this profile.');
//       return;
//     }

//     try {
//       setIsScanning(true);
//       setRequestsError('');
//       setRequestsLoading(true);

//       const data = await getDonorRequestsByWarehouse(warehouseId);
//       const requestsArray = Array.isArray(data) ? data : [];
//       setDonorRequests(requestsArray);

//       const matched = requestsArray.find(
//         (r) => String(r.DonorRequestId ?? r.Id) === String(scannedId.trim())
//       );

//       if (matched) {
//         setSelectedRequest(matched);
//         Alert.alert('QR Synced ✓', `Request ID #${scannedId} matched successfully.`);
//         setStep(3); 
//       } else {
//         setSearchQuery(scannedId.trim());
//         Alert.alert('ID Mapped', 'Barcode data processed. Select from the filtered warehouse matching indexes.');
//         setStep(2);
//       }

//     } catch (err) {
//       console.log('Trace dropped:', err);
//       setRequestsError(err.message || 'Failed to sync data rows.');
//       Alert.alert('Network Error', 'Failed to synchronize backend warehouse parameters.');
//     } finally {
//       setIsScanning(false);
//       setRequestsLoading(false);
//     }
//   };

//   const onCameraCodeRead = (event) => {
//     const codeString = event.nativeEvent.codeStringValue;
//     if (codeString) {
//       setIsCameraOpen(false); 
//       setBarcodeInput(codeString); 
//       processAndVerifyBarcode(codeString); 
//     }
//   };

//   const filteredRequests = useMemo(
//     () =>
//       donorRequests.filter(
//         (d) =>
//           searchQuery === '' ||
//           String(d.DonorRequestId ?? d.Id ?? '').includes(searchQuery) ||
//           (d.DonorName ?? '').toLowerCase().includes(searchQuery.toLowerCase()),
//       ),
//     [donorRequests, searchQuery],
//   );

//   const handleImagePick = async (type) => {
//     const options = { mediaType: 'photo', quality: 0.7, selectionLimit: 5 };
//     const launcher = type === 'camera' ? launchCamera : launchImageLibrary;

//     launcher(options, (result) => {
//       if (result.didCancel || result.errorCode) return;
//       if (result.assets) {
//         const newImages = result.assets.map((asset) => ({
//           uri: asset.uri,
//           file: asset,
//         }));
//         setCurrentItem((prev) => ({
//           ...prev,
//           images: [...prev.images, ...newImages].slice(0, 5),
//         }));
//       }
//     });
//   };

//   const removeImage = (index) => {
//     setCurrentItem((prev) => ({
//       ...prev,
//       images: prev.images.filter((_, i) => i !== index),
//     }));
//   };

//   const updateQuantity = (val) => {
//     setCurrentItem((prev) => ({
//       ...prev,
//       quantity: Math.max(1, prev.quantity + val),
//     }));
//   };

//   const addItemToBatch = () => {
//     if (!currentItem.name.trim()) {
//       Alert.alert('Validation Error', 'Please select a catalog item classification type.');
//       return;
//     }
//     setItemList((prev) => [...prev, { ...currentItem, _id: Date.now() }]);
//     setCurrentItem((prev) => ({
//       ...prev,
//       name: '',
//       quantity: 1,
//       images: [],
//     }));
//     setIsOtherItem(false);
//   };

//   const finalizeBatch = async () => {
//     if (!itemList.length || !selectedRequest) return;
//     setSaving(true);
//     setSaveError('');

//     try {
//       const userStr = await AsyncStorage.getItem('user');
//       const user = JSON.parse(userStr);

//       const fd = new FormData();
//       fd.append('SourceType', 'DONOR');
//       fd.append('SourceId', String(selectedRequest.DonorRequestId ?? selectedRequest.Id));
//       fd.append('WarehouseId', String(user.WarehouseId));
//       fd.append('workerId', String(user.UserId || user.workerId));

//       itemList.forEach((item, idx) => {
//         fd.append(`Items[${idx}].ItemType`, item.name);
//         fd.append(`Items[${idx}].Category`, item.category);
//         fd.append(`Items[${idx}].Size`, item.size);
//         fd.append(`Items[${idx}].Season`, item.season);
//         fd.append(`Items[${idx}].Condition`, item.condition);
//         fd.append(`Items[${idx}].HasImage`, item.images?.length > 0 ? 'true' : 'false');

//         if (item.images?.length > 0) {
//           const firstImg = item.images[0];
//           const uri = firstImg.uri ?? firstImg;
//           const name = uri.split('/').pop() || `img_${Date.now()}.jpg`;
//           fd.append(`ItemImages_${idx}`, { uri, name, type: 'image/jpeg' });
//         }
//       });

//       const response = await fetch(`${API_BASE}/Donor/SaveCategorizedBatch`, {
//         method: 'POST',
//         body: fd,
//         headers: { Accept: 'application/json' },
//       });

//       if (!response.ok) {
//         const textErr = await response.text();
//         throw new Error(textErr || 'Data matrix rejected serialization execution.');
//       }

//       // Backend ab generated InventoryIds wapas bhejta hai (inventoryIds array)
//       const result = await response.json();
//       console.log('Saved inventory IDs:', result.inventoryIds, 'workerId:', result.workerId);

//       Alert.alert('Saved ✓', `Batch committed securely under Request verification nodes.`);
//       setStep(1);
//       setItemList([]);
//       setSelectedRequest(null);
//       setBarcodeInput('');

//     } catch (e) {
//       console.log('Transaction failure:', e);
//       setSaveError(e.message || 'Pipeline sequence transaction drop out fault.');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleLogout = () => {
//     Alert.alert('System Exit', 'Are you sure you want to logout?', [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Logout', onPress: () => navigation.replace('LoginScreen'), style: 'destructive' },
//     ]);
//   };

//   const PickerModal = ({ visible, data, onSelect, onClose, title }) => (
//     <Modal visible={visible} transparent animationType="fade">
//       <View style={styles.modalOverlay}>
//         <View style={styles.pickerModalContent}>
//           <View style={styles.pickerHeader}>
//             <Text style={styles.pickerTitle}>{title}</Text>
//             <TouchableOpacity onPress={onClose}>
//               <MaterialCommunityIcons name="close" size={24} color="#64748b" />
//             </TouchableOpacity>
//           </View>
//           <FlatList
//             data={data}
//             keyExtractor={(item) => (typeof item === 'string' ? item : item.name)}
//             renderItem={({ item }) => (
//               <TouchableOpacity style={styles.pickerItem} onPress={() => { onSelect(item); onClose(); }}>
//                 {typeof item !== 'string' && (
//                   <View style={[styles.colorDot, { backgroundColor: item.hex }]} />
//                 )}
//                 <Text style={styles.pickerItemText}>{typeof item === 'string' ? item : item.name}</Text>
//               </TouchableOpacity>
//             )}
//           />
//         </View>
//       </View>
//     </Modal>
//   );

//   // ✅ NEW: Step 0 — Worker QR (email) verification gate, dashboard ka pehla screen
//   const renderStep0WorkerVerifyGate = () => (
//     <View style={[styles.stepContent, { justifyContent: 'center', flex: 1, paddingBottom: 60 }]}>
//       <View style={styles.barcodeGateCard}>
//         <View style={styles.gateIconCircle}>
//           <MaterialCommunityIcons name="account-check" size={45} color="#6366f1" />
//         </View>
//         <Text style={styles.gateTitle}>Worker Identity Verification</Text>
//         <Text style={styles.gateSubtitle}>
//           Apna printed QR code (jo aapke registered email se generate hua hai) scan karein taake aap dashboard access kar sakein.
//         </Text>

//         {storedWorkerEmail ? (
//           <Text style={{ fontSize: 11, fontWeight: '700', color: '#6366f1', marginBottom: 15 }}>
//             Logged in as: {storedWorkerEmail}
//           </Text>
//         ) : (
//           <Text style={{ fontSize: 11, fontWeight: '700', color: '#ef4444', marginBottom: 15 }}>
//             Login email nahi mila — pehle login karein.
//           </Text>
//         )}

//         <TouchableOpacity
//           style={styles.openCameraTriggerBtn}
//           onPress={() => setIsWorkerCameraOpen(true)}
//           disabled={!storedWorkerEmail}
//         >
//           <MaterialCommunityIcons name="qrcode-scan" size={22} color="#fff" />
//           <Text style={styles.openCameraTriggerText}>SCAN WORKER QR</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   const renderStep1BarcodeGate = () => (
//     <View style={[styles.stepContent, { justifyContent: 'center', flex: 1, paddingBottom: 60 }]}>
//       <View style={styles.barcodeGateCard}>
//         <View style={styles.gateIconCircle}>
//           <MaterialCommunityIcons name="qrcode-scan" size={45} color="#6366f1" />
//         </View>
//         <Text style={styles.gateTitle}>Scan Verification QR Code</Text>
//         <Text style={styles.gateSubtitle}>Aapki device ka camera layout open karke code sequence scan karein.</Text>
        
//         <TouchableOpacity style={styles.openCameraTriggerBtn} onPress={() => setIsCameraOpen(true)}>
//           <MaterialCommunityIcons name="camera" size={22} color="#fff" />
//           <Text style={styles.openCameraTriggerText}>OPEN SCANNER CAMERA</Text>
//         </TouchableOpacity>

//         <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', marginVertical: 15 }}>
//           <View style={styles.lineDivider} />
//           <Text style={styles.dividerText}>OR SECURE MANUAL ID BYPASS</Text>
//           <View style={styles.lineDivider} />
//         </View>

//         <View style={styles.barcodeInputRow}>
//           <TextInput
//             placeholder="Type tracking code ID manually..."
//             placeholderTextColor="#94a3b8"
//             style={styles.barcodeSearchInput}
//             value={barcodeInput}
//             onChangeText={setBarcodeInput}
//           />
//         </View>

//         <TouchableOpacity 
//           style={styles.gateActionBtn} 
//           onPress={() => processAndVerifyBarcode(barcodeInput)}
//           disabled={isScanning}
//         >
//           {isScanning ? (
//             <ActivityIndicator size="small" color="#fff" />
//           ) : (
//             <>
//               <MaterialCommunityIcons name="check" size={20} color="#fff" style={{ marginRight: 6 }} />
//               <Text style={styles.gateActionText}>VERIFY CODE ID</Text>
//             </>
//           )}
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   const renderStep2DonationsList = () => (
//     <View style={styles.stepContent}>
//       <View style={styles.searchWrapper}>
//         <View style={styles.searchBox}>
//           <MaterialCommunityIcons name="magnify" size={22} color="#6366f1" />
//           <TextInput
//             placeholder="Search by ID or donor name…"
//             placeholderTextColor="#94a3b8"
//             style={styles.searchInput}
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//           />
//         </View>
//       </View>

//       <View style={styles.sectionHeader}>
//         <TouchableOpacity style={styles.miniBackBtn} onPress={() => setStep(1)}>
//           <MaterialCommunityIcons name="arrow-left" size={18} color="#475569" />
//           <Text style={styles.miniBackText}>Gateway</Text>
//         </TouchableOpacity>
//         <Text style={styles.sectionTitle}>Select Log Matching Records</Text>
//       </View>

//       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
//         {filteredRequests.map((req) => {
//           const id = req.DonorRequestId ?? req.Id;
//           return (
//             <TouchableOpacity key={String(id)} style={styles.reqCard} onPress={() => { setSelectedRequest(req); setStep(3); }} activeOpacity={0.7}>
//               <View style={styles.reqCardLeft}>
//                 <View style={styles.reqIconBox}><MaterialCommunityIcons name="account-heart" size={24} color="#6366f1" /></View>
//                 <View style={styles.reqInfo}>
//                   <Text style={styles.reqIdText}>Request #{id}</Text>
//                   {req.DonorName ? <Text style={styles.reqRequester}>{req.DonorName}</Text> : null}
//                 </View>
//               </View>
//               <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
//             </TouchableOpacity>
//           );
//         })}
//       </ScrollView>
//     </View>
//   );

//   const renderStep3Form = () => (
//     <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//       <View style={styles.stepContent}>
//         <View style={styles.formNav}>
//           <TouchableOpacity onPress={() => setStep(1)} style={styles.backCircle}>
//             <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
//           </TouchableOpacity>
//           <View style={styles.formNavText}>
//             <Text style={styles.formNavTitle}>Categorization Form</Text>
//             <Text style={styles.formNavSubtitle}>Bound Tracking ID: #{selectedRequest?.DonorRequestId ?? selectedRequest?.Id}</Text>
//           </View>
//         </View>

//         <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
//           <View style={styles.fieldGroup}>
//             <View style={styles.fieldLabelRow}>
//               <MaterialCommunityIcons name="tag-outline" size={16} color="#6366f1" />
//               <Text style={styles.fieldLabel}>Item Type Classification *</Text>
//             </View>
//             <TouchableOpacity style={styles.dropdownTrigger} onPress={() => setShowItemTypePicker(true)}>
//               <Text style={[styles.dropdownValue, !currentItem.name && { color: '#94a3b8' }]}>{currentItem.name || 'Select Item Type'}</Text>
//               <MaterialCommunityIcons name="chevron-down" size={20} color="#6366f1" />
//             </TouchableOpacity>
//             {isOtherItem && (
//               <View style={[styles.inputHighlight, { marginTop: 10 }]}>
//                 <TextInput
//                   placeholder="Enter custom label tag..."
//                   placeholderTextColor="#94a3b8"
//                   style={styles.mainInput}
//                   value={currentItem.name === 'Other' ? '' : currentItem.name}
//                   onChangeText={(val) => setCurrentItem({ ...currentItem, name: val })}
//                 />
//               </View>
//             )}
//           </View>

//           <View style={styles.threeColRow}>
//             {[
//               { label: 'DEMOGRAPHIC ALLOCATION', key: 'category', opts: ['Men', 'Women', 'Kids', 'Infant'] },
//               { label: 'FABRIC GRAPH SIZE', key: 'size', opts: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
//               { label: 'CLIMATE SUITABILITY', key: 'season', opts: ['Summer', 'Winter', 'All-season'] },
//             ].map((f) => (
//               <View key={f.key} style={{ marginBottom: 12 }}>
//                 <Text style={styles.specLabel}>{f.label}</Text>
//                 <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
//                   {f.opts.map((o) => (
//                     <TouchableOpacity key={o} style={[styles.chipBtn, currentItem[f.key] === o && styles.chipBtnActive]} onPress={() => setCurrentItem({ ...currentItem, [f.key]: o })}>
//                       <Text style={[styles.chipBtnText, currentItem[f.key] === o && styles.chipBtnTextActive]}>{o}</Text>
//                     </TouchableOpacity>
//                   ))}
//                 </ScrollView>
//               </View>
//             ))}
//           </View>

//           <View style={styles.specsRow}>
//             <View style={[styles.specItem, { flex: 1.2 }]}>
//               <Text style={styles.specLabel}>MAPPED COLOR PALETTE</Text>
//               <TouchableOpacity style={styles.specPicker} onPress={() => setShowColorPicker(true)}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
//                   <View style={[styles.colorDotSmall, { backgroundColor: colors.find((c) => c.name === currentItem.color)?.hex ?? '#fff', borderWidth: currentItem.color === 'White' ? 1 : 0, borderColor: '#e2e8f0' }]} />
//                   <Text style={styles.specValue}>{currentItem.color}</Text>
//                 </View>
//                 <MaterialCommunityIcons name="chevron-down" size={18} color="#64748b" />
//               </TouchableOpacity>
//             </View>
//             <View style={styles.specItem}>
//               <Text style={styles.specLabel}>UNIT METRIC QUANTITY</Text>
//               <View style={styles.qtyContainer}>
//                 <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(-1)}><MaterialCommunityIcons name="minus" size={18} color="#6366f1" /></TouchableOpacity>
//                 <Text style={styles.qtyValue}>{currentItem.quantity}</Text>
//                 <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(1)}><MaterialCommunityIcons name="plus" size={18} color="#6366f1" /></TouchableOpacity>
//               </View>
//             </View>
//           </View>

//           <View style={styles.fieldGroup}>
//             <View style={styles.fieldLabelRow}>
//               <MaterialCommunityIcons name="heart-pulse" size={16} color="#6366f1" />
//               <Text style={styles.fieldLabel}>Wear Integrity Grade</Text>
//             </View>
//             <View style={styles.conditionGrid}>
//               {conditionConfig.map((c) => (
//                 <TouchableOpacity key={c.val} onPress={() => setCurrentItem({ ...currentItem, condition: c.val })} style={[styles.condCard, currentItem.condition === c.val && { borderColor: c.color, backgroundColor: c.color + '10' }]}>
//                   <View style={[styles.condIconBox, { backgroundColor: currentItem.condition === c.val ? c.color : '#f8fafc' }]}><MaterialCommunityIcons name={c.icon} size={22} color={currentItem.condition === c.val ? '#fff' : '#94a3b8'} /></View>
//                   <Text style={[styles.condLabel, currentItem.condition === c.val && { color: c.color }]}>{c.label}</Text>
//                 </TouchableOpacity>
//               ))}
//             </View>
//           </View>

//           <View style={styles.fieldGroup}>
//             <View style={styles.fieldLabelRow}>
//               <MaterialCommunityIcons name="camera-outline" size={16} color="#6366f1" />
//               <Text style={styles.fieldLabel}>Item Documentation ({currentItem.images.length}/5)</Text>
//             </View>
//             <View style={styles.photoActionRow}>
//               <TouchableOpacity style={styles.cameraActionBtn} onPress={() => handleImagePick('camera')}><MaterialCommunityIcons name="camera-plus" size={24} color="#fff" /><Text style={styles.cameraActionText}>Camera Stream</Text></TouchableOpacity>
//               <TouchableOpacity style={styles.galleryActionBtn} onPress={() => handleImagePick('gallery')}><MaterialCommunityIcons name="image-multiple" size={24} color="#6366f1" /><Text style={styles.galleryActionText}>Gallery Docs</Text></TouchableOpacity>
//             </View>
//             {currentItem.images.length > 0 && (
//               <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageList}>
//                 {currentItem.images.map((img, index) => (
//                   <View key={index} style={styles.imagePreviewWrapper}>
//                     <Image source={{ uri: img.uri ?? img }} style={styles.previewImg} />
//                     <TouchableOpacity style={styles.removeImgBtn} onPress={() => removeImage(index)}><MaterialCommunityIcons name="close-circle" size={20} color="#ef4444" /></TouchableOpacity>
//                   </View>
//                 ))}
//               </ScrollView>
//             )}
//           </View>

//           <TouchableOpacity style={styles.primaryBtn} onPress={addItemToBatch}>
//             <MaterialCommunityIcons name="plus-circle" size={24} color="#fff" />
//             <Text style={styles.primaryBtnText}>Add To Current Batch Array</Text>
//           </TouchableOpacity>

//           {saveError ? (
//             <View style={styles.errorBanner}>
//               <MaterialCommunityIcons name="alert" size={18} color="#dc2626" />
//               <Text style={styles.errorBannerText}>{saveError}</Text>
//             </View>
//           ) : null}

//           <View style={styles.summaryCard}>
//             <View style={styles.summaryHeader}>
//               <Text style={styles.summaryTitle}>CURRENT BATCH SUMMARY</Text>
//               <Text style={styles.summaryBadgeText}>{itemList.length} ITEMS</Text>
//             </View>
//             {itemList.length > 0 ? (
//               <View style={styles.summaryList}>
//                 {[...itemList].reverse().slice(0, 5).map((item) => (
//                   <View key={String(item._id)} style={styles.summaryItem}>
//                     <View style={{ flex: 1 }}>
//                       <Text style={styles.summaryItemName}>{item.name} ×{item.quantity}</Text>
//                       <Text style={styles.summaryItemMeta}>{item.category} · {item.size} · {item.condition}</Text>
//                     </View>
//                     <TouchableOpacity onPress={() => setItemList((prev) => prev.filter((i) => i._id !== item._id))}><MaterialCommunityIcons name="close-circle-outline" size={20} color="#475569" /></TouchableOpacity>
//                   </View>
//                 ))}
//               </View>
//             ) : <Text style={styles.emptySummaryText}>No items allocated yet</Text>}
//           </View>
//         </ScrollView>

//         {itemList.length > 0 && (
//           <View style={styles.floatingAction}>
//             <TouchableOpacity style={[styles.finalizeButton, saving && { opacity: 0.6 }]} onPress={finalizeBatch} disabled={saving}>
//               {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.finalizeButtonText}>CONFIRM & COMMIT SECURE BATCH ({itemList.length})</Text>}
//             </TouchableOpacity>
//           </View>
//         )}

//         <PickerModal visible={showItemTypePicker} title="Select Item Type Classification" data={itemTypes} onClose={() => setShowItemTypePicker(false)} onSelect={(type) => { if (type === 'Other') { setIsOtherItem(true); setCurrentItem({ ...currentItem, name: 'Other' }); } else { setIsOtherItem(false); setCurrentItem({ ...currentItem, name: type }); } }} />
//         <PickerModal visible={showColorPicker} title="Select Color Layout" data={colors} onClose={() => setShowColorPicker(false)} onSelect={(colorObj) => setCurrentItem({ ...currentItem, color: colorObj.name })} />
//       </View>
//     </KeyboardAvoidingView>
//   );

//   return (
//     <SafeAreaProvider>
//       <SafeAreaView style={styles.container}>
//         <StatusBar barStyle="dark-content" backgroundColor="#fff" />
//         <View style={styles.headerTop}>
//           <View>
//             <Text style={styles.headerTopTitle}>Categorization Panel</Text>
//             <Text style={[styles.headerTopSub, loggedInWorkerId && { color: '#6366f1' }]}>
//               {loggedInWorkerId ? `Operator ID: #${loggedInWorkerId}` : 'Terminal Node Verified'}
//             </Text>
//           </View>
//           <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}><MaterialCommunityIcons name="logout" size={24} color="#ef4444" /></TouchableOpacity>
//         </View>
        
//         <View style={{ flex: 1 }}>
//           {/* ✅ NEW: step 0 worker verify gate add kiya, baqi steps waise hi hain */}
//           {step === 0
//             ? renderStep0WorkerVerifyGate()
//             : step === 1
//             ? renderStep1BarcodeGate()
//             : step === 2
//             ? renderStep2DonationsList()
//             : renderStep3Form()}
//         </View>

//         {/* ✅ NEW: Worker QR scan camera modal (email match ke liye) */}
//         <Modal visible={isWorkerCameraOpen} animationType="slide" transparent={false}>
//           <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
//             {CameraScreen ? (
//               <CameraScreen
//                 actions={{ right: { toggleFlash: true } }}
//                 showFrame={true}
//                 scanBarcode={true}
//                 onReadCode={onWorkerCodeRead}
//                 hideControls={false}
//               />
//             ) : (
//               <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//                 <Text style={{ color: '#fff' }}>Camera Component Load Failed</Text>
//               </View>
//             )}
//             {workerVerifyLoading && (
//               <View style={styles.workerVerifyOverlay}>
//                 <ActivityIndicator size="large" color="#fff" />
//                 <Text style={{ color: '#fff', marginTop: 10, fontWeight: '700' }}>Verifying worker...</Text>
//               </View>
//             )}
//             <TouchableOpacity style={styles.closeCameraModalBtn} onPress={() => setIsWorkerCameraOpen(false)}>
//               <MaterialCommunityIcons name="close" size={20} color="#fff" />
//               <Text style={styles.closeCameraModalText}>ABORT SCANNING</Text>
//             </TouchableOpacity>
//           </SafeAreaView>
//         </Modal>

//         <Modal visible={isCameraOpen} animationType="slide" transparent={false}>
//           <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
//             {/* Conditional handling for camera in case component gets unmapped */}
//             {CameraScreen ? (
//               <CameraScreen
//                 actions={{ right: { toggleFlash: true } }}
//                 showFrame={true}
//                 scanBarcode={true}
//                 onReadCode={onCameraCodeRead} 
//                 hideControls={false}
//               />
//             ) : (
//               <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//                 <Text style={{ color: '#fff' }}>Camera Component Load Failed</Text>
//               </View>
//             )}
//             <TouchableOpacity style={styles.closeCameraModalBtn} onPress={() => setIsCameraOpen(false)}>
//               <MaterialCommunityIcons name="close" size={20} color="#fff" />
//               <Text style={styles.closeCameraModalText}>ABORT SCANNING</Text>
//             </TouchableOpacity>
//           </SafeAreaView>
//         </Modal>

//         {/* ✅ NEW: bottom tab sirf worker verify hone ke baad enable hoga (step 0 par disabled) */}
//         <View style={styles.bottomTab}>
//           <TouchableOpacity
//             style={styles.tabItem}
//             onPress={() => { if (isWorkerVerified) { setStep(1); setSelectedRequest(null); } }} // ✅ NEW: guard add kiya
//           >
//             <MaterialCommunityIcons name="view-dashboard" size={24} color={step > 0 && step < 3 ? '#6366f1' : '#94a3b8'} />
//             <Text style={[styles.tabLabelText, step > 0 && step < 3 && { color: '#6366f1' }]}>Dashboard</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={styles.tabItem}
//             onPress={() => { if (isWorkerVerified) navigation.navigate('Catagorization_History'); }} // ✅ NEW: guard add kiya
//           >
//             <MaterialCommunityIcons name="history" size={24} color="#94a3b8" />
//             <Text style={styles.tabLabelText}>History Registry</Text>
//           </TouchableOpacity>
//         </View>
//       </SafeAreaView>
//     </SafeAreaProvider>
//   );
// };

// // ─── Styles Block ────────────────────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f8fafc' },
//   headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 25, paddingVertical: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
//   headerTopTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
//   headerTopSub: { fontSize: 11, fontWeight: '700', color: '#94a3b8', marginTop: 2 },
//   logoutBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center' },
//   stepContent: { flex: 1, paddingHorizontal: 20 },
  
//   barcodeGateCard: { backgroundColor: '#fff', borderRadius: 28, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', elevation: 2 },
//   gateIconCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#f5f3ff', alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
//   gateTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b', marginBottom: 8 },
//   gateSubtitle: { fontSize: 12, color: '#64748b', textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  
//   openCameraTriggerBtn: { flexDirection: 'row', backgroundColor: '#6366f1', width: '100%', height: 55, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 10 },
//   openCameraTriggerText: { color: '#fff', fontSize: 13, fontWeight: '900' },
//   lineDivider: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
//   dividerText: { color: '#94a3b8', fontSize: 10, fontWeight: '800', marginHorizontal: 10 },

//   barcodeInputRow: { flexDirection: 'row', backgroundColor: '#f8fafc', paddingHorizontal: 15, height: 55, borderRadius: 18, borderWidth: 1.5, borderColor: '#e2e8f0', alignItems: 'center', width: '100%' },
//   barcodeSearchInput: { flex: 1, fontSize: 13, fontWeight: '700', color: '#1e293b', textAlign: 'center' },
//   gateActionBtn: { flexDirection: 'row', backgroundColor: '#1e293b', width: '100%', height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
//   gateActionText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  
//   closeCameraModalBtn: { position: 'absolute', bottom: 40, left: 20, right: 20, height: 55, backgroundColor: '#ef4444', borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
//   closeCameraModalText: { color: '#fff', fontWeight: '900', fontSize: 13 },

//   // ✅ NEW: worker verification loading overlay style
//   workerVerifyOverlay: {
//     position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
//     backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center',
//   },

//   miniBackBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 8, backgroundColor: '#f1f5f9', borderRadius: 10, marginRight: 8 },
//   miniBackText: { fontSize: 11, fontWeight: '700', color: '#475569', marginLeft: 4 },
//   searchWrapper: { paddingVertical: 10 },
//   searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 15, height: 55, borderRadius: 18, borderWidth: 1, borderColor: '#e2e8f0' },
//   searchInput: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#1e293b' },
//   sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 5, marginTop: 10 },
//   sectionTitle: { fontSize: 14, fontWeight: '800', color: '#1e293b', flex: 1 },
//   reqCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: 16, borderRadius: 24, marginBottom: 12 },
//   reqCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
//   reqIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#f5f3ff', alignItems: 'center', justifyContent: 'center' },
//   reqInfo: { marginLeft: 15, flex: 1 },
//   reqIdText: { fontSize: 14, fontWeight: '900', color: '#0f172a' },
//   reqRequester: { fontSize: 12, fontWeight: '700', color: '#475569', marginTop: 2 },
//   formNav: { flexDirection: 'row', alignItems: 'center', paddingVertical: 20 },
//   backCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
//   formNavText: { flex: 1, marginLeft: 15 },
//   formNavTitle: { fontSize: 16, fontWeight: '900', color: '#1e293b' },
//   formNavSubtitle: { fontSize: 11, fontWeight: '600', color: '#94a3b8' },
//   fieldGroup: { marginBottom: 20 },
//   fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
//   fieldLabel: { fontSize: 11, fontWeight: '800', color: '#6366f1' },
//   dropdownTrigger: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0', paddingHorizontal: 20, paddingVertical: 15 },
//   dropdownValue: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
//   inputHighlight: { backgroundColor: '#fff', borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0' },
//   mainInput: { paddingHorizontal: 20, paddingVertical: 15, fontSize: 13, fontWeight: '700', color: '#1e293b' },
//   threeColRow: { marginBottom: 15 },
//   specLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' },
//   chipBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#fff', marginRight: 8 },
//   chipBtnActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
//   chipBtnText: { fontSize: 12, fontWeight: '700', color: '#64748b' },
//   chipBtnTextActive: { color: '#fff' },
//   specsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
//   specItem: { flex: 1 },
//   specPicker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9' },
//   specValue: { fontSize: 13, fontWeight: '800', color: '#1e293b' },
//   qtyContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', padding: 4, justifyContent: 'space-between' },
//   qtyBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#f5f3ff', alignItems: 'center', justifyContent: 'center' },
//   qtyValue: { fontSize: 15, fontWeight: '900', color: '#0f172a' },
//   conditionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
//   condCard: { flex: 1, minWidth: width * 0.4, flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#fff', borderRadius: 20, borderWidth: 2, borderColor: '#f1f5f9', gap: 12 },
//   condIconBox: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
//   condLabel: { fontSize: 12, fontWeight: '800', color: '#64748b' },
//   photoActionRow: { flexDirection: 'row', gap: 12, marginBottom: 15 },
//   cameraActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6366f1', paddingVertical: 15, borderRadius: 20, gap: 8 },
//   cameraActionText: { color: '#fff', fontWeight: '800', fontSize: 13 },
//   galleryActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f3ff', paddingVertical: 15, borderRadius: 20, borderWidth: 1, borderColor: '#e2e8f0', gap: 8 },
//   galleryActionText: { color: '#6366f1', fontWeight: '800', fontSize: 13 },
//   imageList: { flexDirection: 'row' },
//   imagePreviewWrapper: { marginRight: 12, position: 'relative' },
//   previewImg: { width: 80, height: 80, borderRadius: 16 },
//   removeImgBtn: { position: 'absolute', top: -5, right: -5, backgroundColor: '#fff', borderRadius: 10 },
//   primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6366f1', paddingVertical: 18, borderRadius: 24, gap: 10, marginVertical: 10 },
//   primaryBtnText: { color: '#fff', fontSize: 14, fontWeight: '900' },
//   errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca', borderRadius: 14, padding: 14 },
//   errorBannerText: { color: '#dc2626', fontWeight: '700', fontSize: 12, flex: 1 },
//   summaryCard: { backgroundColor: '#1e293b', borderRadius: 28, padding: 20, marginTop: 20 },
//   summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
//   summaryTitle: { fontSize: 9, fontWeight: '900', color: '#94a3b8' },
//   summaryBadgeText: { fontSize: 9, fontWeight: '900', color: '#cbd5e1' },
//   summaryList: { gap: 10 },
//   summaryItem: { flexDirection: 'row', alignItems: 'center', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#334155' },
//   summaryItemName: { fontSize: 13, fontWeight: '800', color: '#fff' },
//   summaryItemMeta: { fontSize: 10, fontWeight: '600', color: '#64748b', marginTop: 2 },
//   emptySummaryText: { color: '#475569', textAlign: 'center', fontSize: 12 },
//   floatingAction: { position: 'absolute', bottom: 30, left: 0, right: 0, paddingHorizontal: 20 },
//   finalizeButton: { backgroundColor: '#10b981', paddingVertical: 20, borderRadius: 24, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', elevation: 6 },
//   finalizeButtonText: { color: '#fff', fontSize: 13, fontWeight: '900' },
//   bottomTab: { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
//   tabItem: { flex: 1, alignItems: 'center', gap: 4 },
//   tabLabelText: { fontSize: 11, fontWeight: '700', color: '#94a3b8' },
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 30 },
//   pickerModalContent: { backgroundColor: '#fff', borderRadius: 24, padding: 20, maxHeight: height * 0.6 },
//   pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
//   pickerTitle: { fontSize: 16, fontWeight: '900', color: '#1e293b' },
//   pickerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
//   pickerItemText: { fontSize: 14, fontWeight: '700', color: '#475569' },
//   colorDot: { width: 24, height: 24, borderRadius: 12, marginRight: 15 },
//   colorDotSmall: { width: 14, height: 14, borderRadius: 7 },
// });

// export default Catagorization_Dashboard;