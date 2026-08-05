import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';


const { width } = Dimensions.get('window');
// APNI IP ADDRESS CHECK KAREIN (ipconfig in cmd)
const BASE_URL = `${APIbase.BASE_URL}/api/`;

const WarehouseWorkerRegister = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Full name is required";
    if (!email.trim()) e.email = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(email.trim())) e.email = "Enter a valid email address";
    if (!password.trim()) e.password = "Password is required";
    else if (password.length < 6) e.password = "Password must be at least 6 characters";
    if (!phone.trim()) e.phone = "Phone number is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const roles = [
    { id: 6, name: 'Dispatching Officer', icon: 'truck-fast' },
    { id: 7, name: 'Categorizing Officer', icon: 'animation-outline' },
    { id: 10, name: 'Washing Worker', icon: 'washing-machine' },
    { id: 11, name: 'Repairing Worker', icon: 'tools' },
  ];
  const [selectedRole, setSelectedRole] = useState(roles[0]);

  // --- API CALL FUNCTION ---
  // const handleRegister = async () => {
  //   // 1. Basic Validation
  //   if (!validate()) {
  //     Alert.alert("Validation Error", "Please fill in all fields correctly.");
  //     return;
  //   }

  //   setLoading(true);
  //   try {
  //     // 2. Get Admin/Warehouse Data from Storage
  //     const userData = await AsyncStorage.getItem('user');
  //     const user = JSON.parse(userData);

  //     // 🔍 DEBUG LOG — Check Metro/console output to confirm WareHouseId is present.
  //     // Remove these two lines once you've confirmed everything works.
  //     console.log("🔍 FULL USER OBJECT FROM STORAGE:", JSON.stringify(user, null, 2));
  //     console.log("🔍 user.WarehouseId / WareHouseId:", user?.WarehouseId, user?.WareHouseId);

  //     // Logged-in admin's warehouse — handles both possible casings from the API
  //     const rawWarehouseId = user?.WarehouseId ?? user?.WareHouseId;
  //     const warehouseId = parseInt(rawWarehouseId, 10);

  //     // Logged-in admin's lat/long — fallback only applies here, NOT to WareHouseId
  //     const latitude = (user?.Latitude && Number(user.Latitude) !== 0) ? user.Latitude : 33.6844;
  //     const longitude = (user?.Longitude && Number(user.Longitude) !== 0) ? user.Longitude : 73.0479;

  //     if (!rawWarehouseId || isNaN(warehouseId) || warehouseId <= 0) {
  //       Alert.alert(
  //         "Error",
  //         "Warehouse ID not found in your session. Please log out and log in again as the warehouse admin."
  //       );
  //       setLoading(false);
  //       return;
  //     }

  //     // 3. API Request (Registering the user in users table using SignUpUser)
  //     const response = await fetch(`${BASE_URL}SignUp/SignUpUser`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         'Accept': 'application/json'
  //       },
  //       body: JSON.stringify({
  //         Name: name.trim(),
  //         Email: email.trim().toLowerCase(),
  //         Password: password,
  //         PhoneNo: phone.trim(),
  //         RoleId: selectedRole.id,
  //         Latitude: parseFloat(latitude) || 33.6844,
  //         Longitude: parseFloat(longitude) || 73.0479,
  //         WareHouseId: warehouseId // <--- Always the logged-in admin's warehouse
  //       }),
  //     });

  //     const result = await response.json();

  //     if (response.ok) {
  //       // Backend Login is HttpGet with query params
  //       const loginParams = new URLSearchParams({
  //         email: email.trim().toLowerCase(),
  //         password: password
  //       }).toString();

  //       const loginResponse = await fetch(`${BASE_URL}SignUp/Login?${loginParams}`, {
  //         method: 'GET',
  //         headers: { 'Accept': 'application/json' },
  //       });

  //       const loginResult = await loginResponse.json();

  //       if (loginResponse.ok) {
  //         const rawRoleId = loginResult.RoleId || loginResult.RoleID;
  //         const RoleId = Number(rawRoleId);
  //         const finalWarehouseId = loginResult.WareHouseId || loginResult.WarehouseId || warehouseId;

  //         // Save user session
  //         await AsyncStorage.setItem('user', JSON.stringify(loginResult));
  //         if (loginResult.UserId) await AsyncStorage.setItem('userId', loginResult.UserId.toString());
  //         if (finalWarehouseId) await AsyncStorage.setItem('WarehouseId', finalWarehouseId.toString());

  //         Alert.alert(
  //           "✅ Worker Registered!",
  //           `${selectedRole.name} registered and logged in successfully.`,
  //           [{
  //             text: "Continue",
  //             onPress: () => {
  //               // Navigate according to the role selected
  //               if (RoleId === 6) {
  //                 navigation.replace('Dispatching_Dashboard', { user: loginResult });
  //               } else if (RoleId === 7) {
  //                 navigation.replace('Catagorization_Dashboard', { user: loginResult });
  //               } else if (RoleId === 10) {
  //                 navigation.replace('Washing_dept', { user: loginResult });
  //               } else if (RoleId === 11) {
  //                 navigation.replace('Reparing_dept', { user: loginResult });
  //               } else {
  //                 navigation.replace('LoginScreen');
  //               }
  //             }
  //           }]
  //         );
  //       } else {
  //         // Registration ok but auto-login failed — just go to login screen
  //         Alert.alert(
  //           "✅ Registration Successful",
  //           "Worker has been registered. Please login with the new credentials.",
  //           [{ text: "Go to Login", onPress: () => navigation.replace('LoginScreen') }]
  //         );
  //       }
  //     } else {
  //       // Show proper server-side validation errors
  //       let errorMsg = "Something went wrong. Please try again.";
  //       if (result && result.Errors && Array.isArray(result.Errors)) {
  //         errorMsg = result.Errors.join("\n");
  //       } else if (result && result.Message) {
  //         errorMsg = result.Message;
  //       } else if (typeof result === 'string') {
  //         errorMsg = result;
  //       }
  //       Alert.alert("Registration Failed", errorMsg);
  //     }
  //   } catch (error) {
  //     console.error("Registration Error:", error);
  //     Alert.alert("Network Error", "Unable to connect to the server. Check your IP address and Wi-Fi connection.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  // --- API CALL FUNCTION ---
  const testFunction = async () => {
  const userData = await AsyncStorage.getItem('user');
  const user = JSON.parse(userData);
  console.log("🔍 USER OBJECT FROM STORAGE:", user.WarehouseId);
  }
  useEffect(() => {
    testFunction();
  }, []);
