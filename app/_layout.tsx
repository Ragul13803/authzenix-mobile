import { Stack } from "expo-router";
import '../global.css';
import Toast from "react-native-toast-message";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <Toast position="top" topOffset={50} />
    </SafeAreaProvider>
  );
}