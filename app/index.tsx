import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import LoginScreen from "./components/screens/LoginScreen";
import Toast from "react-native-toast-message";
import { View } from "react-native";

export default function App() {
  return (
    <>
      {/* <SafeAreaView style={{ flex: 1 }}> */}
        <LoginScreen />
      {/* </SafeAreaView> */}
    </>
  );
}