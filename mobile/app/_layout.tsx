import "../global.css";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
} from "@expo-google-fonts/figtree";
import { Lora_600SemiBold } from "@expo-google-fonts/lora";
import { Ionicons } from "@expo/vector-icons";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast, { ToastConfigParams } from "react-native-toast-message";
import { CustomToast } from "@/src/components/CustomToast";
import { setSessionExpiredHandler } from "@/src/config/api";
import { queryClient } from "@/src/config/queryClient";
import { loadThemePreference, useTheme } from "@/src/theme";
import { toast } from "@/src/utils/toast";

const toastConfig = {
  success: (props: ToastConfigParams<unknown>) => (
    <CustomToast {...props} type="success" />
  ),
  error: (props: ToastConfigParams<unknown>) => (
    <CustomToast {...props} type="error" />
  ),
  info: (props: ToastConfigParams<unknown>) => (
    <CustomToast {...props} type="info" />
  ),
};

export default function RootLayout() {
  const { colors } = useTheme();
  const [themeReady, setThemeReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Lora_600SemiBold,
  });

  useEffect(() => {
    loadThemePreference()
      .then((preference) => colorScheme.set(preference))
      .catch(console.warn)
      .finally(() => setThemeReady(true));
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      toast.info("Sesja wygasła", "Zaloguj się ponownie");
      router.replace("/login");
    });
  }, []);

  if (!themeReady || (!fontsLoaded && !fontError)) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        />
        <View
          style={[StyleSheet.absoluteFill, { zIndex: 9999, elevation: 9999 }]}
          pointerEvents="box-none"
        >
          <Toast config={toastConfig} />
        </View>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
