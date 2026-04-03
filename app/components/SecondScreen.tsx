import { useRouter } from 'expo-router';
import React from 'react';
import { View, Text, Pressable } from 'react-native';

export default function SecondScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 justify-center items-center">
      <Text className="text-2xl mb-4">Second Screen</Text>

      <Pressable onPress={() => router.back()} className="bg-blue-500 p-3 rounded">
        <Text className="text-white">Go Back</Text>
      </Pressable>
    </View>
  );
}