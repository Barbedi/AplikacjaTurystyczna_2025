import { Stack } from "expo-router";
import { useTheme } from "@/src/theme";

export default function ScreenLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackButtonDisplayMode: "minimal",
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "600",
          color: "#fff",
        },
        headerStyle: {
          backgroundColor: "#5996eb",
        },
      }}
    >
      <Stack.Screen
        name="crown"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="proposed"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="myRoutes"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="shared"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="activity"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="search"
        options={{
          title: "Szukaj",
          headerTitleAlign: "center",
          headerTintColor: colors.foreground,
          headerTitleStyle: { fontFamily: "Lora_600SemiBold" },
          headerStyle: { backgroundColor: colors.card },
        }}
      />

      <Stack.Screen
        name="stats"
        options={{
          title: "Statystyki",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="record-summary"
        options={{
          title: "Podsumowanie Trasy",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="favourites"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="map"
        options={{
          title: "Mapa",
          headerTitleAlign: "center",
        }}
      />

      <Stack.Screen
        name="peaks"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="record"
        options={{
          title: "Nagraj Trasę",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="profile"
        options={{
          title: "Mój profil",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="reviews"
        options={{
          title: "Recenzje",
          headerTitleAlign: "center",
        }}
      />
    </Stack>
  );
}
