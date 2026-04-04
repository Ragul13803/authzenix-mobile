import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../../../services/api';
import { getSocket } from '../../../services/socket';

const THEME = {
  primary: '#6C63FF',
  primaryDark: '#4B44CC',
  background: '#F5F6FA',
  myBubble: '#6C63FF',
  myBubbleText: '#FFFFFF',
  otherBubble: '#FFFFFF',
  otherBubbleText: '#1A1A2E',
  inputBg: '#FFFFFF',
  headerBg: '#6C63FF',
  subText: '#999',
  time: '#bbb',
  avatarColors: [
    '#FF6584', '#6C63FF', '#43B89C',
    '#FF9F43', '#54A0FF', '#5F27CD',
  ],
};

// FIX: renamed param to 'userId' to avoid conflict with route 'id'
const getAvatarColor = (userId) =>
  THEME.avatarColors[(Number(userId) || 0) % THEME.avatarColors.length];

const getInitials = (name) => {
  if (!name) return '?';
  return String(name)[0].toUpperCase();
};

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const socket = getSocket();
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [roomName, setRoomName] = useState('');
  const [isGroup, setIsGroup] = useState(false);

  const typingTimeout = useRef(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!id) return;

    loadMessages();

    if (!socket) return;

    socket.emit('join_room', { roomId: Number(id) });

    const handleNewMessage = (message) => {
      if (message.room_id === Number(id)) {
        setMessages((prev) => [...prev, message]);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    };

    const handleTyping = (data) => {
      if (data.roomId === Number(id) && data.isTyping) {
        setTypingUser(data.username);
      } else {
        setTypingUser(null);
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);

    return () => {
      socket.emit('leave_room', { roomId: Number(id) });
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
    };
  }, [id]);

  const loadUser = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      if (user) setCurrentUser(JSON.parse(user));
    } catch (error) {
      console.log('loadUser error:', error.message);
    }
  };

  const loadMessages = async () => {
    try {
      const res = await api.get(`/rooms/${id}/messages`);
      setMessages(res.data || []);
    
      const roomsRes = await api.get('/rooms');
      const room = roomsRes.data.find((r) => r.id === Number(id));
      if (room) {
        setRoomName(room.display_name || room.name || `Room ${id}`);
        setIsGroup(Boolean(room.is_group));
      }
    
      // Mark as read when opening chat
      await markAsRead();
    
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    } catch (error) {
      console.log('loadMessages error:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!text.trim() || !socket || !id) return;

    socket.emit(
      'send_message',
      {
        roomId: Number(id),
        content: text.trim(),
        tempId: Date.now().toString(),
      },
      (response) => {
        if (!response?.ok) {
          console.log('send error:', response?.message);
        }
      }
    );

    setText('');
    socket.emit('typing', { roomId: Number(id), isTyping: false });
  };

  // Add this function inside ChatScreen
  const markAsRead = async () => {
    try {
      await api.post(`/rooms/${id}/read`);
    } catch (error) {
      console.log('markAsRead error:', error.message);
    }
  };

  const onTyping = (value) => {
    setText(value);
    if (!socket || !id) return;

    socket.emit('typing', { roomId: Number(id), isTyping: true });

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing', { roomId: Number(id), isTyping: false });
    }, 1000);
  };

  const isMine = (senderId) => {
    return Number(currentUser?.id) === Number(senderId);
  };

  if (!id) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Room not found</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: THEME.background,
        }}
      >
        <ActivityIndicator size="large" color={THEME.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: THEME.background }}>
      <StatusBar backgroundColor={THEME.primaryDark} barStyle="light-content" />

      {/* Header */}
      <View
        style={{
          backgroundColor: THEME.headerBg,
          paddingTop: insets.top + 10,
          paddingBottom: 14,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: 'center',
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
        }}
      >
        {/* Back button */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginRight: 10, padding: 4 }}
        >
          <Text style={{ color: '#fff', fontSize: 22 }}>{'←'}</Text>
        </TouchableOpacity>

        {/* Avatar */}
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: 'rgba(255,255,255,0.25)',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18 }}>
            {getInitials(roomName)}
          </Text>
        </View>

        {/* Room name + status */}
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 17 }}>
            {String(roomName)}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>
            {typingUser
              ? `${typingUser} is typing...`
              : isGroup
              ? 'Group chat'
              : 'Online'}
          </Text>
        </View>
      </View>

      {/* Messages + Input */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Message List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) =>
            item.id ? item.id.toString() : index.toString()
          }
          contentContainerStyle={{ padding: 14, paddingBottom: 10 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          renderItem={({ item }) => {
            const mine = isMine(item.sender_id);

            return (
              <View
                style={{
                  marginBottom: 10,
                  alignItems: mine ? 'flex-end' : 'flex-start',
                }}
              >
                {/* Sender name — group only, others only */}
                {!mine && isGroup && (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4,
                      marginLeft: 4,
                    }}
                  >
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        backgroundColor: getAvatarColor(item.sender_id),
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginRight: 6,
                      }}
                    >
                      <Text
                        style={{
                          color: '#fff',
                          fontSize: 10,
                          fontWeight: 'bold',
                        }}
                      >
                        {getInitials(item.username)}
                      </Text>
                    </View>

                    <Text
                      style={{
                        fontSize: 12,
                        color: THEME.primary,
                        fontWeight: '600',
                      }}
                    >
                      {String(item.username || '')}
                    </Text>
                  </View>
                )}

                {/* Message Bubble */}
                <View
                  style={{
                    backgroundColor: mine
                      ? THEME.myBubble
                      : THEME.otherBubble,
                    borderRadius: 18,
                    borderBottomRightRadius: mine ? 4 : 18,
                    borderBottomLeftRadius: mine ? 18 : 4,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    maxWidth: '75%',
                    elevation: 1,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.08,
                    shadowRadius: 3,
                  }}
                >
                  {/* Content */}
                  <Text
                    style={{
                      fontSize: 15,
                      color: mine
                        ? THEME.myBubbleText
                        : THEME.otherBubbleText,
                      lineHeight: 21,
                    }}
                  >
                    {String(item.content || '')}
                  </Text>

                  {/* Time + tick */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                      marginTop: 5,
                      gap: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        color: mine
                          ? 'rgba(255,255,255,0.65)'
                          : THEME.time,
                      }}
                    >
                      {formatTime(item.created_at)}
                    </Text>

                    {mine && (
                      <Text
                        style={{
                          fontSize: 10,
                          color: 'rgba(255,255,255,0.75)',
                        }}
                      >
                        {'✓✓'}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            );
          }}
        />

        {/* Input Bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            paddingHorizontal: 12,
            paddingTop: 10,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 14,
            backgroundColor: '#ECECEC',
            gap: 10,
          }}
        >
          <TextInput
            value={text}
            onChangeText={onTyping}
            placeholder="Write a message..."
            placeholderTextColor="#aaa"
            multiline
            style={{
              flex: 1,
              backgroundColor: THEME.inputBg,
              borderRadius: 24,
              paddingHorizontal: 18,
              paddingVertical: 12,
              fontSize: 15,
              maxHeight: 110,
              elevation: 1,
              color: '#1A1A2E',
            }}
          />

          {/* Send Button */}
          <TouchableOpacity
            onPress={sendMessage}
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              backgroundColor: text.trim() ? THEME.primary : '#ccc',
              justifyContent: 'center',
              alignItems: 'center',
              elevation: 2,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 20 }}>{'➤'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}