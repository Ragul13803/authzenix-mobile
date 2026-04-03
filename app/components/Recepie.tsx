import { View, Text, Pressable, Image, Button } from "react-native";
import React, { useEffect } from "react";
import { useRouter, useLocalSearchParams  } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from 'expo-secure-store';

const Recepie = () => {
  const router = useRouter();
  const { recepie } = useLocalSearchParams();
  const data = recepie ? JSON.parse(recepie as string) : null;

  console.log('data', data);

    useEffect(() => {
  const loadRecipe = async () => {
    const AsyncStoragedata = await AsyncStorage.getItem('recepie');
    const SecureStoreData = await SecureStore.getItemAsync('recepie');

    console.log('AsyncStoragedata', AsyncStoragedata);
    console.log('SecureStoreData', SecureStoreData);
  };

  loadRecipe();
}, []);

  
  return (
    <SafeAreaView style={{ flex: 1, margin: 16 }}>
      <View className="flex-col">
    <View className="flex-row items-center justify-start mb-4">
      <Pressable
        onPress={() => router.back()}
        className="flex-row items-center p-2"
      >
        <Ionicons name="arrow-back" size={24} color="black" />
      </Pressable>
      <Text className="text-2xl font-bold ml-4">{data.name}</Text>
    </View>
        <Image source={{uri: data.image }}                
          style={{ height: 160, width: 160, borderRadius: 8, marginVertical: 10, marginHorizontal: "auto" }}
        />
        <View className="mx-6 my-4 gap-2">
            <Text className="text-xl">
              <Text style={{ fontWeight: 'bold' }}>Cuisine:</Text>  {data.cuisine}
            </Text>

            <Text className="text-xl">
              <Text style={{ fontWeight: 'bold' }}>Meal Type:</Text>  {data.mealType}
            </Text>

            <Text className="text-xl">
              <Text style={{ fontWeight: 'bold' }}>Rating:</Text>  {data.rating} ⭐
            </Text>

            <View className="flex-row flex-wrap mt-2">
              <Text className="text-xl font-bold mr-2">Tags:</Text>
              {data?.tags?.map((tag: string, index: number) => (
                <Text
                  key={index}
                  className="bg-blue-200 border border-gray-200 rounded-full text-md py-1 px-2 mb-6 mx-1"
                >
                  #{tag}
                </Text>
              ))}
            </View>

            <Text className="text-xl">
              <Text style={{ fontWeight: 'bold' }}>Review Count:</Text>  {data.reviewCount}
            </Text>
        </View>

        <Pressable onPress={() => router.back()} className="bg-blue-500 p-3 rounded">
          <Text className="text-white">Go Back</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default Recepie;