import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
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
  separator: '#EFEFEF',
  online: '#4CAF50',
  avatarColors: [
    '#FF6584', '#6C63FF', '#43B89C',
    '#FF9F43', '#54A0FF', '#5F27CD',
    '#00D2D3', '#FF6B6B', '#1DD1A1',
  ],
};

export default function ChatListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadUser();
    loadRooms();
  }, []);

  const loadUser = async () => {
    const user = await AsyncStorage.getItem('user');
    if (user) setCurrentUser(JSON.parse(user));
  };

  const loadRooms = async () => {
    try {
      const res = await api.get('/rooms');
      setRooms(res.data);
    } catch (error) {
      console.log('loadRooms error:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (id) =>
    THEME.avatarColors[id % THEME.avatarColors.length];

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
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
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
        }}
      >
        <View>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>
            Messages
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
            {rooms.length} conversations
          </Text>
        </View>

        {/* Current user avatar */}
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

      {/* Search bar placeholder */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 14,
          marginBottom: 8,
          backgroundColor: '#fff',
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: 'row',
          alignItems: 'center',
          elevation: 1,
          shadowColor: '#000',
          shadowOpacity: 0.05,
          shadowRadius: 4,
        }}
      >
        <Text style={{ fontSize: 16, marginRight: 8, color: THEME.subText }}>🔍</Text>
        <Text style={{ color: THEME.subText, fontSize: 14 }}>Search messages...</Text>
      </View>

      {/* Room list */}
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 16 }}
        ItemSeparatorComponent={() => (
          <View style={{ height: 10 }} />
        )}
        renderItem={({ item }) => (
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
                {getInitials(item.name || `Room ${item.id}`)}
              </Text>
            </View>

            {/* Info */}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ fontWeight: '700', fontSize: 16, color: THEME.text }}>
                  {item.name || `Room ${item.id}`}
                </Text>
                <Text style={{ fontSize: 12, color: THEME.subText }}>
                  {formatDate(item.created_at)}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: THEME.subText, fontSize: 13 }} numberOfLines={1}>
                  {item.is_group ? '👥 Group chat' : '💬 Direct message'}
                </Text>

                {/* Unread badge placeholder */}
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
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>1</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}