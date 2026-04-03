import axios from "axios";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export default function FranchiseList() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [todo, setTodo] = useState("");
  const [data, setData] = useState<any>([]);
  const router = useRouter();

  console.log("data", data);

  const fetchData = async () => {
    try {
      const res = await axios.get("https://dummyjson.com/recipes");
      console.log("res?.data", res?.data);

      setData(res?.data?.recipes);
    } catch (err) {
      console.error("API error:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // function addTodo() {
  //   if (todo.trim()) {
  //     setTodos((prev: any) => [...prev, todo]);
  //     setTodo("");
  //     setIsModalOpen(false);
  //   } else {
  //     alert("Please enter a valid todo.");
  //   }
  // }

  // function handleDelete(index: number) {
  //   setTodos((prev: any) => prev.filter((_: any, i: number) => i !== index));
  // }

  return (
    <View className="m-3">
      <Text className="text-blue-500 text-2xl text-center">Franchise Shop</Text>

      {/* <Pressable onPress={() => setIsModalOpen(true)} className="bg-blue-500 p-2 rounded-lg mt-4 w-40 w-full ml-auto">
        <Text className="text-white text-center text-lg">(+) Add Employee</Text>
      </Pressable> */}

      <Text className="text-left text-2xl mt-4 font-bold">Recepies List:</Text>

      {/* FlatList for API data */}
      <FlatList
        data={data}
        keyExtractor={(item) => item?.id?.toString()} // Make sure your API returns a unique `id`
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              SecureStore.setItemAsync('recepie', JSON.stringify(item));
              AsyncStorage.setItem('recepie', JSON.stringify(item));
              router.push({
                pathname: "components/Recepie", 
                params: {
                  recepie: JSON.stringify(item)
                } 
              })
            }}
            className="bg-red-100 mt-4 !rounded-xl border border-b border-gray-300"
          >
            <View className="p-3 flex-row gap-4">
              <Image source={{ uri: item.image }}
                style={{ height: "auto", width: 60, borderRadius: 8 }}
              />
              <View>
                <Text className="text-lg">{item.name}</Text>
                <Text className="text-gray-500">{item?.rating} ⭐</Text>
                <Text className="text-gray-500">{item?.cuisine}</Text>
                <Image source={item?.image} />
              </View>
            </View>
          </Pressable>
        )}
        className="h-[72vh]"
      />
      <Pressable
        onPress={() => router.push("components/Recepie")}
        className="bg-purple-500 p-2 rounded-lg mt-4"
      >
        <Text className="text-white text-center">Go to Second Page</Text>
      </Pressable>

      {/* Todo list */}
      {/* <View className="mt-2 flex gap-2">
        {todos.map((todo: string, index: number) => (
          <Pressable
            key={index}
            className="text-xl border border-red-300 rounded-md bg-violet-300"
            onPress={() => handleDelete(index)}
          >
            <Text className="p-2">{todo}</Text>
          </Pressable>
        ))}
      </View> */}

      {/* Modal for adding todo */}
      {/* <Modal
        animationType="slide"
        visible={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View className="flex-1 justify-center items-center bg-blur bg-opacity-150">
          <View className="p-5 rounded-lg w-80">
            <TextInput
              placeholder="Enter Todo..."
              value={todo}
              onChangeText={setTodo}
              className="border p-2 mb-4 rounded-md"
            />
            <View className="flex-row justify-around">
              <Pressable
                onPress={addTodo}
                className="bg-green-500 p-2 rounded-lg w-28"
              >
                <Text className="text-white text-center">Add</Text>
              </Pressable>
              <Pressable
                onPress={() => setIsModalOpen(false)}
                className="bg-red-500 p-2 rounded-lg w-28"
              >
                <Text className="text-white text-center">Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal> */}
    </View>
  );
}
