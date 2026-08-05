# 📚 FYP 2 - Complete Project Documentation & Code Guide
**Project Name**: Food & Clothing Donation & Dispatch System  
**Author**: Antigravity Assistant  
**Target Audience**: Beginner Level / FYP Presentation & Viva Preparation  

---

## 📋 Table of Contents
1. [Project Overview & System Roles](#1-project-overview--system-roles)
2. [End-to-End System Workflow](#2-end-to-end-system-workflow)
3. [QR Code System Architecture](#3-qr-code-system-architecture)
4. [React Native Fundamentals & Syntax Guide (Beginner Friendly)](#4-react-native-fundamentals--syntax-guide-beginner-friendly)
   - 4.1 UI Components (`View`, `Text`, `TouchableOpacity`, `TextInput`, `Image`, `ScrollView`, `SafeAreaView`)
   - 4.2 Styling (`StyleSheet.create`)
   - 4.3 Navigation (`navigation.navigate`, `route.params`)
   - 4.4 React Hooks (`useState`, `useEffect`, `useRef`)
   - 4.5 Modals (`Modal`)
   - 4.6 API Integration (`fetch`, `async/await`, `JSON.stringify`, `APIbase.js`)
   - 4.7 Local Storage (`AsyncStorage`)
   - 4.8 Generating QR Codes (`react-native-qrcode-svg`)
   - 4.9 Gallery Downloads (`RNFS` & `CameraRoll`)
   - 4.10 Camera Scanner (`react-native-camera-kit`)
5. [Key Project Screens Explanation & File Locations](#5-key-project-screens-explanation--file-locations)
6. [FYP Viva & Presentation FAQs (Questions & Answers)](#6-fyp-viva--presentation-faqs-questions--answers)

---

## 1. Project Overview & System Roles

Yeh application ek **Donation Management & Quality Rating System** hai jo kapde aur rashan/food donate karne, warehouse mein sort/categorize karne, donees tak dispatch karne, aur rating submit karne ke liye banayi gayi hai.

### System Roles:
1. **Donor (Donation Karne Wala)**:
   - Apne kapde ya rashan add karta hai (Image upload, condition, category select karke).
2. **Categorization Officer (Sorting Worker)**:
   - Inventory item ko receive karke inspect karta hai, quality grade deta hai, aur database mein item ka QR code (`OfficerQrCode` / `QRCode`) assign karta hai.
3. **Warehouse Worker / Admin**:
   - Items ko warehouse stock mein store karta hai aur donee requests ko approve karta hai.
4. **Dispatching Officer (Packaging & Shipping Worker)**:
   - Donee request ke mutabiq items batch banata hai, `PackageQrCode` (e.g., `DISPATCH_PKG_101`) generate karke DB mein save karta hai aur dispatch karta hai.
5. **Donee (Help Receive Karne Wala)**:
   - History dekh sakta hai, Package QR code download karke scan karta hai, items breakdown dekhta hai, aur Categorization Officer aur Dispatch Worker dono ko **Ratings & Feedback** deta hai.

---

## 2. End-to-End System Workflow

```
[Donor] Adds Donation 
      │
      ▼
[Categorization Officer] Inspects item ──► Generates Inventory QRCode in DB
      │
      ▼
[Warehouse] Stocked & Approved for Donee Request
      │
      ▼
[Dispatching Officer] Dispatches Package ──► Generates PackageQrCode in DB
      │
      ▼
[Donee] Opens DoneeHistory ──► Clicks "Rate This Delivery"
      │
      ▼
[RatingScreen] 
   ├─► Download Package QR -> Scan Package QR -> Unlocks Package Items Modal
   └─► Download Item QR -> Scan Item QR -> Opens Categorization Worker Rating Modal
      │
      ▼
[API Submit] Ratings & Feedback saved in DB (Rating/SubmitRatings)
```

---

## 3. QR Code System Architecture

Is project mein **3 Types ke QR Codes** use ho rahe hain:

| QR Code Type | Database Column | String Format Example | Where Created / Used |
| :--- | :--- | :--- | :--- |
| **1. Officer Identity QR** | N/A (User ID) | `OFFICER-ID:7` | Categorization Officer screen login session verification ke liye |
| **2. Database Inventory Item QR** | `Inventory.QRCode` / `Inventory.OfficerQrCode` | `ITEM_QR_102` | Item level sorting & categorization worker track karne ke liye |
| **3. Dispatch Package QR** | `DispatchRecord.PackageQrCode` / `DoneeRequest.PackageQrCode` | `DISPATCH_PKG_15` | Poore dispatch package ko scan karke items unlock karne ke liye |

---

## 4. React Native Fundamentals & Syntax Guide (Beginner Friendly)

### 4.1 UI Components

React Native mein layout banane ke liye core components use hote hain:

```javascript
import React from 'react';
import { View, Text, TouchableOpacity, TextInput, Image, ScrollView, SafeAreaView } from 'react-native';

const BasicExample = () => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
      <ScrollView>
        {/* View ek container/div ki tarah hai */}
        <View style={{ padding: 20 }}>

          {/* Text paragraph ya title likhne ke liye */}
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#0f172a' }}>
            Hello World!
          </Text>

          {/* TextInput user se text input lene ke liye */}
          <TextInput
            placeholder="Feedback likhein..."
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginTop: 10 }}
          />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
```

---

### 4.2 Styling (`StyleSheet.create`)

React Native mein CSS styles `StyleSheet.create({})` ke zariye likhe jaate hain:

```javascript
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 3, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
});
```

---

### 4.3 Navigation (`navigation.navigate`, `route.params`)

Ek screen se doosri screen par jaane aur data bhejne ke liye React Navigation use hota hai:

#### Screen 1: Data Bhejna (`DoneeHistory.js`)
```javascript
// Data doosri screen ko pass karna
navigation.navigate('RatingScreen', {
  doneeRequestId: 15,
  doneeRequest: itemData,
});
```

#### Screen 2: Data Receive Karna (`RatingScreen.js`)
```javascript
const RatingScreen = ({ navigation, route }) => {
  // Params se data read karna
  const { doneeRequestId, doneeRequest } = route.params || {};

  console.log("Received Request ID:", doneeRequestId);
};
```

---

### 4.4 React Hooks (`useState`, `useEffect`, `useRef`)

#### `useState` (Variable/State Save Karna)
```javascript
import React, { useState } from 'react';

// State define karna (Default value = 5)
const [rating, setRating] = useState(5);
const [feedback, setFeedback] = useState('');

// State update karna:
setRating(4);
setFeedback('Acha kapda tha');
```

#### `useEffect` (Screen Load Hotay Hi Code Chalana)
```javascript
import React, { useEffect } from 'react';

useEffect(() => {
  // Screen load hone par API call karna ya data load karna
  fetchDataFromAPI();
}, []); // Empty array `[]` matlab sirf 1 baar chalega jab screen load hogi
```

#### `useRef` (DOM Ref ya Guard Variable Save Karna)
```javascript
import React, { useRef } from 'react';

// Scanner double fire na ho uske liye ref guard
const alreadyScanned = useRef(false);

// QR Code SVG ref
const qrPackageRef = useRef(null);
```

---

### 4.5 Modals (`Modal`)

Popup screen ya overlay kholne ke liye `Modal` component use hota hai:

```javascript
import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';

const ModalExample = () => {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View>
      {/* Modal Kholne Ka Button */}
      <TouchableOpacity onPress={() => setModalVisible(true)}>
        <Text>Open Modal</Text>
      </TouchableOpacity>

      {/* Popup Modal */}
      <Modal
        visible={modalVisible}
        transparent={true} // Screen blurred / semi-transparent dikhane ke liye
        animationType="slide" // Slide up animation
        onRequestClose={() => setModalVisible(false)} // Android back button handle karna
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#fff', padding: 20, borderRadius: 16 }}>
            <Text>Yeh Modal Ka Content Hai!</Text>

            {/* Modal Band Karne Ka Button */}
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text>Close Modal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};
```

---

### 4.6 API Integration (`fetch`, `async/await`, `APIbase.js`)

Is project mein ASP.NET Core backend API se connect hone ke liye standard `fetch` call hoti hai:

#### Backend URL Base (`APIbase.js`):
```javascript
// APIbase.js
const APIbase = {
  BASE_URL: 'http://192.168.0.102/FB'
};
export default APIbase;
```

#### POST Request Example (Rating Submit Karna):
```javascript
import APIbase from '../../APIbase';

const submitDataToAPI = async () => {
  try {
    const response = await fetch(`${APIbase.BASE_URL}/api/Rating/SubmitRatings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        DoneeRequestId: 15,
        PackagingRating: 5,
        PackagingFeedback: 'Bohot achi packaging thi',
      }),
    });

    if (response.ok) {
      alert("Rating submitted successfully!");
    }
  } catch (error) {
    console.log("API Error:", error);
  }
};
```

---

### 4.7 Local Storage (`AsyncStorage`)

Phone memory mein temporary data save rakhne ke liye `AsyncStorage` use hota hai:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. Data Save Karna (Set Item)
await AsyncStorage.setItem('pending_rating_data', JSON.stringify(dataArray));

// 2. Data Read Karna (Get Item)
const savedData = await AsyncStorage.getItem('pending_rating_data');
if (savedData) {
  const parsedData = JSON.parse(savedData);
  console.log("Loaded Saved Data:", parsedData);
}

// 3. Data Delete Karna (Remove Item)
await AsyncStorage.removeItem('pending_rating_data');
```

