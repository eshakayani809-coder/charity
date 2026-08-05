// import React, { useState, useRef } from 'react';
// import { 
//   View, Text, FlatList, TextInput, TouchableOpacity, 
//   SafeAreaView, KeyboardAvoidingView, Platform, 
//   StyleSheet, Animated, Dimensions, ScrollView, StatusBar,
//   TouchableWithoutFeedback, Keyboard
// } from 'react-native';

// const { width } = Dimensions.get('window');
// const DRAWER_WIDTH = width * 0.75;
// // --- Initial Data ---
// const MOCK_REQUESTS = [
//   { id: 'REQ-1001', deliveryDate: '2024-04-22', items: 'Shirts ×5, Pants ×3', status: 'Delivered', warehouse: 'Central Warehouse', confirmed: true },
//   { id: 'REQ-1002', deliveryDate: '2024-04-21', items: 'Blankets ×2', status: 'Delivered', warehouse: 'North Hub Store', confirmed: false },
// ];

// const BASE_URL = `${APIbase.BASE_URL}/api/`;
// const IMAGE_BASE_URL = APIbase.BASE_URL;


// const INITIAL_MESSAGES = {
//   'REQ-1001': [
//     { id: 1, sender: 'warehouse', text: 'Hello! REQ-1001 delivered. All good?', timestamp: new Date().toISOString() },
//     { id: 2, sender: 'donee', text: 'Yes, thank you!', timestamp: new Date().toISOString() },
//   ],
//   'REQ-1002': [
//     { id: 1, sender: 'warehouse', text: 'REQ-1002 blankets should be there.', timestamp: new Date().toISOString() },
//   ],
// };

// const getConversations = async (userId) => {
//   const response = await fetch(`${BASE_URL}/Warehouse/GetConversations?userId=${userId}`);
//   if (!response.ok) throw new Error('Failed to load conversations');
//   return response.json();
// };

// const getMessages = async (conversationId, userId) => {
//   const response = await fetch(`${BASE_URL}/Warehouse/GetMessages?conversationId=${conversationId}&userId=${userId}`);
//   if (!response.ok) throw new Error('Failed to load messages');
//   return response.json();
// };

// const sendMessage = async ({ conversationId, senderId, recipientId, messageText, messageType = 'TEXT', responseValue = null }) => {
//   const response = await fetch(`${BASE_URL}/Warehouse/SendMessage`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       ConversationId: conversationId,
//       SenderId: senderId,
//       RecipientId: recipientId,
//       MessageType: messageType,
//       MessageText: messageText,
//       ResponseValue: responseValue,
//     })
//   });
//   if (!response.ok) throw new Error('Failed to send message');
//   return response.json();
// };

// const sendImageMessage = async ({ conversationId, senderId, recipientId, imageFile, messageType = 'IMAGE' }) => {
//   const formData = new FormData();
//   formData.append('ConversationId', conversationId);
//   formData.append('SenderId', senderId);
//   formData.append('RecipientId', recipientId);
//   formData.append('MessageType', messageType);
//   formData.append('image', {
//     uri: imageFile.uri,
//     type: imageFile.type || 'image/jpeg',
//     name: imageFile.fileName || 'upload.jpg',
//   });

//   const response = await fetch(`${BASE_URL}/Warehouse/SendImage`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'multipart/form-data' },
//     body: formData,
//   });
//   if (!response.ok) throw new Error('Failed to send image');
//   return response.json();
// };

// const markConversationRead = async (conversationId, userId) => {
//   try {
//     await fetch(`${BASE_URL}/Warehouse/MarkConversationRead?conversationId=${conversationId}&userId=${userId}`, {
//       method: 'POST'
//     });
//   } catch (err) {
//     // Silently fail
//   }
// };

// // --- Formatters ---
// const fmtTime = (ts) => {
//   if (!ts) return '';
//   const date = new Date(ts);
//   return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
// };

// const fmtDate = (ts) => {
//   if (!ts) return '';
//   const date = new Date(ts);
//   return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
// };


// const DoneeSupportChat = () => {
//   // ✅ 1. ALL HOOKS AT TOP (Never inside 'if' or after 'return')
//   const [selectedId, setSelectedId] = useState(null);
//   const [messageInput, setMessageInput] = useState('');
//   const [requests, setRequests] = useState(MOCK_REQUESTS);
//   const [messages, setMessages] = useState(INITIAL_MESSAGES);
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

//   // Derived state
//   const selectedRequest = requests.find(r => r.id === selectedId);

