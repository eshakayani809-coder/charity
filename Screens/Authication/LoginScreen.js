// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   Alert,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   Dimensions,
//   ImageBackground,
//   StatusBar,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import APIbase from '../../APIbase';



// const { width, height } = Dimensions.get('window');
// const BASE_URL = `${APIbase.BASE_URL}/api/`;

// export default function LoginScreen({ navigation }) {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [showPass, setShowPass] = useState(false);
//   const handleLogin = async () => {
//     if (!email.trim() || !password.trim()) {
//       Alert.alert('Validation Error', 'Email and password are required.');
//       return;
//     }

//     setLoading(true);
//     try {
//       const url = `${BASE_URL}/SignUp/Login`;

//       const response = await fetch(url, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           Email: email.trim(),
//           Password: password.trim(),
//         }),
//       });

//       const text = await response.text();
//       console.log('RAW RESPONSE:', text);

//       let data;
//       try {
//         data = JSON.parse(text);
//       } catch (e) {
//         throw new Error('Server did not return valid JSON');
//       }

//       if (!response.ok) {
//         Alert.alert('Login Failed', data?.Message || 'Invalid credentials');
//         return;
//       }

//       // 1. FIX: Handle potential case differences (RoleId vs RoleID)
//       const rawRoleId = data.RoleId || data.RoleID;
//       const RoleId = Number(rawRoleId); // 2. FIX: Convert to Number for safe comparison

//       const { WelcomeMessage, UserId, WarehouseId, WareHouseId } = data;
//       const finalWarehouseId = WarehouseId || WareHouseId;

//       console.log('Detected Role ID:', RoleId); // Debugging log

//       // Save user session
//       await AsyncStorage.setItem('user', JSON.stringify(data));
//       if (UserId) await AsyncStorage.setItem('userId', UserId.toString());
//       if (finalWarehouseId) await AsyncStorage.setItem('WarehouseId', finalWarehouseId.toString());

//       Alert.alert('Success', WelcomeMessage || 'Login successful', [
//         {
//           text: 'OK',
//           onPress: () => {
//             // Use Number comparison for all cases
//             if (RoleId === 1) {
//               navigation.navigate('DonorDashboardScreen', { user: data });
//             } else if (RoleId === 2) {
//               navigation.navigate('DoneeDashboard', { user: data });
//             } else if (RoleId === 3) {
//               navigation.navigate('RiderDashboard', { user: data });
//             } else if (RoleId === 4) {
//               navigation.navigate('AdminDashboard', { user: data });
//             } else if (RoleId === 5) {
//               navigation.navigate('WarehouseDashboard', { user: data });
//             } else if (RoleId === 6) {
//               navigation.navigate('Dispatching_Dashboard', { user: data });
//             } else if (RoleId === 7) {
//               navigation.navigate('Catagorization_Dashboard', { user: data });
//             }
//             else if (RoleId === 10) {
//               // Ensure these names match your App.js Navigator exactly
//               navigation.navigate('Washing_dept', { user: data });
//             }
//             else if (RoleId === 11) {
//               // Ensure these names match your App.js Navigator exactly
//               navigation.navigate('Reparing_dept', { user: data });
//             }
//             else {
//               // 3. FIX: Show the actual RoleId in the alert so you can see what is wrong
//               Alert.alert('Access Denied', `Role ${rawRoleId} does not have mobile app access.`);
//             }
//           },
//         },
//       ]);
//     } catch (error) {
//       Alert.alert('Network Error', 'Could not connect to the server.');
//       console.error('Login error:', error);
//     } finally {
//       setLoading(false);
//     }
//   };


//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

//       <View style={styles.overlay} />
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         style={styles.keyboardView}
//       >
//         <ScrollView
//           contentContainerStyle={styles.scrollContent}
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//         >
//           {/* Logo Section */}
//           <View style={styles.header}>
//             <View style={styles.logoContainer}>
//               <MaterialCommunityIcons name="hand-heart" size={50} color="#10B981" />
//             </View>
//             <Text style={styles.brandText}>
//               Charity <Text style={styles.brandHighlight}>Cloth</Text> The Poor
//             </Text>
//             <Text style={styles.tagline}>Clothe the Poor, Change a Life</Text>
//           </View>

//           {/* Login Card */}
//           <View style={styles.card}>
//             <Text style={styles.cardTitle}>Welcome Back</Text>
//             <Text style={styles.cardSubtitle}>Sign in to continue your impact</Text>

