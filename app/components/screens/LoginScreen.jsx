/* eslint-disable react/jsx-no-undef */
import React, { useEffect, useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet, // Added StyleSheet for more organized styling
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import api from "../../services/api";
import { connectSocket } from "../../services/socket";
import Toast from "react-native-toast-message";
import axios from "axios";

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
        visibilityTime: 2000,
      });
      return;
    }

    if (isSignup && !username) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please enter a username",
        visibilityTime: 2000,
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
        visibilityTime: 2000,
      });
      console.log("err", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>Chat App</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {isSignup ? "Create Account" : "Welcome Back! login in to continue"}
        </Text>

        {isSignup && (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username:</Text>
            <TextInput
              placeholder="Enter your username"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              placeholderTextColor="#999"
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email:</Text>
          <TextInput
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Password:</Text>
          <TextInput
            placeholder="Enter your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            placeholderTextColor="#999"
          />
        </View>

        <TouchableOpacity
          onPress={handleAuth}
          disabled={loading}
          style={[styles.authButton, loading && styles.authButtonLoading]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.authButtonText}>
              {isSignup ? "Sign Up" : "Log In"}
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
          style={styles.toggleAuthButton}
        >
          <Text style={styles.toggleAuthButtonText}>
            {isSignup
              ? "Already have an account? Log In"
              : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Using StyleSheet for better organization and readability
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f2f5", // Light gray background
    paddingHorizontal: 20,
  },
  appTitle: {
    fontSize: 42, // Slightly larger title
    fontWeight: "bold",
    color: "#333",
    marginBottom: 40, // More space below title
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16, // Softer corners
    padding: 24,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000", // Add shadow for depth
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 28, // Slightly larger card title
    fontWeight: "600", // Semi-bold
    textAlign: "center",
    color: "#333",
    marginBottom: 28, // More space below card title
  },
  inputGroup: {
    marginBottom: 16, // Space between input groups
  },
  inputLabel: {
    fontSize: 16,
    color: "#555",
    marginBottom: 8,
    fontWeight: "500", // Medium font weight for labels
  },
  input: {
    borderWidth: 1,
    borderColor: "#e0e0e0", // Lighter border color
    borderRadius: 10, // Rounded input fields
    paddingVertical: 12, // More vertical padding
    paddingHorizontal: 15,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#fdfdfd", // Slight background for input
  },
  authButton: {
    backgroundColor: "#007bff", // A common blue for primary actions
    borderRadius: 10,
    paddingVertical: 14, // More padding for a taller button
    marginTop: 20, // Space above the button
    justifyContent: "center",
    alignItems: "center",
  },
  authButtonLoading: {
    backgroundColor: "#6c757d", // A subtle gray when loading
  },
  authButtonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700", // Bolder text
    fontSize: 17, // Slightly larger text
  },
  toggleAuthButton: {
    marginTop: 25, // More space above this button
  },
  toggleAuthButtonText: {
    textAlign: "center",
    color: "#007bff", // Matching the primary button color
    fontSize: 16,
    fontWeight: "500",
  },
});