//   useEffect(() => {
//       const initUser = async () => {
//         try {
//           const userStr = await AsyncStorage.getItem('user');
//           if (userStr) {
//             const u = JSON.parse(userStr);
//             setUserId(u.UserId || u.userId || u.id);
//           }
//         } catch (err) {
//           console.error("Auth error", err);
//         }
//       };
//       initUser();
//     }, []);

//   // --- Functions ---
//   const toggleDrawer = () => {
//     const toValue = sidebarOpen ? -DRAWER_WIDTH : 0;
//     Animated.timing(slideAnim, {
//       toValue,
//       duration: 300,
//       useNativeDriver: true,
//     }).start();
//     setSidebarOpen(!sidebarOpen);
//   };

//   const handleSendMessage = () => {
//     if (!messageInput.trim() || !selectedId) return;
//     const newMessage = {
//       id: Date.now(),
//       sender: 'donee',
//       text: messageInput,
//       timestamp: new Date().toISOString(),
//     };
//     setMessages(prev => ({ ...prev, [selectedId]: [...(prev[selectedId] || []), newMessage] }));
//     setMessageInput('');
//   };

//   const handleConfirmReceipt = (id) => {
//     setRequests(prev => prev.map(r => r.id === id ? { ...r, confirmed: true } : r));
//     const confirmMsg = { 
//       id: Date.now(), 
//       sender: 'donee', 
//       text: "✅ I have confirmed the receipt of this donation.", 
//       timestamp: new Date().toISOString() 
//     };
//     setMessages(prev => ({ ...prev, [id]: [...(prev[id] || []), confirmMsg] }));
//   };

//   const formatTime = (isoString) => {
//     const date = new Date(isoString);
//     return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
//   };

//   // --- Main Render Logic ---

//   const loadConversations = useCallback(async () => {
//       if (!userId) return;
//       try {
//         const data = await getConversations(userId);
//         const normalized = data.map(c => ({
//           conversationId: c.ConversationId,
//           conversationType: c.ConversationType,
//           donorRequestId: c.DonorRequestId,
//           warehouseAdminId: c.WarehouseAdminId,
//           unreadCount: c.UnreadCount,
//           lastMessage: c.LastMessage,
//           ...c
//         }));
//         setConversations(normalized);
//       } catch (err) {
//         console.log('Chat: failed to load conversations', err.message);
//       } finally {
//         setLoadingConvs(false);
//       }
//     }, [userId]);
  
//     useEffect(() => {
//       loadConversations();
//     }, [loadConversations]);

//      const loadMessages = useCallback(async (convId) => {
//         if (!convId || !userId) return;
//         setLoadingMsgs(true);
//         try {
//           const data = await getMessages(convId, userId);
//           const normalizedMessages = Array.isArray(data)
//             ? data.map(m => ({
//               messageId: m.MessageId,
//               senderId: m.SenderId,
//               recipientId: m.RecipientId,
//               messageText: m.MessageText,
//               sentAt: m.SentAt,
//               imageUrl: m.ImageUrl,
//               messageType: m.MessageType,
//               responseValue: m.ResponseValue,
//               ...m
//             }))
//             : [];
//           setMessages(normalizedMessages);
//           loadConversations();
//         } catch (err) {
//           console.log('Chat: failed to load messages', err.message);
//         } finally {
//           setLoadingMsgs(false);
//         }
//       }, [userId, loadConversations]);
    
//        useEffect(() => {
//           if (!selectedConv?.conversationId) return;
//           pollRef.current = setInterval(() => {
//             loadMessages(selectedConv.conversationId);
//           }, 10000);
//           return () => clearInterval(pollRef.current);
//         }, [selectedConv, loadMessages]);
      
//         useEffect(() => {
//           if (selectedConv?.ConversationId) {
//             loadMessages(selectedConv.ConversationId);
//           }
//         }, [selectedConv]);

//           const handleSelect = (conv) => {
//     setSelectedConv(conv);
//     loadMessages(conv.conversationId);
//     markConversationRead(conv.conversationId, userId);
//   };

//   const handleBackToList = () => {
//     setSelectedConv(null);
//     setMessages([]);
//     loadConversations();
//   };


//    const showYesNo = useMemo(() => {
//       if (!selectedConv || selectedConv.ConversationType !== 'DONOR_ITEMS') return false;
//       const myYesNo = messages.find(m => m.messageType === 'YES_NO' && m.senderId === userId);
//       if (myYesNo) return false;
//       return messages.some(m => m.messageType === 'AUTO' && m.recipientId === userId);
//     }, [messages, selectedConv, userId]);
  
