import { View, Text, Pressable, FlatList, Image, Button } from "react-native";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import api from "./api/api";

export default function UserList() {
  const [users, setUsers] = useState<any>([]);
  const router = useRouter();

  console.log('users', users);

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      const res = await api.get("/users"); // Use correct API path
      console.log("res?.data", res?.data);
      setUsers(res?.data);
    } catch (err) {
      console.error("API error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <View className="m-3">
      <Text className="text-blue-500 text-2xl text-center">User List</Text>
      
      <Pressable className="max-w-[25vw]  h-10 ml-auto relative rounded rounded-2xl text-black bg-red-200">
        {/* <Button title="(+) Add User" /> */}
      </Pressable>
      
      {/* FlatList to display the user data */}
      <FlatList
        data={users}
        keyExtractor={(item) => item?.id?.toString()}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              SecureStore.setItemAsync("user", JSON.stringify(item)); // Store data securely
              AsyncStorage.setItem("user", JSON.stringify(item)); // Store data in AsyncStorage

              // Navigate to the User details page
              router.push({
                pathname: "components/user", // Ensure the route matches
                params: {
                  user: JSON.stringify(item), // Passing the user data as a stringified object
                },
              });
            }}
            className="bg-red-100 mt-4 !rounded-xl border border-b border-gray-300"
          >
            <View className="p-3 flex-row justify-between items-center">
              {/* User name displayed on the left */}
              <Text className="text-lg">{item.name}</Text>

              {/* Arrow icon on the right side */}
              <Pressable className="p-2">
                <Ionicons
                  name="arrow-forward"
                  size={24}
                  color="black"
                />
              </Pressable>
            </View>
          </Pressable>
        )}
        className="h-[80vh]"
      />
    </View>
  );
}