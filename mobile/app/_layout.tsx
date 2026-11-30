import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor="#FBF6EE" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#FBF6EE" } }} />
    </SafeAreaProvider>
  );
}