//     const handleYesNo = async (value) => {
//       if (!selectedConv || sending) return;
//       setSending(true);
//       try {
//         await sendMessage({
//           conversationId: selectedConv.conversationId,
//           senderId: userId,
//           recipientId: selectedConv.warehouseAdminId,
//           messageType: 'YES_NO',
//           messageText: value === 'YES'
//             ? 'Yes, please show me the items from my donation.'
//             : 'No, I do not need to see the items right now.',
//           responseValue: value,
//         });
//         await loadMessages(selectedConv.ConversationId);
//       } catch (err) {
//         Alert.alert('Error', 'Failed to send reply: ' + err.message);
//       } finally {
//         setSending(false);
//       }
//     };
  
//     const handleSendText = async () => {
//       if (!messageInput.trim() || !selectedConv || sending) return;
//       setSending(true);
//       try {
//         await sendMessage({
//           conversationId: selectedConv.conversationId,
//           senderId: userId,
//           recipientId: selectedConv.warehouseAdminId,
//           messageType: 'TEXT',
//           messageText: messageInput.trim(),
//         });
//         setMessageInput('');
//         Keyboard.dismiss();
//         await loadMessages(selectedConv.ConversationId);
//       } catch (err) {
//         Alert.alert('Error', 'Failed to send: ' + err.message);
//       } finally {
//         setSending(false);
//       }
//     };
  
//     const handleImageUpload = async () => {
//       if (!selectedConv || uploadingImg) return;
//       launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, async (response) => {
//         if (response.didCancel) return;
//         if (response.errorMessage) {
//           Alert.alert('Error', response.errorMessage);
//           return;
//         }
//         if (response.assets && response.assets.length > 0) {
//           setUploadingImg(true);
//           try {
//             await sendImageMessage({
//               conversationId: selectedConv.conversationId,
//               senderId: userId,
//               recipientId: selectedConv.warehouseAdminId,
//               imageFile: response.assets[0],
//               messageType: 'IMAGE',
//             });
//             await loadMessages(selectedConv.ConversationId);
//           } catch (err) {
//             Alert.alert('Error', 'Failed to send image: ' + err.message);
//           } finally {
//             setUploadingImg(false);
//           }
//         }
//       });
//     };
  
//     // --- Render Helpers ---
//     const filtered = useMemo(() => {
//       return conversations.filter(c => {
//         const label = c.DonorRequestId ? `Donation #${c.DonorRequestId}` : `Chat #${c.ConversationId}`;
//         return label.toLowerCase().includes(searchQuery.toLowerCase());
//       });
//     }, [conversations, searchQuery]);
  
//     const convLabel = (c) => c.DonorRequestId ? `Donation #${c.DonorRequestId}` : `Chat #${c.ConversationId}`;
  
//     const convSubLabel = (c) => {
//       if (c.LastMessage?.MessageText) {
//         return c.LastMessage.MessageText.length > 40
//           ? c.LastMessage.MessageText.slice(0, 40) + '…'
//           : c.LastMessage.MessageText;
//       }
//       return c.LastMessage?.MessageType === 'IMAGE' ? '📷 Image' : 'No messages yet';
//     };
  

//   // SCREEN A: List of Requests (If nothing selected)
//   if (!selectedId) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <StatusBar barStyle="dark-content" backgroundColor="#fff" />
//         <View style={styles.listHeader}>
//           <Text style={styles.listHeaderTitle}>Support Chat</Text>
//           <Text style={styles.listHeaderSub}>Manage your donation requests</Text>
//         </View>
//         <FlatList
//           data={requests}
//           keyExtractor={item => item.id}
//           contentContainerStyle={{ padding: 10 }}
//           renderItem={({ item }) => (
//             <TouchableOpacity style={styles.reqCard} onPress={() => setSelectedId(item.id)}>
//               <View style={styles.reqRow}>
//                 <Text style={styles.reqId}>{item.id}</Text>
//                 <Text style={styles.date}>{item.deliveryDate}</Text>
//               </View>
//               <Text style={styles.itemsText}>{item.items}</Text>
//               <View style={styles.reqRow}>
//                 <View style={[styles.statusBadge, { backgroundColor: item.confirmed ? '#dcfce7' : '#fee2e2' }]}>
//                   <Text style={[styles.statusText, { color: item.confirmed ? '#15803d' : '#991b1b' }]}>
//                     {item.confirmed ? 'Received' : item.status}
//                   </Text>
//                 </View>
//                 {item.confirmed && <Text style={styles.checkMarks}>✓✓</Text>}
//               </View>
//             </TouchableOpacity>
//           )}
//         />
//       </SafeAreaView>
//     );
//   }

//   // SCREEN B: Chat Interface
//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="light-content" backgroundColor="#6366f1" />

