import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  FlatList,
  Keyboard
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import APIbase from '../../APIbase';


// --- Configuration ---
const BASE_URL = `${APIbase.BASE_URL}/api/`;
const BASE_URL2 = `${APIbase.BASE_URL}/api/`;
const IMAGE_BASE_URL = APIbase.BASE_URL;

// --- API Services ---
const getConversations = async (userId) => {
  const response = await fetch(`${BASE_URL2}/Warehouse/GetConversations?userId=${userId}`);
  if (!response.ok) throw new Error('Failed to load conversations');
  return response.json();
};

const getMessages = async (conversationId, userId) => {
  const response = await fetch(`${BASE_URL}/Warehouse/GetMessages?conversationId=${conversationId}&userId=${userId}`);
  if (!response.ok) throw new Error('Failed to load messages');
  return response.json();
};

const sendMessage = async ({ conversationId, senderId, recipientId, messageText, messageType = 'TEXT', responseValue = null }) => {
  const response = await fetch(`${BASE_URL}/Warehouse/SendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ConversationId: conversationId,
      SenderId: senderId,
      RecipientId: recipientId,
      MessageType: messageType,
      MessageText: messageText,
      ResponseValue: responseValue,
    })
  });
  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
};

const sendImageMessage = async ({ conversationId, senderId, recipientId, imageFile, messageType = 'IMAGE' }) => {
  const formData = new FormData();
  formData.append('ConversationId', conversationId);
  formData.append('SenderId', senderId);
  formData.append('RecipientId', recipientId);
  formData.append('MessageType', messageType);
  formData.append('image', {
    uri: imageFile.uri,
    type: imageFile.type || 'image/jpeg',
    name: imageFile.fileName || 'upload.jpg',
  });

  const response = await fetch(`${BASE_URL}/SignUp/SendImage`, {
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    body: formData,
  });
  if (!response.ok) throw new Error('Failed to send image');
  return response.json();
};

const markConversationRead = async (conversationId, userId) => {
  try {
    await fetch(`${BASE_URL}/SignUp/MarkConversationRead?conversationId=${conversationId}&userId=${userId}`, {
      method: 'POST'
    });
  } catch (err) {
    // Silently fail
  }
};

// --- Normalizers ---
const normalizeConversation = (c) => ({
  conversationId: c.conversationId || c.ConversationId,
  conversationType: c.conversationType || c.ConversationType,
  donorRequestId: c.donorRequestId || c.DonorRequestId,
  doneeRequestId: c.doneeRequestId || c.DoneeRequestId,
  warehouseAdminId: c.warehouseAdminId || c.WarehouseAdminId,
  otherUserId: c.otherUserId || c.OtherUserId,
  otherUserName: c.otherUserName || c.OtherUserName,
  unreadCount: c.unreadCount || c.UnreadCount || 0,
  lastMessage: c.lastMessage || c.LastMessage,
  ...c
});

const normalizeMessage = (m) => ({
  messageId: m.messageId || m.MessageId,
  senderId: m.senderId || m.SenderId,
  recipientId: m.recipientId || m.RecipientId,
  senderName: m.senderName || m.SenderName,
  messageText: m.messageText || m.MessageText,
  messageType: m.messageType || m.MessageType,
  responseValue: m.responseValue || m.ResponseValue,
  imageUrl: m.imageUrl || m.ImageUrl,
  sentAt: m.sentAt || m.SentAt,
  ...m
});

// --- Formatters ---
const fmtTime = (ts) => {
  if (!ts) return '';
  const date = new Date(ts);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
};

const fmtDate = (ts) => {
  if (!ts) return '';
  const date = new Date(ts);
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

// --- Type Meta ---
const TYPE_META = {
  DONOR_ITEMS: { label: 'Donor', bg: '#eff6ff', text: '#1d4ed8', border: '#dbeafe' },
  DONEE_RECEIPT: { label: 'Donee', bg: '#f0fdf4', text: '#15803d', border: '#dcfce7' },
};

export default function WarehouseChatSupport() {
  const navigation = useNavigation();
  const [userId, setUserId] = useState(null);
  
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [messageInput, setMessageInput] = useState('');

  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const pollRef = useRef(null);
  const flatListRef = useRef(null);

  // --- Init User ---
  useEffect(() => {
    const initUser = async () => {
      try {
        const userStr = await AsyncStorage.getItem('user');
        if (userStr) {
          const u = JSON.parse(userStr);
          // Assuming Warehouse uses WareHouseId or UserId
          setUserId(u.UserId || u.userId || u.id);
        }
      } catch (err) {
        console.error("Auth error", err);
      }
    };
    initUser();
  }, []);

  // --- Load Conversations ---
  const loadConversations = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await getConversations(userId);
      const normalized = Array.isArray(data) ? data.map(normalizeConversation) : [];
      setConversations(normalized);
    } catch (err) {
      console.log('Warehouse chat: failed to load conversations', err.message);
    } finally {
      setLoadingConvs(false);
    }
  }, [userId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // --- Load Messages ---
  const loadMessages = useCallback(async (convId) => {
    if (!convId || !userId) return;
    setLoadingMsgs(true);
    try {
      const data = await getMessages(convId, userId);
      const normalized = Array.isArray(data) ? data.map(normalizeMessage) : [];
      setMessages(normalized);
      loadConversations();
    } catch (err) {
      console.log('Warehouse chat: failed to load messages', err.message);
    } finally {
      setLoadingMsgs(false);
    }
  }, [userId, loadConversations]);

  // --- Polling ---
  useEffect(() => {
    if (!selectedConv?.conversationId) return;
    pollRef.current = setInterval(() => {
      loadMessages(selectedConv.conversationId);
    }, 10000); // 10s poll for mobile
    return () => clearInterval(pollRef.current);
  }, [selectedConv, loadMessages]);

  useEffect(() => {
    if (selectedConv?.conversationId) {
      loadMessages(selectedConv.conversationId);
    }
  }, [selectedConv]);

  // --- Handlers ---
  const handleSelect = (conv) => {
    setSelectedConv(conv);
    loadMessages(conv.conversationId);
    markConversationRead(conv.conversationId, userId);
  };

  const handleBackToList = () => {
    setSelectedConv(null);
    setMessages([]);
    loadConversations();
  };

  const getRecipientId = (conv) => {
    if (!conv) return null;
    return conv.warehouseAdminId === userId ? conv.otherUserId : conv.warehouseAdminId;
  };

  const handleSendText = async () => {
    if (!messageInput.trim() || !selectedConv || sending) return;
    const recipientId = getRecipientId(selectedConv);
    if (!recipientId) return;

    setSending(true);
    try {
      await sendMessage({
        conversationId: selectedConv.conversationId,
        senderId: userId,
        recipientId,
        messageType: 'TEXT',
        messageText: messageInput.trim(),
      });
      setMessageInput('');
      Keyboard.dismiss();
      await loadMessages(selectedConv.conversationId);
    } catch (err) {
      Alert.alert('Error', 'Failed to send: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedConv || uploadingImg) return;
    const recipientId = getRecipientId(selectedConv);
    if (!recipientId) return;

    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, async (response) => {
      if (response.didCancel) return;
      if (response.errorMessage) {
        Alert.alert('Error', response.errorMessage);
        return;
      }
      if (response.assets && response.assets.length > 0) {
        setUploadingImg(true);
        try {
          await sendImageMessage({
            conversationId: selectedConv.conversationId,
            senderId: userId,
            recipientId,
            imageFile: response.assets[0],
            messageType: 'IMAGE',
          });
          await loadMessages(selectedConv.conversationId);
        } catch (err) {
          Alert.alert('Error', 'Failed to upload image: ' + err.message);
        } finally {
          setUploadingImg(false);
        }
      }
    });
  };

  // --- Computations ---
  const totalUnread = useMemo(() => {
    return conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  }, [conversations]);

  const filtered = useMemo(() => {
    return conversations.filter(c => {
      const label = c.donorRequestId
        ? `Donation #${c.donorRequestId}`
        : c.doneeRequestId
          ? `Donee #${c.doneeRequestId}`
          : `Chat #${c.conversationId}`;

      const matchesSearch =
        label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.otherUserName || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = filterType === 'ALL' || c.conversationType === filterType;

      return matchesSearch && matchesType;
    });
  }, [conversations, searchQuery, filterType]);

  const convLabel = (c) =>
    c.donorRequestId
      ? `Donation #${c.donorRequestId}`
      : c.doneeRequestId
        ? `Donee Req #${c.doneeRequestId}`
        : `Chat #${c.conversationId}`;

  const convSub = (c) => {
    if (c.lastMessage?.messageText) {
      return c.lastMessage.messageText.length > 40
        ? c.lastMessage.messageText.slice(0, 40) + '…'
        : c.lastMessage.messageText;
    }
    return c.lastMessage?.messageType === 'IMAGE' ? '📷 Image' : 'No messages yet';
  };

  // --- Render Message Bubble ---
  const renderMessage = ({ item }) => {
    const isMine = item.senderId === userId;
    const isAuto = item.messageType === 'AUTO';
    const isYesNo = item.messageType === 'YES_NO';
    const isProof = item.messageType === 'PROOF';

    return (
      <View style={[styles.msgWrapper, isMine ? styles.msgMine : styles.msgTheirs]}>
        <View style={{ alignItems: isMine ? 'flex-end' : 'flex-start' }}>
          
          {isAuto && <Text style={styles.autoBadge}>AUTO MESSAGE</Text>}
          
          {isYesNo && (
            <Text style={[styles.autoBadge, { color: item.responseValue === 'YES' ? '#16a34a' : '#ef4444' }]}>
              {item.responseValue === 'YES' ? '✓ DONOR SAID YES' : '✗ DONOR SAID NO'}
            </Text>
          )}

          {isProof && !isMine && <Text style={[styles.autoBadge, { color: '#a855f7' }]}>RECEIPT PROOF</Text>}

          <View style={[
            styles.msgBubble, 
            isMine ? styles.bubbleMine : 
            isAuto ? styles.bubbleAuto : 
            isYesNo ? (item.responseValue === 'YES' ? styles.bubbleYes : styles.bubbleNo) : 
            styles.bubbleTheirs
          ]}>

            {item.imageUrl && (
              <Image
                source={{ uri: item.imageUrl.startsWith('http') ? item.imageUrl : `${IMAGE_BASE_URL}${item.imageUrl.replace('~', '')}` }}
                style={styles.msgImage}
                resizeMode="cover"
              />
            )}

            {item.messageText && (
              <Text style={[styles.msgText, isMine ? styles.textMine : isAuto ? styles.textAuto : isYesNo ? (item.responseValue === 'YES' ? styles.textYes : styles.textNo) : styles.textTheirs]}>
                {item.messageText}
              </Text>
            )}
          </View>

          <View style={styles.msgMeta}>
            {item.senderName && !isMine && <Text style={styles.senderName}>{item.senderName} • </Text>}
            <Text style={styles.timeText}>{fmtTime(item.sentAt)}</Text>
            {isMine && <MaterialCommunityIcons name="check-all" size={12} color="#10B981" style={{ marginLeft: 4 }} />}
          </View>
        </View>
      </View>
    );
  };

  // --- Main Render ---
  return (
    <SafeAreaView style={styles.container}>
      {!selectedConv ? (
        // --- CONVERSATION LIST ---
        <View style={styles.listScreen}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={28} color="#0f172a" />
              </TouchableOpacity>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.title}>Support Chat</Text>
                  {totalUnread > 0 && (
                    <View style={styles.totalUnreadBadge}>
                      <Text style={styles.totalUnreadText}>{totalUnread > 99 ? '99+' : totalUnread}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.subtitle}>DONOR & DONEE CONVERSATIONS</Text>
              </View>
            </View>
          </View>

          <View style={styles.searchContainer}>
            <MaterialCommunityIcons name="magnify" size={20} color="#94a3b8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or request…"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {loadingConvs ? (
            <ActivityIndicator size="large" color="#10B981" style={{ marginTop: 50 }} />
          ) : filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconBox}>
                <MaterialCommunityIcons name="inbox" size={32} color="#cbd5e1" />
              </View>
              <Text style={styles.emptyTitle}>No conversations found</Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={item => item.conversationId?.toString() || Math.random().toString()}
              contentContainerStyle={{ padding: 20 }}
              renderItem={({ item }) => {
                const meta = TYPE_META[item.conversationType] || TYPE_META.DONOR_ITEMS;
                
                return (
                  <TouchableOpacity 
                    style={styles.convCard} 
                    onPress={() => handleSelect(item)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.convIconBox, { backgroundColor: item.conversationId === selectedConv?.conversationId ? '#10B981' : '#f1f5f9' }]}>
                      <MaterialCommunityIcons name="account-group" size={20} color={item.conversationId === selectedConv?.conversationId ? '#fff' : '#64748b'} />
                    </View>
                    
                    <View style={styles.convDetails}>
                      <View style={styles.convRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 6 }}>
                          <Text style={styles.convTitle} numberOfLines={1}>{item.otherUserName || 'Unknown User'}</Text>
                          <View style={[styles.typeBadge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
                            <Text style={[styles.typeBadgeText, { color: meta.text }]}>{meta.label}</Text>
                          </View>
                        </View>
                        <Text style={styles.convTime}>{fmtDate(item.lastMessage?.sentAt)}</Text>
                      </View>
                      
                      <Text style={styles.convIdLabel}>{convLabel(item)}</Text>
                      <Text style={styles.convPreview} numberOfLines={1}>{convSub(item)}</Text>
                    </View>

                    {item.unreadCount > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{item.unreadCount > 9 ? '9+' : item.unreadCount}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      ) : (
        // --- ACTIVE CHAT SCREEN ---
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.chatScreen}>
          {/* Chat Header */}
          <View style={styles.chatHeader}>
            <TouchableOpacity onPress={handleBackToList} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={28} color="#0f172a" />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.chatHeaderTitle}>{selectedConv.otherUserName || 'User'}</Text>
              <Text style={styles.chatHeaderSub}>{convLabel(selectedConv)}</Text>
            </View>
            <TouchableOpacity onPress={() => loadMessages(selectedConv.conversationId)} style={styles.refreshBtn}>
              <MaterialCommunityIcons name="refresh" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Messages List */}
          <View style={styles.messagesContainer}>
            {loadingMsgs && messages.length === 0 ? (
              <ActivityIndicator size="large" color="#10B981" style={{ marginTop: 50 }} />
            ) : (
              <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={item => item.messageId?.toString() || Math.random().toString()}
                renderItem={renderMessage}
                contentContainerStyle={{ padding: 20, paddingBottom: 10 }}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
              />
            )}
          </View>

          {/* Input Area */}
          <View style={styles.inputArea}>
            <TouchableOpacity onPress={handleImageUpload} disabled={uploadingImg} style={styles.attachBtn}>
              {uploadingImg ? (
                <ActivityIndicator size="small" color="#10B981" />
              ) : (
                <MaterialCommunityIcons name="image-outline" size={24} color="#64748b" />
              )}
            </TouchableOpacity>

            <TextInput
              style={styles.messageInput}
              placeholder="Reply to this conversation…"
              value={messageInput}
              onChangeText={setMessageInput}
              multiline
            />

            <TouchableOpacity 
              onPress={handleSendText} 
              disabled={!messageInput.trim() || sending} 
              style={[styles.sendBtn, (!messageInput.trim() || sending) && { opacity: 0.5 }]}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <MaterialCommunityIcons name="send" size={20} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? 30 : 0 },
  listScreen: { flex: 1 },
  chatScreen: { flex: 1, backgroundColor: '#f1f5f9' },
  
  // Headers
  header: { padding: 20, backgroundColor: '#fff' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 15 },
  title: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  subtitle: { color: '#94a3b8', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
  
  totalUnreadBadge: { backgroundColor: '#10B981', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  totalUnreadText: { color: '#fff', fontSize: 10, fontWeight: '900' },

  // Search
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 20, marginTop: 10, borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: '#e2e8f0' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: '#1e293b' },

  // Empty State
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyIconBox: { width: 64, height: 64, backgroundColor: '#f1f5f9', borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: '#475569' },

  // List Cards
  convCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: '#f1f5f9', elevation: 2 },
  convIconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  convDetails: { flex: 1 },
  convRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  convTitle: { fontSize: 14, fontWeight: '900', color: '#0f172a', flexShrink: 1 },
  typeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, borderWidth: 1 },
  typeBadgeText: { fontSize: 8, fontWeight: '900', textTransform: 'uppercase' },
  convTime: { fontSize: 11, color: '#94a3b8', fontWeight: '700' },
  convIdLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '800', marginBottom: 2 },
  convPreview: { fontSize: 13, color: '#64748b' },
  unreadBadge: { backgroundColor: '#10B981', minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, position: 'absolute', top: -5, right: -5, borderWidth: 2, borderColor: '#fff' },
  unreadText: { color: '#fff', fontSize: 10, fontWeight: '900' },

  // Chat Header
  chatHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  chatHeaderTitle: { fontSize: 16, fontWeight: '900', color: '#0f172a' },
  chatHeaderSub: { fontSize: 11, color: '#64748b', fontWeight: '800' },
  refreshBtn: { padding: 5 },

  messagesContainer: { flex: 1 },

  // Bubbles
  msgWrapper: { marginBottom: 15, maxWidth: '85%' },
  msgMine: { alignSelf: 'flex-end' },
  msgTheirs: { alignSelf: 'flex-start' },
  msgBubble: { borderRadius: 20, padding: 12, elevation: 1 },
  bubbleMine: { backgroundColor: '#10B981', borderBottomRightRadius: 5 },
  bubbleTheirs: { backgroundColor: '#fff', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: '#e2e8f0' },
  bubbleAuto: { backgroundColor: '#fffbeb', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: '#fde68a' },
  bubbleYes: { backgroundColor: '#f0fdf4', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: '#bbf7d0' },
  bubbleNo: { backgroundColor: '#fef2f2', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: '#fecaca' },
  
  autoBadge: { fontSize: 9, fontWeight: '900', color: '#f59e0b', marginBottom: 4, letterSpacing: 1, paddingHorizontal: 4 },
  msgText: { fontSize: 14, lineHeight: 20 },
  textMine: { color: '#fff' },
  textTheirs: { color: '#1e293b' },
  textAuto: { color: '#92400e' },
  textYes: { color: '#14532d' },
  textNo: { color: '#7f1d1d' },
  msgImage: { width: 220, height: 220, borderRadius: 15, marginBottom: 5 },
  
  msgMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4, paddingHorizontal: 5 },
  senderName: { fontSize: 10, fontWeight: '800', color: '#64748b' },
  timeText: { fontSize: 10, color: '#94a3b8', fontWeight: '600' },

  // Input Area
  inputArea: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  attachBtn: { width: 45, height: 45, backgroundColor: '#f8fafc', borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  messageInput: { flex: 1, backgroundColor: '#f8fafc', minHeight: 45, maxHeight: 100, borderRadius: 15, paddingHorizontal: 15, fontSize: 14, color: '#1e293b' },
  sendBtn: { width: 45, height: 45, backgroundColor: '#10B981', borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginLeft: 10, elevation: 2 }
});