---

### 4.8 Generating QR Codes (`react-native-qrcode-svg`)

String text ko live QR Barcode image mein convert karne ke liye:

```javascript
import QRCode from 'react-native-qrcode-svg';

<QRCode
  value="DISPATCH_PKG_101" // Any string text
  size={120} // Width & height in pixels
  backgroundColor="#ffffff"
  color="#0f172a"
  getRef={(ref) => { qrRef.current = ref; }} // Ref for downloading PNG
/>
```

---

### 4.9 Gallery Downloads (`RNFS` & `CameraRoll`)

QR Code ko PNG image bana kar Phone Gallery mein save karne ka tarika:

```javascript
import RNFS from 'react-native-fs';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';

const saveQrToGallery = (qrRef) => {
  if (!qrRef.current) return;

  // 1. Convert SVG QR Code to Base64 Image
  qrRef.current.toDataURL(async (base64Data) => {
    // 2. Create Temp File Path
    const filePath = `${RNFS.CachesDirectoryPath}/my_qr_${Date.now()}.png`;

    // 3. Write Base64 string to temporary file
    await RNFS.writeFile(filePath, base64Data, 'base64');

    // 4. Save file to Gallery Album
    await CameraRoll.save(filePath, { type: 'photo', album: 'MyQRCodes' });

    alert("QR Code saved to Gallery successfully!");
  });
};
```