//       {/* --- Sidebar (Drawer) --- */}
//       <Animated.View style={[styles.sidebar, { transform: [{ translateX: slideAnim }] }]}>
//         <View style={styles.drawerHeader}>
//           <Text style={styles.drawerTitle}>Warehouse Hub</Text>
//           <TouchableOpacity onPress={toggleDrawer}><Text style={styles.closeBtn}>✕</Text></TouchableOpacity>
//         </View>
//         <ScrollView style={{ padding: 15 }}>
//           <Text style={styles.sidebarSection}>Active Requests</Text>
//           {requests.map(r => (
//             <TouchableOpacity 
//               key={r.id} 
//               style={[styles.miniCard, selectedId === r.id && styles.activeMiniCard]} 
//               onPress={() => { setSelectedId(r.id); toggleDrawer(); }}
//             >
//               <Text style={styles.miniId}>{r.id}</Text>
//               <Text style={styles.miniWh} numberOfLines={1}>{r.warehouse}</Text>
//             </TouchableOpacity>
//           ))}
//         </ScrollView>
//       </Animated.View>

//       {/* --- Main Chat View --- */}
//       <View style={{ flex: 1 }}>
//         <View style={styles.chatHeader}>
//           <TouchableOpacity onPress={() => setSelectedId(null)} style={styles.backBtn}>
//             <Text style={{ fontSize: 24, color: '#fff' }}>←</Text>
//           </TouchableOpacity>
//           <TouchableOpacity onPress={toggleDrawer} style={styles.menuIcon}>
//             <Text style={{ fontSize: 22, color: '#fff' }}>☰</Text>
//           </TouchableOpacity>
//           <View style={{ flex: 1, marginLeft: 10 }}>
//             <Text style={styles.chatHeaderTitle}>{selectedRequest?.warehouse}</Text>
//             <Text style={styles.chatHeaderSub}>{selectedRequest?.id} • Online</Text>
//           </View>
//         </View>

//         <View style={styles.chatBackground}>
//           <FlatList
//             data={messages[selectedId]}
//             keyExtractor={item => item.id.toString()}
//             renderItem={({ item }) => {
//               const isDonee = item.sender === 'donee';
//               return (
//                 <View style={[styles.msgWrapper, isDonee ? styles.doneeAlign : styles.wareAlign]}>
//                   <View style={[styles.bubble, isDonee ? styles.doneeBubble : styles.wareBubble]}>
//                     <Text style={[styles.msgText, isDonee && { color: '#fff' }]}>{item.text}</Text>
//                     <Text style={[styles.timeText, isDonee && { color: '#c7d2fe' }]}>
//                       {formatTime(item.timestamp)} {isDonee && '✓✓'}
//                     </Text>
//                   </View>
//                 </View>
//               );
//             }}
//             contentContainerStyle={{ padding: 15 }}
//           />
//         </View>

//         <KeyboardAvoidingView 
//           behavior={Platform.OS === 'ios' ? 'padding' : null} 
//           keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
//         >
//           {/* Confirm Banner */}
//           {!selectedRequest?.confirmed && (
//             <TouchableOpacity style={styles.confirmBanner} onPress={() => handleConfirmReceipt(selectedId)}>
//               <Text style={styles.confirmBannerText}>⚠️ Have you received this donation? Tap to Confirm</Text>
//             </TouchableOpacity>
//           )}

//           <View style={styles.inputArea}>
//             <View style={styles.inputContainer}>
//               <TextInput 
//                 style={styles.textInput} 
//                 placeholder="Type a message..." 
//                 placeholderTextColor="#94a3b8"
//                 value={messageInput}
//                 onChangeText={setMessageInput}
//                 multiline
//               />
//             </View>
//             <TouchableOpacity style={styles.sendCircle} onPress={handleSendMessage}>
//               <Text style={{ color: '#fff', fontSize: 18 }}>➤</Text>
//             </TouchableOpacity>
//           </View>
//         </KeyboardAvoidingView>
//       </View>