//             <View style={styles.inputGroup}>
//               <Text style={styles.label}>Email Address</Text>
//               <View style={styles.inputWrapper}>
//                 <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} />
//                 <TextInput
//                   style={styles.input}
//                   placeholder="example@mail.com"
//                   placeholderTextColor="#94a3b8"
//                   keyboardType="email-address"
//                   autoCapitalize="none"
//                   value={email}
//                   onChangeText={setEmail}
//                 />
//               </View>
//             </View>

//             <View style={styles.inputGroup}>
//               <Text style={styles.label}>Password</Text>
//               <View style={styles.inputWrapper}>
//                 <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
//                 <TextInput
//                   style={styles.input}
//                   placeholder="••••••••"
//                   placeholderTextColor="#94a3b8"
//                   secureTextEntry={!showPass}
//                   autoCapitalize="none"
//                   value={password}
//                   onChangeText={setPassword}
//                 />
//                 <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeIcon}>
//                   <MaterialCommunityIcons
//                     name={showPass ? "eye-off-outline" : "eye-outline"}
//                     size={20}
//                     color="#64748b"
//                   />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <TouchableOpacity
//               style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
//               onPress={handleLogin}
//               disabled={loading}
//               activeOpacity={0.8}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#fff" />
//               ) : (
//                 <>
//                   <Text style={styles.loginBtnText}>SIGN IN</Text>
//                   <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" style={{ marginLeft: 10 }} />
//                 </>
//               )}
//             </TouchableOpacity>

//             <View style={styles.footer}>
//               <Text style={styles.footerText}>New to the community? </Text>
//               <TouchableOpacity onPress={() => navigation.navigate('RegisterScreen')}>
//                 <Text style={styles.signupText}>Join Now</Text>
//               </TouchableOpacity>
//             </View>

//             <TouchableOpacity
//               onPress={() => navigation.navigate('AdminLogin')}
//               style={styles.adminBtn}
//             >
//               <Text style={styles.adminBtnText}>Super Admin Access</Text>
//             </TouchableOpacity>
//           </View>
//         </ScrollView>
//       </KeyboardAvoidingView>

//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   bgImage: { width: width, height: height },
//   overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.75)' },
//   keyboardView: { flex: 1 },
//   scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 25 },
//   header: { alignItems: 'center', marginBottom: 40 },
//   logoContainer: {
//     width: 90,
//     height: 90,
//     borderRadius: 45,
//     backgroundColor: 'rgba(255, 255, 255, 0.95)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 20,
//     shadowColor: '#10B981',
//     shadowOffset: { width: 0, height: 10 },
//     shadowOpacity: 0.3,
//     shadowRadius: 15,
//     elevation: 10,
//   },
//   brandText: {
//     fontSize: 28,
//     color: '#fff',
//     fontWeight: '300',
//     fontStyle: 'italic',
//     letterSpacing: 1,
//   },
//   brandHighlight: { color: '#10B981', fontWeight: '800' },
//   tagline: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 13, marginTop: 5, letterSpacing: 0.5, fontWeight: '600' },
//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 30,
//     padding: 30,
//     width: '100%',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 20 },
//     shadowOpacity: 0.2,
//     shadowRadius: 30,
//     elevation: 20,
//   },
//   cardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', textAlign: 'center' },
//   cardSubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 30, marginTop: 5 },
//   inputGroup: { marginBottom: 20 },
//   label: { fontSize: 12, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, marginLeft: 5 },
//   inputWrapper: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#f8fafc',
//     borderRadius: 15,
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     paddingHorizontal: 15,
//   },
//   inputIcon: { marginRight: 10 },
//   input: { flex: 1, height: 55, fontSize: 15, color: '#0f172a', fontWeight: '600' },
//   eyeIcon: { padding: 5 },
//   loginBtn: {
//     backgroundColor: '#10B981',
//     height: 55,
//     borderRadius: 15,
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 10,
//     shadowColor: '#10B981',
//     shadowOffset: { width: 0, height: 5 },
//     shadowOpacity: 0.3,
//     shadowRadius: 10,
//     elevation: 5,
//   },
//   loginBtnDisabled: { opacity: 0.6 },
//   loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
//   footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
//   footerText: { color: '#64748b', fontSize: 14 },
//   signupText: { color: '#10B981', fontWeight: '800', fontSize: 14 },
//   adminBtn: { marginTop: 25, alignSelf: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9', width: '100%', alignItems: 'center' },
//   adminBtnText: { color: '#94a3b8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, textDecorationLine: 'underline' },
// });

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  ImageBackground,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';


