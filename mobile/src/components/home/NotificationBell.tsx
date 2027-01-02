import { useEffect } from "react";
import { AppState, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Bell } from "lucide-react-native";
import { Text } from "@/src/components/ui/Text";
import { queryClient } from "@/src/config/queryClient";
import { useNotifications } from "@/src/hooks/queries";
import { useTheme } from "@/src/theme";

/** Dzwonek z liczbą nowych powiadomień. */
const NotificationBell = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const unread = useNotifications().data?.unread ?? 0;

  // Po powrocie do aplikacji, a nie co minutę: nagrywanie trasy trzyma ją
  // w tle i stałe odpytywanie zużywałoby baterię.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Powiadomienia, nowe: ${unread}`}
      onPress={() => router.push("/(screen)/notifications")}
      className="size-12 items-center justify-center rounded-full active:bg-accent"
    >
      <Bell size={22} color={colors.foreground} />
      {unread > 0 && (
        <View className="absolute right-0.5 top-0.5 h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1">
          <Text
            maxFontSizeMultiplier={1}
            className="font-sans-semibold text-xs text-primary-foreground"
          >
            {unread > 99 ? "99+" : unread}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export default NotificationBell;