//       {/* Sidebar Overlay */}
//       {sidebarOpen && (
//         <TouchableWithoutFeedback onPress={toggleDrawer}>
//           <View style={styles.overlay} />
//         </TouchableWithoutFeedback>
//       )}
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({

//   container: { 
//     flex: 1, 
//     backgroundColor: '#F8FAFC' // Softer white/grey background
//   },

//   // --- LIST SCREEN (WhatsApp Style List) ---
//   listHeader: { 
//     paddingTop: 50, 
//     paddingHorizontal: 20, 
//     paddingBottom: 20, 
//     backgroundColor: '#FFF', 
//     borderBottomWidth: 1, 
//     borderColor: '#F1F5F9',
//     // Subtle shadow for header
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 3,
//     elevation: 3,
//   },
//   listHeaderTitle: { 
//     fontSize: 28, 
//     fontWeight: '800', // Extra bold for professional look
//     color: '#0F172A', 
//     letterSpacing: -0.5 
//   },
//   listHeaderSub: { 
//     color: '#64748B', 
//     fontSize: 14, 
//     marginTop: 4,
//     fontWeight: '500'
//   },
//   reqCard: { 
//     backgroundColor: '#FFF', 
//     marginHorizontal: 16, 
//     marginTop: 12, 
//     padding: 18, 
//     borderRadius: 20, // More rounded corners for modern look
//     borderWidth: 1, 
//     borderColor: '#F1F5F9',
//     // Premium Shadow
//     shadowColor: "#6366F1",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   reqRow: { 
//     flexDirection: 'row', 
//     justifyContent: 'space-between', 
//     alignItems: 'center',
//     marginBottom: 8
//   },
//   reqId: { 
//     fontWeight: '700', 
//     color: '#6366F1', 
//     fontSize: 16,
//     letterSpacing: 0.5
//   },
//   date: { 
//     color: '#94A3B8', 
//     fontSize: 12,
//     fontWeight: '600'
//   },
//   itemsText: { 
//     fontSize: 15, 
//     color: '#334155', 
//     lineHeight: 20,
//     marginBottom: 12,
//     fontWeight: '400'
//   },
//   statusBadge: { 
//     paddingHorizontal: 12, 
//     paddingVertical: 6, 
//     borderRadius: 10,
//     flexDirection: 'row',
//     alignItems: 'center'
//   },
//   statusText: { 
//     fontSize: 12, 
//     fontWeight: '700',
//     textTransform: 'uppercase'
//   },

//   // --- CHAT SCREEN ---
//   chatHeader: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     paddingTop: 45, // Dynamic padding for status bar
//     paddingBottom: 15,
//     paddingHorizontal: 15, 
//     backgroundColor: '#6366F1',
//   },
//   backBtn: { 
//     width: 40, 
//     height: 40, 
//     justifyContent: 'center', 
//     alignItems: 'center',
//     borderRadius: 20,
//   },
//   chatHeaderTitle: { 
//     color: '#FFF', 
//     fontWeight: '700', 
//     fontSize: 18 
//   },
//   chatHeaderSub: { 
//     color: '#E0E7FF', 
//     fontSize: 12,
//     opacity: 0.9
//   },
//   chatBackground: { 
//     flex: 1, 
//     backgroundColor: '#F1F5F9' 
//   },
//   msgWrapper: { 
//     marginVertical: 6,
//     paddingHorizontal: 12
//   },
//   doneeAlign: { alignItems: 'flex-end' },
//   wareAlign: { alignItems: 'flex-start' },
//   bubble: { 
//     paddingHorizontal: 16, 
//     paddingVertical: 12, 
//     borderRadius: 22, 
//     maxWidth: '85%',
//     // Bubble shadow
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2
//   },
//   doneeBubble: { 
//     backgroundColor: '#6366F1', 
//     borderBottomRightRadius: 4 // WhatsApp style "tail"
//   },
//   wareBubble: { 
//     backgroundColor: '#FFF', 
//     borderBottomLeftRadius: 4,
//     borderWidth: 1, 
//     borderColor: '#E2E8F0' 
//   },
//   msgText: { 
//     fontSize: 15, 
//     lineHeight: 22 
//   },
//   timeText: { 
//     fontSize: 10, 
//     marginTop: 4, 
//     fontWeight: '600',
//     opacity: 0.7
//   },

//   // --- INPUT AREA ---
//   inputArea: { 
//     flexDirection: 'row', 
//     padding: 12, 
//     backgroundColor: '#FFF', 
//     alignItems: 'center',
//     borderTopWidth: 1,
//     borderColor: '#F1F5F9'
//   },
//   inputContainer: { 
//     flex: 1, 
//     backgroundColor: '#F8FAFC', 
//     borderRadius: 28, 
//     paddingHorizontal: 20, 
//     minHeight: 50, 
//     justifyContent: 'center', 
//     borderWidth: 1, 
//     borderColor: '#E2E8F0' 
//   },
//   textInput: { 
//     color: '#0F172A', 
//     fontSize: 16, 
//     paddingVertical: 10 
//   },
//   sendCircle: { 
//     backgroundColor: '#6366F1', 
//     width: 50, 
//     height: 50, 
//     borderRadius: 25, 
//     marginLeft: 10, 
//     justifyContent: 'center', 
//     alignItems: 'center',
//     elevation: 4,
//     shadowColor: '#6366F1',
//     shadowOpacity: 0.3,
//     shadowRadius: 5,
//   },

//   // --- SIDEBAR / DRAWER ---
//   sidebar: { 
//     position: 'absolute', 
//     left: 0, 
//     top: 0, 
//     bottom: 0, 
//     width: DRAWER_WIDTH, 
//     backgroundColor: '#FFF', 
//     zIndex: 1000, 
//     elevation: 25 
//   },
//   drawerHeader: { 
//     padding: 25, 
//     paddingTop: 50,
//     backgroundColor: '#6366F1', 
//     flexDirection: 'row', 
//     justifyContent: 'space-between', 
//     alignItems: 'center' 
//   },
//   drawerTitle: { 
//     color: '#FFF', 
//     fontSize: 20, 
//     fontWeight: '800' 
//   },
//   miniCard: { 
//     padding: 16, 
//     backgroundColor: '#F8FAFC', 
//     borderRadius: 16, 
//     marginBottom: 10, 
//     borderWidth: 1, 
//     borderColor: '#E2E8F0' 
//   },
//   activeMiniCard: { 
//     borderColor: '#6366F1', 
//     backgroundColor: '#EEF2FF',
//     borderLeftWidth: 5 // Indicator for active chat
//   },
//   miniId: { 
//     fontWeight: '700', 
//     color: '#1E293B',
//     fontSize: 14
//   },
//   miniWh: { 
//     fontSize: 12, 
//     color: '#64748B', 
//     marginTop: 2 
//   },

//   // --- UTILS ---
//   confirmBanner: { 
//     backgroundColor: '#FFFBEB', 
//     padding: 14, 
//     alignItems: 'center', 
//     borderTopWidth: 1, 
//     borderColor: '#FEF3C7',
//     flexDirection: 'row',
//     justifyContent: 'center'
//   },
//   confirmBannerText: { 
//     color: '#B45309', 
//     fontWeight: '700', 
//     fontSize: 13,
//     marginLeft: 8
//   },
//   overlay: { 
//     position: 'absolute', 
//     top: 0, 
//     left: 0, 
//     right: 0, 
//     bottom: 0, 
//     backgroundColor: 'rgba(15, 23, 42, 0.5)', // Darker, premium overlay
//     zIndex: 999 
//   }
// });

// export default DoneeSupportChat;



import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from 'react';

import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import APIbase from '../../APIbase';


const BASE_URL = `${APIbase.BASE_URL}/api/`;
const IMAGE_BASE_URL = APIbase.BASE_URL;

const getConversations = async (userId) => {
  const response = await fetch(
    `${BASE_URL}/Warehouse/GetConversations?userId=${userId}`
  );

  if (!response.ok) {
    throw new Error('Failed to load conversations');
  }

  return response.json();
};

const getMessages = async (conversationId, userId) => {
  const response = await fetch(
    `${BASE_URL}/Warehouse/GetMessages?conversationId=${conversationId}&userId=${userId}`
  );

  if (!response.ok) {
    throw new Error('Failed to load messages');
  }

  return response.json();
};

const sendMessage = async ({
  conversationId,
  senderId,
  recipientId,
  messageText,
  messageType = 'TEXT',
}) => {
  const response = await fetch(`${BASE_URL}/Warehouse/SendMessage`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ConversationId: conversationId,
      SenderId: senderId,
      RecipientId: recipientId,
      MessageType: messageType,
      MessageText: messageText,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to send message');
  }

  return response.json();
};

const sendImageMessage = async ({
  conversationId,
  senderId,
  recipientId,
  imageFile,
}) => {
  const formData = new FormData();

  formData.append('ConversationId', conversationId);
  formData.append('SenderId', senderId);
  formData.append('RecipientId', recipientId);
  formData.append('MessageType', 'IMAGE');

  formData.append('image', {
    uri: imageFile.uri,
    type: imageFile.type || 'image/jpeg',
    name: imageFile.fileName || 'image.jpg',
  });

  const response = await fetch(`${BASE_URL}/Warehouse/SendImage`, {
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload image');
  }

  return response.json();
};

const markConversationRead = async (conversationId, userId) => {
  try {
    await fetch(
      `${BASE_URL}/Warehouse/MarkConversationRead?conversationId=${conversationId}&userId=${userId}`,
      {
        method: 'POST',
      }
    );
  } catch (err) {}
};

const fmtTime = (ts) => {
  if (!ts) return '';

  const date = new Date(ts);

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const DoneeSupportChat = () => {
  const navigation = useNavigation();

  const [userId, setUserId] = useState(null);

  const [conversations, setConversations] = useState([]);

  const [selectedConv, setSelectedConv] = useState(null);

  const [messages, setMessages] = useState([]);

  const [messageInput, setMessageInput] = useState('');

  const [loadingConvs, setLoadingConvs] = useState(true);

  const [loadingMsgs, setLoadingMsgs] = useState(false);

  const [sending, setSending] = useState(false);

  const [uploadingImg, setUploadingImg] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const flatListRef = useRef(null);

  const pollRef = useRef(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userStr = await AsyncStorage.getItem('user');

        if (userStr) {
          const user = JSON.parse(userStr);

          setUserId(user.UserId || user.userId || user.id);
        }
      } catch (err) {
        console.log(err);
      }
    };

    loadUser();
  }, []);

  const loadConversations = useCallback(async () => {
    if (!userId) return;

    try {
      setLoadingConvs(true);

      const data = await getConversations(userId);

      setConversations(data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingConvs(false);
    }
  }, [userId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadMessages = useCallback(
    async (conversationId) => {
      if (!conversationId || !userId) return;

      try {
        setLoadingMsgs(true);

        const data = await getMessages(conversationId, userId);

        setMessages(data || []);
      } catch (err) {
        console.log(err);
      } finally {
        setLoadingMsgs(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    if (!selectedConv?.ConversationId) return;

    loadMessages(selectedConv.ConversationId);

    pollRef.current = setInterval(() => {
      loadMessages(selectedConv.ConversationId);
    }, 5000);

    return () => clearInterval(pollRef.current);
  }, [selectedConv, loadMessages]);

  const handleSelectConversation = async (conv) => {
    setSelectedConv(conv);

    await loadMessages(conv.ConversationId);

    markConversationRead(conv.ConversationId, userId);
  };

  const handleSendText = async () => {
    if (!messageInput.trim() || !selectedConv || sending) return;

    try {
      setSending(true);

      await sendMessage({
        conversationId: selectedConv.ConversationId,
        senderId: userId,
        recipientId: selectedConv.WarehouseAdminId,
        messageText: messageInput,
      });

      setMessageInput('');

      Keyboard.dismiss();

      await loadMessages(selectedConv.ConversationId);

      loadConversations();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedConv) return;

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      async (response) => {
        if (response.didCancel) return;

        if (response.errorMessage) {
          Alert.alert('Error', response.errorMessage);
          return;
        }

        if (response.assets && response.assets.length > 0) {
          try {
            setUploadingImg(true);

            await sendImageMessage({
              conversationId: selectedConv.ConversationId,
              senderId: userId,
              recipientId: selectedConv.WarehouseAdminId,
              imageFile: response.assets[0],
            });

            await loadMessages(selectedConv.ConversationId);

            loadConversations();
          } catch (err) {
            Alert.alert('Error', err.message);
          } finally {
            setUploadingImg(false);
          }
        }
      }
    );
  };

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      const label = c.DoneeRequestId
        ? `Request #${c.DoneeRequestId}`
        : c.DonorRequestId
          ? `Donation #${c.DonorRequestId}`
          : `Chat #${c.ConversationId}`;

      return label.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [conversations, searchQuery]);

  const renderMessage = ({ item }) => {
    const isMine = item.SenderId === userId;

    return (
      <View
        style={[
          styles.messageRow,
          isMine ? styles.myMessageRow : styles.otherMessageRow,
        ]}
      >
        {!isMine && (
          <View style={styles.avatarBox}>
            <MaterialCommunityIcons
              name="warehouse"
              size={18}
              color="#6366F1"
            />
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isMine ? styles.myBubble : styles.otherBubble,
          ]}
        >
          {item.MessageType === 'IMAGE' && item.ImageUrl ? (
            <Image
              source={{
                uri: `${IMAGE_BASE_URL}${item.ImageUrl}`,
              }}
              style={styles.chatImage}
            />
          ) : null}

          {item.MessageText ? (
            <Text
              style={[
                styles.messageText,
                isMine && styles.myMessageText,
              ]}
            >
              {item.MessageText}
            </Text>
          ) : null}

          <View style={styles.timeRow}>
            <Text
              style={[
                styles.messageTime,
                isMine && styles.myMessageTime,
              ]}
            >
              {fmtTime(item.SentAt)}
            </Text>

            {isMine && (
              <MaterialCommunityIcons
                name="check-all"
                size={14}
                color="#C7D2FE"
                style={{ marginLeft: 4 }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  if (!selectedConv) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={28}
              color="#0F172A"
            />
          </TouchableOpacity>

          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerTitle}>Support Chat</Text>
            <Text style={styles.headerSub}>
              Donation Conversations
            </Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <MaterialCommunityIcons
            name="magnify"
            size={22}
            color="#94A3B8"
          />

          <TextInput
            placeholder="Search chat..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </View>

        {loadingConvs ? (
          <ActivityIndicator
            size="large"
            color="#6366F1"
            style={{ marginTop: 40 }}
          />
        ) : (
          <FlatList
            data={filteredConversations}
            keyExtractor={(item) =>
              item.ConversationId.toString()
            }
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.chatCard}
                onPress={() =>
                  handleSelectConversation(item)
                }
              >
                <View style={styles.chatIcon}>
                  <MaterialCommunityIcons
                    name="message-text"
                    size={24}
                    color="#6366F1"
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.chatTitle}>
                    {item.DoneeRequestId
                      ? `Request #${item.DoneeRequestId}`
                      : item.DonorRequestId
                        ? `Donation #${item.DonorRequestId}`
                        : `Chat #${item.ConversationId}`}
                  </Text>

                  <Text
                    style={styles.chatPreview}
                    numberOfLines={1}
                  >
                    {item.LastMessage?.MessageText ||
                      'No messages yet'}
                  </Text>
                </View>

                {item.UnreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {item.UnreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}
          />
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity
            onPress={() => setSelectedConv(null)}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={28}
              color="#fff"
            />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.chatHeaderTitle}>
              {selectedConv.DoneeRequestId
                ? `Request #${selectedConv.DoneeRequestId}`
                : `Donation #${selectedConv.DonorRequestId}`}
            </Text>

            <Text style={styles.chatHeaderSub}>
              Warehouse Support
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              loadMessages(selectedConv.ConversationId)
            }
          >
            <MaterialCommunityIcons
              name="refresh"
              size={24}
              color="#fff"
            />
          </TouchableOpacity>
        </View>

        {loadingMsgs ? (
          <ActivityIndicator
            size="large"
            color="#6366F1"
            style={{ marginTop: 30 }}
          />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item, index) =>
              index.toString()
            }
            renderItem={renderMessage}
            contentContainerStyle={{
              paddingVertical: 10,
            }}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({
                animated: true,
              })
            }
          />
        )}

        <View style={styles.inputArea}>
          <TouchableOpacity
            style={styles.imageBtn}
            onPress={handleImageUpload}
          >
            {uploadingImg ? (
              <ActivityIndicator
                size="small"
                color="#6366F1"
              />
            ) : (
              <MaterialCommunityIcons
                name="image"
                size={24}
                color="#6366F1"
              />
            )}
          </TouchableOpacity>

          <TextInput
            placeholder="Type message..."
            value={messageInput}
            onChangeText={setMessageInput}
            style={styles.input}
            multiline
          />

          <TouchableOpacity
            style={styles.sendBtn}
            onPress={handleSendText}
          >
            {sending ? (
              <ActivityIndicator
                size="small"
                color="#fff"
              />
            ) : (
              <MaterialCommunityIcons
                name="send"
                size={20}
                color="#fff"
              />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: '#fff',
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },

  headerSub: {
    color: '#64748B',
    marginTop: 2,
  },

  searchBox: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  searchInput: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
  },

  chatCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  chatIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  chatTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },

  chatPreview: {
    color: '#64748B',
    marginTop: 4,
  },

  badge: {
    backgroundColor: '#6366F1',
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },

  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  chatHeader: {
    backgroundColor: '#6366F1',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },

  chatHeaderTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  chatHeaderSub: {
    color: '#E0E7FF',
    marginTop: 2,
  },

  messageRow: {
    flexDirection: 'row',
    marginVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'flex-end',
  },

  myMessageRow: {
    justifyContent: 'flex-end',
  },

  otherMessageRow: {
    justifyContent: 'flex-start',
  },

  avatarBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },

  messageBubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
  },

  myBubble: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 6,
  },

  otherBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  messageText: {
    fontSize: 15,
    color: '#0F172A',
    lineHeight: 22,
  },

  myMessageText: {
    color: '#fff',
  },

  timeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 6,
    alignItems: 'center',
  },

  messageTime: {
    fontSize: 11,
    color: '#64748B',
  },

  myMessageTime: {
    color: '#E0E7FF',
  },

  chatImage: {
    width: 220,
    height: 220,
    borderRadius: 14,
    marginBottom: 8,
  },

  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },

  imageBtn: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 120,
  },

  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});

export default DoneeSupportChat;