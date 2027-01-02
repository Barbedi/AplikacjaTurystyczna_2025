import { Pressable } from "react-native";
import { Stack, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useTheme } from "@/src/theme";

const titles = {
  search: "Szukaj",
  map: "Zaplanuj trasę",
  record: "Nagraj trasę",
  "record-summary": "Podsumowanie trasy",
  stats: "Statystyki",
  profile: "Mój profil",
  reviews: "Moje opinie",
  notifications: "Powiadomienia",
  "myRoutes/index": "Moje trasy",
  "favourites/index": "Ulubione trasy",
  "proposed/index": "Proponowane trasy",
  "region/[name]": "Trasy",
  "trail/[id]": "Trasa",
  "activity/index": "Moje aktywności",
  "activity/[id]": "Aktywność",
  "peaks/index": "Moje szczyty",
  "peaks/add": "Dodaj szczyt",
  "peaks/[id]": "Szczyt",
  "crown/index": "Korony gór",
  "crown/[name]": "Korona",
  "groups/index": "Grupy",
  "groups/[id]": "Grupa",
  "shared/index": "Społeczność",
  "shared/new": "Nowy wątek",
  "shared/[id]": "Wątek",
};

export default function ScreenLayout() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerTitleAlign: "center",
        headerTintColor: colors.foreground,
        headerTitleStyle: { fontFamily: "Lora_600SemiBold" },
        headerStyle: { backgroundColor: colors.card },
        contentStyle: { backgroundColor: colors.background },
        // Pierwszy ekran tego stosu nie dostaje na iOS systemowej strzałki.
        headerLeft: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Wstecz"
            hitSlop={10}
            onPress={() =>
              router.canGoBack()
                ? router.back()
                : router.replace("/(dashboard)/home")
            }
            className="size-9 items-center justify-center active:opacity-60"
          >
            <ArrowLeft size={22} color={colors.foreground} />
          </Pressable>
        ),
      }}
    >
      {Object.entries(titles).map(([name, title]) => (
        <Stack.Screen key={name} name={name} options={{ title }} />
      ))}
    </Stack>
  );
}