---

### 4.10 Camera Scanner (`react-native-camera-kit`)

Phone camera se QR Code scan karne ka code:

```javascript
import { Camera } from 'react-native-camera-kit';

<Camera
  scanBarcode={true} // Enable QR/Barcode scanning mode
  onReadCode={(event) => {
    // QR code se mila string value
    const scannedString = event?.nativeEvent?.codeStringValue || event?.codeStringValue;
    console.log("Scanned QR Code:", scannedString);
  }}
  showFrame={false}
  laserColor="transparent"
  style={StyleSheet.absoluteFill}
/>
```

---

## 5. Key Project Screens Explanation & File Locations

| Screen Name | Path in Project | Main Functionality |
| :--- | :--- | :--- |
| **DoneeHistory** | `Screens/Donee/DoneeHistory.js` | Delivered requests list dikhata hai, "Rate This Delivery" button se Donee ko rating screen par bhejta hai. |
| **RatingScreen** | `Screens/Donee/RatingScreen.js` | Dispatch Package Card, Package QR Code download & scan, Item QR Code download & scan, aur Categorization & Packaging Ratings submit karta hai. |
| **Dispatching_Items** | `Screens/DispatchingOfficer/Dispatching_Items.js` | Dispatching officer items select karke batch banata hai aur `PackageQrCode` backend DB mein create dispatch request ke sath bhejta hai. |
| **Catagorization_Dashboard** | `Screens/Catagorization_officer/Catagorization_Dashboard.js` | Categorization officer login verification QR code generate & scan karta hai aur items categorize karke Inventory QRCode DB mein add karta hai. |
| **APIbase** | `APIbase.js` | Central backend API IP Address & Port configuration. |

---

## 6. FYP Viva & Presentation FAQs (Questions & Answers)

### Q1: Aapke project mein Rating System kaise kaam karta hai?
> **Answer**: Hamare project mein 2-level rating system hai:
> 1. **Dispatching & Packaging Rating**: Donee poore package ki packaging quality aur dispatching worker ko rate karta hai.
> 2. **Categorization & Sorting Rating**: Donee har item ko alag se scan karke us item ke specific Categorization Worker ki sorting quality ko rate karta hai.

### Q2: Package QR Code aur Item QR Code mein kya farq hai?
> **Answer**: 
> - **Package QR Code** (`DISPATCH_PKG_{RequestId}`): Entire package dispatch record ka QR hai jisko scan karne se package ke tamam items breakdown unlock ho jate hain.
> - **Item QR Code** (`Inventory.OfficerQrCode` / `QRCode`): Har single clothing/donation item ka individual database QR code hai jisko scan karne se us item ka specific Categorization Worker rating screen khulta hai.

### Q3: Scanner camera instant QR detect kaise karta hai?
> **Answer**: Ham `react-native-camera-kit` library ka `<Camera scanBarcode={true} onReadCode={...} />` component use kar rahe hain jo camera stream ke har frame ko process karke QR code text read kar leta hai.

### Q4: Batch Items QR Code List aur Gallery Download kaise kaam karta hai?
> **Answer**: Package Items Breakdown Modal ke top par **"View & Download All Items QR List"** button dalkar ek dedicated Modal banaya gaya hai. Yeh modal package ke tamam items ke QR codes, Inventory IDs (#102) aur Worker IDs ke sath list format mein dikhata hai. **"DOWNLOAD ALL QRS TO GALLERY"** button ek click par tamam items ke QR codes PNG bana kar phone gallery mein save kar deta hai (`RNFS` & `CameraRoll`).

---
*End of Documentation File*