const { width, height } = Dimensions.get('window');
const BASE_URL = `${APIbase.BASE_URL}/api/`;

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Validation Error', 'Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      const url = `${BASE_URL}/SignUp/Login`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Email: email.trim(),
          Password: password.trim(),
        }),
      });

      const text = await response.text();
      console.log('RAW RESPONSE:', text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('Server did not return valid JSON');
      }

      if (!response.ok) {
        Alert.alert('Login Failed', data?.Message || 'Invalid credentials');
        return;
      }

      // 1. FIX: Handle potential case differences (RoleId vs RoleID)
      const rawRoleId = data.RoleId || data.RoleID;
      const RoleId = Number(rawRoleId); // 2. FIX: Convert to Number for safe comparison

      const { WelcomeMessage, UserId, WarehouseId, WareHouseId } = data;
      const finalWarehouseId = WarehouseId || WareHouseId;

      console.log('Detected Role ID:', RoleId); // Debugging log

      // Save user session
      await AsyncStorage.setItem('user', JSON.stringify(data));
      if (UserId) await AsyncStorage.setItem('userId', UserId.toString());
      if (finalWarehouseId) await AsyncStorage.setItem('WarehouseId', finalWarehouseId.toString());

      Alert.alert('Success', WelcomeMessage || 'Login successful', [
        {
          text: 'OK',
          onPress: () => {
            // Use Number comparison for all cases
            if (RoleId === 1) {
              navigation.navigate('DonorDashboardScreen', { user: data });
            } else if (RoleId === 2) {
              navigation.navigate('DoneeDashboard', { user: data });
            } else if (RoleId === 3) {
              navigation.navigate('RiderDashboard', { user: data });
            } else if (RoleId === 4) {
              navigation.navigate('AdminDashboard', { user: data });
            } else if (RoleId === 5) {
              navigation.navigate('WarehouseDashboard', { user: data });
            } else if (RoleId === 6) {
              navigation.navigate('Dispatching_Dashboard', { user: data });
            } else if (RoleId === 7) {
              navigation.navigate('Catagorization_Dashboard', { user: data });
            }
            else if (RoleId === 10) {
              // Ensure these names match your App.js Navigator exactly
              navigation.navigate('Washing_dept', { user: data });
            }
            else if (RoleId === 11) {
              // Ensure these names match your App.js Navigator exactly
              navigation.navigate('Reparing_dept', { user: data });
            }
            else {
              // 3. FIX: Show the actual RoleId in the alert so you can see what is wrong
              Alert.alert('Access Denied', `Role ${rawRoleId} does not have mobile app access.`);
            }
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the server.');
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };


  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground
        source={require('../../assets/onboarding_donate_clothes_1778534759412.png')}
        style={styles.bgImage}
        blurRadius={3}
      >
        <View style={styles.overlay} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo Section */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <MaterialCommunityIcons name="hand-heart" size={50} color="#10B981" />
              </View>
              <Text style={styles.brandText}>
                Charity <Text style={styles.brandHighlight}>Cloth</Text> The Poor
              </Text>
              <Text style={styles.tagline}>Clothe the Poor, Change a Life</Text>
            </View>

            {/* Login Card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Welcome Back</Text>
              <Text style={styles.cardSubtitle}>Sign in to continue your impact</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="example@mail.com"
                    placeholderTextColor="#94a3b8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPass}
                    autoCapitalize="none"
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeIcon}>
                    <MaterialCommunityIcons
                      name={showPass ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#64748b"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.loginBtnText}>SIGN IN</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" style={{ marginLeft: 10 }} />
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>New to the community? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('RegisterScreen')}>
                  <Text style={styles.signupText}>Join Now</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => navigation.navigate('AdminLogin')}
                style={styles.adminBtn}
              >
                <Text style={styles.adminBtnText}>Super Admin Access</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgImage: { width: width, height: height },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.75)' },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 25 },
  header: { alignItems: 'center', marginBottom: 40 },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  brandText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  brandHighlight: { color: '#10B981', fontWeight: '800' },
  tagline: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 13, marginTop: 5, letterSpacing: 0.5, fontWeight: '600' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 30,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 20,
  },
  cardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', textAlign: 'center' },
  cardSubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 30, marginTop: 5 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 12, fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: 8, marginLeft: 5 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 15,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 55, fontSize: 15, color: '#0f172a', fontWeight: '600' },
  eyeIcon: { padding: 5 },
  loginBtn: {
    backgroundColor: '#10B981',
    height: 55,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  footerText: { color: '#64748b', fontSize: 14 },
  signupText: { color: '#10B981', fontWeight: '800', fontSize: 14 },
  adminBtn: { marginTop: 25, alignSelf: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9', width: '100%', alignItems: 'center' },
  adminBtnText: { color: '#94a3b8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, textDecorationLine: 'underline' },
});