// --- API CALL FUNCTION ---
  const handleRegister = async () => {
    // 1. Basic Validation
    if (!validate()) {
      Alert.alert("Validation Error", "Please fill in all fields correctly.");
      return;
    }

    setLoading(true);
    try {
      // 2. Get Admin/Warehouse Data from Storage
  const userData = await AsyncStorage.getItem('user');
  const user = JSON.parse(userData);
  console.log("🔍 USER OBJECT FROM STORAGE:", user.WarehouseId);
      const response = await fetch(`${BASE_URL}SignUp/RegisterWarehouseWorker`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          Name: name.trim(),
          Email: email.trim().toLowerCase(),
          Password: password,
          PhoneNo: phone.trim(),
          Latitude: user.Latitude,
          Longitude: user.Longitude, 
          RoleId: selectedRole.id,
          WareHouseId: user.WarehouseId 
        }),
      });

      const result = await response.json();
      console.log("🔍 REGISTRATION RESULT:", result)  ;
      if (response.ok) {
        // Auto-Login process for the registered worker
      //   const loginParams = new URLSearchParams({
      //     email: email.trim().toLowerCase(),
      //     password: password
      //   }).toString();

      //   const loginResponse = await fetch(`${BASE_URL}SignUp/Login?${loginParams}`, {
      //     method: 'GET',
      //     headers: { 'Accept': 'application/json' },
      //   });

      //   const loginResult = await loginResponse.json();

      //   if (loginResponse.ok) {
      //     const rawRoleId = loginResult.RoleId || loginResult.RoleID;
      //     const RoleId = Number(rawRoleId);
      //     const finalWarehouseId = loginResult.WareHouseId || loginResult.WarehouseId || warehouseId;

      //     // Save user session safely
      //     await AsyncStorage.setItem('user', JSON.stringify(loginResult));
      //     if (loginResult.UserId) await AsyncStorage.setItem('userId', loginResult.UserId.toString());
      //     if (finalWarehouseId) await AsyncStorage.setItem('WarehouseId', finalWarehouseId.toString());

      //     Alert.alert(
      //       "✅ Worker Registered!",
      //       `${selectedRole.name} registered and logged in successfully.`,
      //       [{
      //         text: "Continue",
      //         onPress: () => {
      //           if (RoleId === 6) {
      //             navigation.replace('Dispatching_Dashboard', { user: loginResult });
      //           } else if (RoleId === 7) {
      //             navigation.replace('Catagorization_Dashboard', { user: loginResult });
      //           } else if (RoleId === 10) {
      //             navigation.replace('Washing_dept', { user: loginResult });
      //           } else if (RoleId === 11) {
      //             navigation.replace('Reparing_dept', { user: loginResult });
      //           } else {
      //             navigation.replace('LoginScreen');
      //           }
      //         }
      //       }]
      //     );
      //   } else {
      //     Alert.alert(
      //       "✅ Registration Successful",
      //       "Worker has been registered. Please login with the new credentials.",
      //       [{ text: "Go to Login", onPress: () => navigation.replace('LoginScreen') }]
      //     );
      //   }
      // } else {
      //   let errorMsg = "Something went wrong. Please try again.";
      //   if (result && result.Errors && Array.isArray(result.Errors)) {
      //     errorMsg = result.Errors.join("\n");
      //   } else if (result && result.Message) {
      //     errorMsg = result.Message;
      //   }
      //   Alert.alert("Registration Failed", errorMsg);
      Alert.alert("Success", "Worker registered successfully.");
    }
    } catch (error) {
      console.error("Registration Error:", error);
      Alert.alert("Network Error", "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.menuBtn}>
              <MaterialCommunityIcons name="arrow-left" size={28} color="#0f172a" />
            </TouchableOpacity>
            <View>
              <Text style={styles.title}>Add Personnel</Text>
              <Text style={styles.subtitle}>Register Warehouse Staff</Text>
            </View>
          </View>

          {/* FORM CARD */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Worker Credentials</Text>

            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={[styles.inputContainer, errors.name && styles.inputErrorBorder]}>
                <MaterialCommunityIcons name="account-circle-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter full name"
                  placeholderTextColor="#94a3b8"
                  value={name}
                  onChangeText={(val) => {
                    setName(val);
                    if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                  }}
                />
              </View>
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Email Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={[styles.inputContainer, errors.email && styles.inputErrorBorder]}>
                <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter email address"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                  }}
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            {/* Security Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Security Password</Text>
              <View style={[styles.inputContainer, errors.password && styles.inputErrorBorder]}>
                <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter password (min 6 chars)"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (errors.password) setErrors(prev => ({ ...prev, password: null }));
                  }}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <MaterialCommunityIcons name={showPassword ? "eye-off" : "eye"} size={20} color="#94a3b8" />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={[styles.inputContainer, errors.phone && styles.inputErrorBorder]}>
                <MaterialCommunityIcons name="phone-outline" size={20} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter phone number"
                  placeholderTextColor="#94a3b8"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={(val) => {
                    setPhone(val);
                    if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
                  }}
                />
              </View>
              {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
            </View>
          </View>

          {/* ROLE CARD */}
          <View style={[styles.sectionCard, { marginTop: 20 }]}>
            <Text style={styles.sectionTitle}>Assign Operations Role</Text>
            <TouchableOpacity style={styles.rolePicker} onPress={() => setRoleModalVisible(true)}>
              <View style={styles.roleInfo}>
                <View style={styles.roleIconBox}>
                  <MaterialCommunityIcons name={selectedRole.icon} size={22} color="#10B981" />
                </View>
                <Text style={styles.roleText}>{selectedRole.name}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-down" size={24} color="#cbd5e1" />
            </TouchableOpacity>
          </View>

          {/* REGISTER BUTTON */}
          <TouchableOpacity
            style={[styles.mainBtn, loading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.mainBtnText}>CONFIRM REGISTRATION</Text>
                <MaterialCommunityIcons name="check-decagram" size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* ROLE MODAL */}
      <Modal visible={roleModalVisible} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setRoleModalVisible(false)} activeOpacity={1}>
          <View style={styles.roleModalContent}>
            <Text style={styles.modalHeader}>Select Job Function</Text>
            {roles.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.roleOption, selectedRole.id === r.id && styles.activeRoleOption]}
                onPress={() => { setSelectedRole(r); setRoleModalVisible(false); }}
              >
                <MaterialCommunityIcons
                  name={r.icon}
                  size={24}
                  color={selectedRole.id === r.id ? "#10B981" : "#64748b"}
                />
                <Text style={[styles.roleOptionText, selectedRole.id === r.id && styles.activeRoleText]}>
                  {r.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 20, paddingTop: 40 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  menuBtn: { marginRight: 15 },
  title: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  subtitle: { color: '#64748b', fontSize: 13 },
  sectionCard: { backgroundColor: '#fff', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#f1f5f9', elevation: 2 },
  sectionTitle: { fontSize: 11, fontWeight: '900', color: '#64748b', marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1 },
  inputGroup: { marginBottom: 15 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: '#475569', marginBottom: 6, marginLeft: 2 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 15, paddingHorizontal: 15, height: 55, borderWidth: 1, borderColor: '#eff6ff' },
  inputErrorBorder: { borderColor: '#ef4444' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: '#1e293b', fontWeight: '600' },
  errorText: { color: '#ef4444', fontSize: 11, marginTop: 4, marginLeft: 5, fontWeight: '600' },
  rolePicker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: 12, borderRadius: 15, borderWidth: 1, borderColor: '#eff6ff' },
  roleInfo: { flexDirection: 'row', alignItems: 'center' },
  roleIconBox: { width: 40, height: 40, backgroundColor: '#ecfdf5', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  roleText: { fontWeight: '800', color: '#1e293b' },
  mainBtn: { backgroundColor: '#10B981', flexDirection: 'row', height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 30, gap: 10, elevation: 4 },
  mainBtnText: { color: '#fff', fontWeight: '900', fontSize: 14, letterSpacing: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'flex-end' },
  roleModalContent: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 30 },
  modalHeader: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  roleOption: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 20, marginBottom: 10 },
  activeRoleOption: { backgroundColor: '#ecfdf5', borderWidth: 1, borderColor: '#10B981' },
  roleOptionText: { marginLeft: 15, fontSize: 16, fontWeight: '700', color: '#64748b' },
  activeRoleText: { color: '#10B981' }
});

export default WarehouseWorkerRegister;