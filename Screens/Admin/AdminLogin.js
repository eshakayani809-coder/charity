import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import APIbase from '../../APIbase';


const { width } = Dimensions.get('window');
const BASE_URL = `${APIbase.BASE_URL}/api/`;

const AdminLogin = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${BASE_URL}/SignUp/Login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Email: email.trim(),
          Password: password.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.Message || 'Login failed. Please check your credentials.');
        setLoading(false);
        return;
      }

      const { RoleId, WelcomeMessage, UserId, WarehouseId, Name } = data;

      // Restrict access to Admin (4), Dispatch (6), and Categorization (7)
      const allowedRoles = [4, 6, 7];
      if (!allowedRoles.includes(RoleId)) {
        setError('Access denied. This portal is for administrative staff only.');
        setLoading(false);
        return;
      }

      // Store user data
      await AsyncStorage.setItem('user', JSON.stringify(data));
      if (UserId) await AsyncStorage.setItem('userId', UserId.toString());
      if (WarehouseId) await AsyncStorage.setItem('WarehouseId', WarehouseId.toString());

      Alert.alert('Success', WelcomeMessage || `Welcome back, ${Name}`, [
        {
          text: 'OK',
          onPress: () => {
            if (RoleId === 4) {
              navigation.navigate('AdminDashboard', { user: data });
            } else if (RoleId === 6) {
              // Dispatching Officer
              navigation.navigate('WarehouseDashboard', { user: data });
            } else if (RoleId === 7) {
              // Categorizing Officer
              navigation.navigate('Catagorization_Dashboard', { user: data });
            }
          },
        },
      ]);

    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Header / Logo */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="shield-account" size={48} color="#fff" />
          </View>
          <Text style={styles.title}>Administrative Login</Text>
          <Text style={styles.subtitle}>Authorized Personnel Access Only</Text>
        </View>

        {/* Login Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>
          <Text style={styles.cardSubtitle}>Enter your credentials to access the dashboard</Text>

          {error ? (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons name="alert-circle" size={20} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} />
              <TextInput
                placeholder="staff@clothethepoor.com"
                placeholderTextColor="#94a3b8"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
              <TextInput
                placeholder="••••••••"
                placeholderTextColor="#94a3b8"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <MaterialCommunityIcons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#64748b"
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.loginBtn, loading && { opacity: 0.8 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginBtnText}>Secure Login</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>© 2026 ClotheThePoor. Internal Use Only.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { flex: 1, padding: 25, justifyContent: 'center' },
  backButton: { position: 'absolute', top: 50, left: 20, padding: 10 },
  header: { alignItems: 'center', marginBottom: 30 },
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#6366f1',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    elevation: 10,
    shadowColor: '#6366f1',
    shadowOpacity: 0.4,
    shadowRadius: 20
  },
  title: { fontSize: 26, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },
  subtitle: { fontSize: 13, fontWeight: '600', color: '#94a3b8', marginTop: 5 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 32,
    padding: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 25
  },
  cardTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  cardSubtitle: { fontSize: 12, fontWeight: '600', color: '#64748b', marginTop: 5, marginBottom: 20 },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#fee2e2',
    marginBottom: 15,
    gap: 8
  },
  errorText: { flex: 1, fontSize: 12, fontWeight: '700', color: '#ef4444' },

  inputGroup: { marginBottom: 15 },
  label: { fontSize: 10, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: 8, marginLeft: 5 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 18,
    paddingHorizontal: 15,
    height: 52
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, fontWeight: '700', color: '#1e293b' },

  loginBtn: {
    backgroundColor: '#6366f1',
    height: 55,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    elevation: 8,
    shadowColor: '#6366f1',
    shadowOpacity: 0.3,
    shadowRadius: 15
  },
  loginBtnText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 1 },

  roleContainer: { marginTop: 25, alignItems: 'center' },
  roleTitle: { fontSize: 11, fontWeight: '800', color: '#475569', marginBottom: 10, textTransform: 'uppercase' },
  roleRow: { flexDirection: 'row', gap: 8 },
  roleChip: { backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  roleText: { color: '#94a3b8', fontSize: 10, fontWeight: '800' },

  footerText: { textAlign: 'center', color: '#334155', fontSize: 11, fontWeight: '700', marginTop: 30 }
});

export default AdminLogin;
