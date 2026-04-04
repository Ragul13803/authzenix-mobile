import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  TextInput,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../../services/api';

const THEME = {
  primary: '#6C63FF',
  primaryDark: '#4B44CC',
  background: '#F5F6FA',
  card: '#FFFFFF',
  text: '#1A1A2E',
  subText: '#888',
  avatarColors: [
    '#FF6584', '#6C63FF', '#43B89C',
    '#FF9F43', '#54A0FF', '#5F27CD',
    '#00D2D3', '#FF6B6B', '#1DD1A1',
  ],
};

const getInitials = (name) => {
  if (!name) return '?';
  return String(name)
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getAvatarColor = (roomId) =>
  THEME.avatarColors[Number(roomId) % THEME.avatarColors.length];

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export default function ChatListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [searchUsers, setSearchUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  // Reload rooms every time screen comes into focus
  // This refreshes unread counts after returning from chat
  useFocusEffect(
    useCallback(() => {
      loadRooms();
    }, [])
  );

  const loadUser = async () => {
    const user = await AsyncStorage.getItem('user');
    if (user) setCurrentUser(JSON.parse(user));
  };

  const loadRooms = async () => {
    try {
      const res = await api.get('/rooms');
      setRooms(res.data);
      setFilteredRooms(res.data);
    } catch (error) {
      console.log('loadRooms error:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (text) => {
    setSearchQuery(text);

    if (!text.trim()) {
      setFilteredRooms(rooms);
      setSearchUsers([]);
      return;
    }

    // Filter rooms locally by display_name
    const localFiltered = rooms.filter((room) =>
      (room.display_name || room.name || '')
        .toLowerCase()
        .includes(text.toLowerCase())
    );
    setFilteredRooms(localFiltered);

    // Search users from DB
    try {
      setSearching(true);
      const res = await api.get(`/users/search?query=${text}`);
      setSearchUsers(res.data);
    } catch (error) {
      console.log('search error:', error.response?.data || error.message);
    } finally {
      setSearching(false);
    }
  };

  const openDirectChat = async (otherUserId) => {
    try {
      const res = await api.post('/rooms/direct', { otherUserId });
      setSearchQuery('');
      setSearchUsers([]);
      setFilteredRooms(rooms);

      router.push({
        pathname: '/components/screens/ChatScreen/[id]',
        params: { id: String(res.data.roomId) },
      });
    } catch (error) {
      console.log('openDirectChat error:', error.response?.data || error.message);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.background }}>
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
          backgroundColor: THEME.primary,
          paddingTop: insets.top + 12,
          paddingBottom: 16,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          elevation: 4,
        }}
      >
        <View>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>
            {'Messages'}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
            {`${rooms.length} conversations`}
          </Text>
        </View>

        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: 'rgba(255,255,255,0.25)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>
            {getInitials(currentUser?.username || '?')}
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 14,
          marginBottom: 8,
          backgroundColor: '#fff',
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 4,
          flexDirection: 'row',
          alignItems: 'center',
          elevation: 1,
        }}
      >
        <Text style={{ fontSize: 16, marginRight: 8, color: THEME.subText }}>
          {'🔍'}
        </Text>
        <TextInput
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="Search users or chats..."
          placeholderTextColor={THEME.subText}
          style={{
            flex: 1,
            fontSize: 14,
            color: THEME.text,
            paddingVertical: 10,
          }}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setSearchQuery('');
              setFilteredRooms(rooms);
              setSearchUsers([]);
            }}
          >
            <Text style={{ fontSize: 18, color: THEME.subText, paddingLeft: 8 }}>
              {'✕'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* User Search Results */}
      {searchQuery.length > 0 && (
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 8,
            backgroundColor: '#fff',
            borderRadius: 12,
            elevation: 3,
            overflow: 'hidden',
          }}
        >
          <Text
            style={{
              fontSize: 11,
              color: THEME.subText,
              fontWeight: '700',
              paddingHorizontal: 14,
              paddingTop: 10,
              paddingBottom: 4,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {'People'}
          </Text>

          {searching ? (
            <View style={{ padding: 16, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={THEME.primary} />
            </View>
          ) : searchUsers.length === 0 ? (
            <View style={{ padding: 14 }}>
              <Text style={{ color: THEME.subText, fontSize: 13 }}>
                {'No users found'}
              </Text>
            </View>
          ) : (
            searchUsers.map((user) => (
              <TouchableOpacity
                key={user.id.toString()}
                onPress={() => openDirectChat(user.id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderTopWidth: 1,
                  borderTopColor: '#f0f0f0',
                }}
                activeOpacity={0.7}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: getAvatarColor(user.id),
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
                    {getInitials(user.username)}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', fontSize: 15, color: THEME.text }}>
                    {String(user.username)}
                  </Text>
                  <Text style={{ fontSize: 12, color: THEME.subText }}>
                    {String(user.email)}
                  </Text>
                </View>

                <Text style={{ fontSize: 18, color: THEME.primary }}>{'💬'}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}

      {/* Chats Label when searching */}
      {searchQuery.length > 0 && filteredRooms.length > 0 && (
        <Text
          style={{
            fontSize: 11,
            color: THEME.subText,
            fontWeight: '700',
            paddingHorizontal: 20,
            paddingBottom: 6,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          {'Chats'}
        </Text>
      )}

      {/* Room List */}
      <FlatList
        data={filteredRooms}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: insets.bottom + 16,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={() => (
          <View style={{ alignItems: 'center', marginTop: 60 }}>
            <Text style={{ fontSize: 48 }}>{'💬'}</Text>
            <Text style={{ color: THEME.subText, marginTop: 12, fontSize: 15 }}>
              {searchQuery ? 'No chats match your search' : 'No conversations yet'}
            </Text>
          </View>
        )}
        renderItem={({ item }) => {
          const unread = Number(item.unread_count) || 0;
          const displayName = item.display_name || item.name || `Room ${item.id}`;

          return (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/components/screens/ChatScreen/[id]',
                  params: { id: String(item.id) },
                })
              }
              activeOpacity={0.85}
              style={{
                backgroundColor: THEME.card,
                borderRadius: 16,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
                elevation: 2,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.06,
                shadowRadius: 4,
              }}
            >
              {/* Avatar */}
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 27,
                  backgroundColor: getAvatarColor(item.id),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 14,
                }}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 20 }}>
                  {getInitials(displayName)}
                </Text>
              </View>

              {/* Info */}
              <View style={{ flex: 1 }}>
                {/* Name + Date */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text
                    style={{
                      fontWeight: unread > 0 ? '800' : '600',
                      fontSize: 16,
                      color: THEME.text,
                      flex: 1,
                      marginRight: 8,
                    }}
                    numberOfLines={1}
                  >
                    {String(displayName)}
                  </Text>
                  <Text style={{ fontSize: 11, color: unread > 0 ? THEME.primary : THEME.subText }}>
                    {formatDate(item.last_message_time || item.created_at)}
                  </Text>
                </View>

                {/* Last message + unread badge */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text
                    style={{
                      color: unread > 0 ? THEME.text : THEME.subText,
                      fontSize: 13,
                      fontWeight: unread > 0 ? '600' : '400',
                      flex: 1,
                      marginRight: 8,
                    }}
                    numberOfLines={1}
                  >
                    {item.last_message
                      ? String(item.last_message)
                      : item.is_group
                      ? '👥 Group chat'
                      : '💬 Start chatting'}
                  </Text>

                  {/* Unread badge - only show if unread > 0 */}
                  {unread > 0 && (
                    <View
                      style={{
                        backgroundColor: THEME.primary,
                        borderRadius: 10,
                        minWidth: 20,
                        height: 20,
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 5,
                      }}
                    >
                      <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>
                        {unread > 99 ? '99+' : String(unread)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}