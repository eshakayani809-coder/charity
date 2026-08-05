import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import APIbase from '../../APIbase';


// --- API Configuration ---
const BASE_URL = `${APIbase.BASE_URL}/api/`;

const sendBroadcast = async (message, wareHouseId) => {
  try {
    const response = await fetch(`${BASE_URL}Api/Warehouse/Create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        Message: message,
        WareHouseId: wareHouseId ?? null,
      })
    });

    const textData = await response.text();
    let data = {};
    try {
      data = JSON.parse(textData);
    } catch {
      data = textData;
    }

    if (!response.ok) {
      let msg = 'Failed to send broadcast';
      if (typeof data === 'string') msg = data;
      else if (data?.message) msg = data.message;
      else if (data?.Message) msg = data.Message;
      throw new Error(msg);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export default function BroadcastMessageToDonor() {
  const navigation = useNavigation();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // --- Session Data ---
  const getWareHouseId = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (!userData) return null;
      const user = JSON.parse(userData);
      return user?.WarehouseId ?? user?.WareHouseId ?? user?.wareHouseId ?? null;
    } catch {
      return null;
    }
  };

  // --- Submit Handler ---
  const handleSubmit = async () => {
    const text = message || '';
    if (!text.trim()) return;
    Keyboard.dismiss();
    setError(null);
    setLoading(true);

    try {
      const wareHouseId = await getWareHouseId();
      await sendBroadcast(text.trim(), wareHouseId);
      setMessage('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
          style={styles.container}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={28} color="#0f172a" />
            </TouchableOpacity>
            
            <View style={styles.headerIconBox}>
              <MaterialCommunityIcons name="bullhorn" size={20} color="#fff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Mass Broadcast</Text>
              <Text style={styles.headerSub}>MOBILIZE THE DONOR NETWORK</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            
            {/* Compose Card */}
            <View style={styles.composeCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>New Broadcast</Text>
                <Text style={styles.cardSub}>MESSAGE WILL BE SENT TO ALL REGISTERED DONORS</Text>
              </View>

              <View style={styles.cardBody}>
                {/* Error Banner */}
                {error && (
                  <View style={styles.errorBanner}>
                    <MaterialCommunityIcons name="alert-circle" size={18} color="#ef4444" style={styles.bannerIcon} />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity onPress={() => setError(null)} style={styles.closeBannerBtn}>
                      <MaterialCommunityIcons name="close" size={16} color="#f87171" />
                    </TouchableOpacity>
                  </View>
                )}

                {/* Success Banner */}
                {success && (
                  <View style={styles.successBanner}>
                    <MaterialCommunityIcons name="check-circle" size={18} color="#22c55e" style={styles.bannerIcon} />
                    <Text style={styles.successText}>Broadcast sent successfully to all donors!</Text>
                  </View>
                )}

                {/* Text Input Area */}
                <TextInput
                  style={styles.textArea}
                  placeholder="Type your broadcast message here... e.g. Urgent winter clothing needed for flood victims in Rawalpindi."
                  placeholderTextColor="#94a3b8"
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  textAlignVertical="top"
                />

                {/* Footer Row */}
                <View style={styles.footerRow}>
                  <Text style={styles.charCount}>
                    {message?.length || 0} characters
                  </Text>
                  
                  <TouchableOpacity 
                    style={[styles.sendBtn, (loading || !(message || '').trim()) && styles.sendBtnDisabled]}
                    onPress={handleSubmit}
                    disabled={loading || !(message || '').trim()}
                    activeOpacity={0.8}
                  >
                    {loading ? (
                      <>
                        <ActivityIndicator size="small" color="#fff" style={styles.btnIcon} />
                        <Text style={styles.sendBtnText}>SENDING...</Text>
                      </>
                    ) : (
                      <>
                        <MaterialCommunityIcons name="send" size={16} color="#fff" style={styles.btnIcon} />
                        <Text style={styles.sendBtnText}>SEND BROADCAST</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: Platform.OS === 'android' ? 30 : 0
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    zIndex: 10
  },
  backBtn: {
    marginRight: 15,
  },
  headerIconBox: {
    width: 40,
    height: 40,
    backgroundColor: '#10B981',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5
  },
  headerSub: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2
  },
  scrollContent: {
    padding: 20,
  },
  composeCard: {
    backgroundColor: '#fff',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
    marginTop: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeader: {
    paddingHorizontal: 25,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0f172a',
  },
  cardSub: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94a3b8',
    marginTop: 4,
    letterSpacing: 0.5
  },
  cardBody: {
    padding: 25,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  bannerIcon: {
    marginRight: 10,
    marginTop: 2
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#dc2626',
    fontWeight: '700',
  },
  successText: {
    flex: 1,
    fontSize: 13,
    color: '#15803d',
    fontWeight: '700',
  },
  closeBannerBtn: {
    padding: 2,
    marginLeft: 10
  },
  textArea: {
    width: '100%',
    height: 160,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 20,
    padding: 20,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    lineHeight: 22,
    marginBottom: 20,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  charCount: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#10B981',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 }
  },
  sendBtnDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0,
    elevation: 0
  },
  btnIcon: {
    marginRight: 8,
  },
  sendBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5
  }
});