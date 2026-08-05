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
const IMAGE_BASE_URL = APIbase.BASE_URL;

// --- API Services ---
const getConversations = async (userId) => {
  const response = await fetch(`${BASE_URL}/Warehouse/GetConversations?userId=${userId}`);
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

  const response = await fetch(`${BASE_URL}/Warehouse/SendImage`, {
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    body: formData,
  });
  if (!response.ok) throw new Error('Failed to send image');
  return response.json();
};

const markConversationRead = async (conversationId, userId) => {
  try {
    await fetch(`${BASE_URL}/Warehouse/MarkConversationRead?conversationId=${conversationId}&userId=${userId}`, {
      method: 'POST'
    });
  } catch (err) {
    // Silently fail
  }
};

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

export default function DonorSupportChat() {
  const navigation = useNavigation();
  const [userId, setUserId] = useState(null);

  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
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
      const normalized = data.map(c => ({
        conversationId: c.ConversationId,
        conversationType: c.ConversationType,
        donorRequestId: c.DonorRequestId,
        warehouseAdminId: c.WarehouseAdminId,
        unreadCount: c.UnreadCount,
        lastMessage: c.LastMessage,
        ...c
      }));
      setConversations(normalized);
    } catch (err) {
      console.log('Chat: failed to load conversations', err.message);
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
      const normalizedMessages = Array.isArray(data)
        ? data.map(m => ({
          messageId: m.MessageId,
          senderId: m.SenderId,
          recipientId: m.RecipientId,
          messageText: m.MessageText,
          sentAt: m.SentAt,
          imageUrl: m.ImageUrl,
          messageType: m.MessageType,
          responseValue: m.ResponseValue,
          ...m
        }))
        : [];
      setMessages(normalizedMessages);
      loadConversations();
    } catch (err) {
      console.log('Chat: failed to load messages', err.message);
    } finally {
      setLoadingMsgs(false);
    }
  }, [userId, loadConversations]);

  // --- Polling ---
  useEffect(() => {
    if (!selectedConv?.conversationId) return;
    pollRef.current = setInterval(() => {
      loadMessages(selectedConv.conversationId);
    }, 10000);
    return () => clearInterval(pollRef.current);
  }, [selectedConv, loadMessages]);

  useEffect(() => {
    if (selectedConv?.ConversationId) {
      loadMessages(selectedConv.ConversationId);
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

  const showYesNo = useMemo(() => {
    if (!selectedConv || selectedConv.ConversationType !== 'DONOR_ITEMS') return false;
    const myYesNo = messages.find(m => m.messageType === 'YES_NO' && m.senderId === userId);
    if (myYesNo) return false;
    return messages.some(m => m.messageType === 'AUTO' && m.recipientId === userId);
  }, [messages, selectedConv, userId]);

  const handleYesNo = async (value) => {
    if (!selectedConv || sending) return;
    setSending(true);
    try {
      await sendMessage({
        conversationId: selectedConv.conversationId,
        senderId: userId,
        recipientId: selectedConv.warehouseAdminId,
        messageType: 'YES_NO',
        messageText: value === 'YES'
          ? 'Yes, please show me the items from my donation.'
          : 'No, I do not need to see the items right now.',
        responseValue: value,
      });
      await loadMessages(selectedConv.ConversationId);
    } catch (err) {
      Alert.alert('Error', 'Failed to send reply: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSendText = async () => {
    if (!messageInput.trim() || !selectedConv || sending) return;
    setSending(true);
    try {
      await sendMessage({
        conversationId: selectedConv.conversationId,
        senderId: userId,
        recipientId: selectedConv.warehouseAdminId,
        messageType: 'TEXT',
        messageText: messageInput.trim(),
      });
      setMessageInput('');
      Keyboard.dismiss();
      await loadMessages(selectedConv.ConversationId);
    } catch (err) {
      Alert.alert('Error', 'Failed to send: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedConv || uploadingImg) return;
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
            recipientId: selectedConv.warehouseAdminId,
            imageFile: response.assets[0],
            messageType: 'IMAGE',
          });
          await loadMessages(selectedConv.ConversationId);
        } catch (err) {
          Alert.alert('Error', 'Failed to send image: ' + err.message);
        } finally {
          setUploadingImg(false);
        }
      }
    });
  };

  // --- Render Helpers ---
  const filtered = useMemo(() => {
    return conversations.filter(c => {
      const label = c.DonorRequestId ? `Donation #${c.DonorRequestId}` : `Chat #${c.ConversationId}`;
      return label.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [conversations, searchQuery]);

  const convLabel = (c) => c.DonorRequestId ? `Donation #${c.DonorRequestId}` : `Chat #${c.ConversationId}`;

  const convSubLabel = (c) => {
    if (c.LastMessage?.MessageText) {
      return c.LastMessage.MessageText.length > 40
        ? c.LastMessage.MessageText.slice(0, 40) + '…'
        : c.LastMessage.MessageText;
    }
    return c.LastMessage?.MessageType === 'IMAGE' ? '📷 Image' : 'No messages yet';
  };

  // --- Render Message Bubble ---
  const renderMessage = ({ item }) => {
    const isMine = item.senderId === userId;
    const isAuto = item.messageType === 'AUTO';

    return (
      <View style={[styles.msgWrapper, isMine ? styles.msgMine : styles.msgTheirs]}>
        <View style={[
          styles.msgBubble,
          isMine ? styles.bubbleMine : isAuto ? styles.bubbleAuto : styles.bubbleTheirs
        ]}>
          {isAuto && (
            <Text style={styles.autoBadge}>SYSTEM MESSAGE</Text>
          )}

          {item.imageUrl && (
            <Image
              source={{ uri: item.imageUrl.startsWith('http') ? item.imageUrl : `${IMAGE_BASE_URL}${item.imageUrl.replace('~', '')}` }}
              style={styles.msgImage}
              resizeMode="cover"
            />
          )}

          {item.messageText && (
            <Text style={[styles.msgText, isMine ? styles.textMine : isAuto ? styles.textAuto : styles.textTheirs]}>
              {item.messageText}
            </Text>
          )}

          {item.messageType === 'YES_NO' && item.responseValue && (
            <View style={styles.yesNoHighlight}>
              <MaterialCommunityIcons
                name={item.responseValue === 'YES' ? "thumb-up" : "thumb-down"}
                size={14}
                color={item.responseValue === 'YES' ? "#bbf7d0" : "#fecaca"}
              />
              <Text style={[styles.yesNoHighlightText, { color: item.responseValue === 'YES' ? "#bbf7d0" : "#fecaca" }]}>
                {item.responseValue === 'YES' ? 'Replied: YES — Show me' : 'Replied: NO'}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.msgMeta, isMine ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' }]}>
          <Text style={styles.timeText}>{fmtTime(item.sentAt)}</Text>
          {isMine && <MaterialCommunityIcons name="check-all" size={14} color="#10B981" style={{ marginLeft: 4 }} />}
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
                <Text style={styles.title}>Support Chat</Text>
                <Text style={styles.subtitle}>Donation Queries</Text>
              </View>
            </View>
          </View>

          <View style={styles.searchContainer}>
            <MaterialCommunityIcons name="magnify" size={20} color="#94a3b8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search donations…"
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
              <Text style={styles.emptyTitle}>No chats yet</Text>
              <Text style={styles.emptySub}>Chats appear after your donations are categorized.</Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={item => item.ConversationId?.toString() || Math.random().toString()}
              contentContainerStyle={{ padding: 20 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.convCard}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.convIconBox}>
                    <MaterialCommunityIcons name="package-variant-closed" size={24} color="#10B981" />
                  </View>
                  <View style={styles.convDetails}>
                    <View style={styles.convRow}>
                      <Text style={styles.convTitle}>{convLabel(item)}</Text>
                      <Text style={styles.convTime}>{fmtDate(item.LastMessage?.SentAt)}</Text>
                    </View>
                    <Text style={styles.convPreview} numberOfLines={1}>{convSubLabel(item)}</Text>
                  </View>
                  {item.UnreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{item.UnreadCount > 9 ? '9+' : item.UnreadCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}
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
              <Text style={styles.chatHeaderTitle}>{convLabel(selectedConv)}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={styles.onlineDot} />
                <Text style={styles.chatHeaderSub}>Warehouse Support</Text>
              </View>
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
                keyExtractor={item => item.MessageId?.toString() || Math.random().toString()}
                renderItem={renderMessage}
                contentContainerStyle={{ padding: 20, paddingBottom: 10 }}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
              />
            )}
          </View>

          {/* Yes/No Prompt Card */}
          {showYesNo && (
            <View style={styles.yesNoCard}>
              <Text style={styles.yesNoTitle}>Would you like to see the items from your donation?</Text>
              <View style={styles.yesNoBtns}>
                <TouchableOpacity
                  style={[styles.btnYes, sending && { opacity: 0.5 }]}
                  onPress={() => handleYesNo('YES')}
                  disabled={sending}
                >
                  <MaterialCommunityIcons name="thumb-up" size={16} color="#fff" />
                  <Text style={styles.btnYesText}>YES, SHOW ME</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnNo, sending && { opacity: 0.5 }]}
                  onPress={() => handleYesNo('NO')}
                  disabled={sending}
                >
                  <MaterialCommunityIcons name="thumb-down" size={16} color="#475569" />
                  <Text style={styles.btnNoText}>NO THANKS</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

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
              placeholder="Type a message…"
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
  subtitle: { color: '#64748b', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },

  // Search
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 20, marginTop: 10, borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: '#e2e8f0' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: '#1e293b' },

  // Empty State
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyIconBox: { width: 64, height: 64, backgroundColor: '#f1f5f9', borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: '#475569' },
  emptySub: { fontSize: 12, color: '#94a3b8', marginTop: 5 },

  // List Cards
  convCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: '#f1f5f9', elevation: 2 },
  convIconBox: { width: 45, height: 45, backgroundColor: '#ecfdf5', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  convDetails: { flex: 1 },
  convRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  convTitle: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
  convTime: { fontSize: 11, color: '#94a3b8', fontWeight: '700' },
  convPreview: { fontSize: 13, color: '#64748b' },
  unreadBadge: { backgroundColor: '#10B981', minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, position: 'absolute', top: -5, right: -5, borderWidth: 2, borderColor: '#fff' },
  unreadText: { color: '#fff', fontSize: 10, fontWeight: '900' },

  // Chat Header
  chatHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  chatHeaderTitle: { fontSize: 16, fontWeight: '900', color: '#0f172a' },
  chatHeaderSub: { fontSize: 11, color: '#64748b', fontWeight: '600' },
  onlineDot: { width: 6, height: 6, backgroundColor: '#22c55e', borderRadius: 3, marginRight: 5 },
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

  autoBadge: { fontSize: 9, fontWeight: '900', color: '#d97706', marginBottom: 5, letterSpacing: 1 },
  msgText: { fontSize: 14, lineHeight: 20 },
  textMine: { color: '#fff' },
  textTheirs: { color: '#1e293b' },
  textAuto: { color: '#92400e' },
  msgImage: { width: 220, height: 220, borderRadius: 15, marginBottom: 5 },

  yesNoHighlight: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 5 },
  yesNoHighlightText: { fontSize: 11, fontWeight: '900' },

  msgMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4, paddingHorizontal: 5 },
  timeText: { fontSize: 10, color: '#94a3b8', fontWeight: '600' },

  // Yes/No Prompt Card
  yesNoCard: { backgroundColor: '#ecfdf5', margin: 15, padding: 15, borderRadius: 20, borderWidth: 1, borderColor: '#a7f3d0' },
  yesNoTitle: { fontSize: 13, fontWeight: '800', color: '#065f46', textAlign: 'center', marginBottom: 15 },
  yesNoBtns: { flexDirection: 'row', gap: 10 },
  btnYes: { flex: 1, backgroundColor: '#10B981', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 12, gap: 6, elevation: 2 },
  btnNo: { flex: 1, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 12, gap: 6, borderWidth: 1, borderColor: '#e2e8f0' },
  btnYesText: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  btnNoText: { color: '#475569', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },

  // Input Area
  inputArea: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  attachBtn: { width: 45, height: 45, backgroundColor: '#f8fafc', borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  messageInput: { flex: 1, backgroundColor: '#f8fafc', minHeight: 45, maxHeight: 100, borderRadius: 15, paddingHorizontal: 15, fontSize: 14, color: '#1e293b' },
  sendBtn: { width: 45, height: 45, backgroundColor: '#10B981', borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginLeft: 10, elevation: 2 }
});