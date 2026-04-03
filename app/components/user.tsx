import { View, Text, Image, Pressable } from "react-native";
import React, { useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const User = () => {
  const router = useRouter();
  const { user } = useLocalSearchParams(); // Retrieve user data from route params

  const data = user ? JSON.parse(user as string) : null;

  console.log("user data", data); // Debugging the received user data

  useEffect(() => {
    const loadUser = async () => {
      const AsyncStoragedata = await AsyncStorage.getItem("user");
      const SecureStoreData = await SecureStore.getItemAsync("user");

      console.log("AsyncStorage user", AsyncStoragedata);
      console.log("SecureStore user", SecureStoreData);
    };

    loadUser(); // Load user from AsyncStorage or SecureStore if needed
  }, []);

  if (!data) {
    return <Text>No user data available</Text>;
  }

  return (
    <View style={{ flex: 1, margin: 36 }}>
      <View className="my-4 gap-2">
        <Text className="text-xl">
          <Text style={{ fontWeight: "bold" }}>Name:</Text> {data.name}
        </Text>

        <Text className="text-xl">
          <Text style={{ fontWeight: "bold" }}>Age:</Text> {data.age}
        </Text>

        <Text className="text-xl">
          <Text style={{ fontWeight: "bold" }}>Gender:</Text> {data.gender}
        </Text>

        <Text className="text-xl">
          <Text style={{ fontWeight: "bold" }}>City:</Text> {data.city}
        </Text>

        <Text className="text-xl">
          <Text style={{ fontWeight: "bold" }}>City:</Text> {data.state}
        </Text>
        
      </View>

      <Pressable onPress={() => router.back()} className="bg-blue-500 p-3 rounded">
        <Text className="text-white">Go Back</Text>
      </Pressable>
    </View>
  );
};

export default User;