/* eslint-disable react/jsx-no-undef */
import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import api from "../../services/api";
import { connectSocket } from "../../services/socket";
import Toast from "react-native-toast-message";

export default function LoginScreen() {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    // Basic validation
    if (!email || !password) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fill in all fields",
        visibilityTime: 3000,
      });
      return;
    }

    if (isSignup && !username) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please enter a username",
        visibilityTime: 3000,
      });
      return;
    }

    try {
      setLoading(true);

      const endpoint = isSignup ? "/auth/register" : "/auth/login";

      const payload = isSignup
        ? { username, email, password }
        : { email, password };

      const res = await api.post(endpoint, payload);

      if (!isSignup) {
        await AsyncStorage.setItem("token", res.data.token);
        await AsyncStorage.setItem("user", JSON.stringify(res.data.user));

        connectSocket(res.data.token);

        Toast.show({
          type: "success",
          text1: "Login Successful",
          text2: `Welcome back, ${res.data.user.username}`,
          visibilityTime: 2000,
        });

        setTimeout(() => {
          router.replace("/components/screens/ChatListScreen");
        }, 2000);
      } else {
        Toast.show({
          type: "success",
          text1: "Signup Successful",
          text2: "Account created! Please login.",
          visibilityTime: 2500,
        });

        setIsSignup(false);
        setUsername("");
        setEmail("");
        setPassword("");
      }
    } catch (err) {
      Toast.show({
        type: "error",
        text1: isSignup ? "Signup Failed" : "Login Failed",
        text2: err.response?.data?.message || "Something went wrong",
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <View className="border-2 border-blue-300 rounded-xl p-6 w-11/12 max-w-md">

        <Text className="text-2xl font-bold text-center mb-6">
          {isSignup ? "Sign Up" : "Login"}
        </Text>

        {isSignup && (
          <>
            <Text className="mb-2">Username:</Text>
            <TextInput
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              className="border border-gray-300 rounded-md p-3 mb-3 w-full"
            />
          </>
        )}

        <Text className="mb-2">Email:</Text>
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          className="border border-gray-300 rounded-md p-3 mb-3 w-full"
        />

        <Text className="mb-2">Password:</Text>
        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          className="border border-gray-300 rounded-md p-3 mb-6 w-full"
        />

        <TouchableOpacity
          onPress={handleAuth}
          disabled={loading}
          className={`rounded-xl p-3 mt-2 ${
            loading ? "bg-yellow-300" : "bg-yellow-500"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-center font-semibold text-base">
              {isSignup ? "Register" : "Login"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setIsSignup(!isSignup);
            setUsername("");
            setEmail("");
            setPassword("");
          }}
        >
          <Text className="text-center mt-5 text-blue-500">
            {isSignup
              ? "Already have an account? Login"
              : "Don't have an account? Sign up"}
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}