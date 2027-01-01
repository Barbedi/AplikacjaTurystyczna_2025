import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { MessageSquareText, UserRound, Users } from "lucide-react-native";
import { MenuItem, MenuList } from "@/src/components/ui/MenuList";
import { Screen } from "@/src/components/ui/Screen";
import { Heading, Text } from "@/src/components/ui/Text";
import {
  loadThemePreference,
  saveThemePreference,
  ThemePreference,
} from "@/src/theme";
import { cn } from "@/src/utils/cn";

const items: MenuItem[] = [
  { label: "Społeczność", icon: Users, href: "/(screen)/shared" },
  { label: "Moje opinie", icon: MessageSquareText, href: "/(screen)/reviews" },
  { label: "Mój profil", icon: UserRound, href: "/(screen)/profile" },
];

const themes: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "Jak telefon" },
  { value: "light", label: "Jasny" },
  { value: "dark", label: "Ciemny" },
];

export default function MoreTab() {
  const [theme, setTheme] = useState<ThemePreference>("system");

  useEffect(() => {
    loadThemePreference().then(setTheme);
  }, []);

  return (
    <Screen>
      <Heading className="text-3xl">Więcej</Heading>
      <MenuList items={items} />
      <View className="gap-3">
        <Heading className="text-xl">Motyw</Heading>
        <View
          accessibilityRole="radiogroup"
          className="flex-row gap-1 rounded-lg bg-muted p-1"
        >
          {themes.map(({ value, label }) => (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: theme === value }}
              onPress={() => {
                setTheme(value);
                saveThemePreference(value);
              }}
              className={cn(
                "min-h-11 flex-1 items-center justify-center rounded-md border border-transparent",
                theme === value && "border-border bg-card",
              )}
            >
              <Text
                className={cn(
                  "text-sm",
                  theme === value
                    ? "font-sans-medium"
                    : "text-muted-foreground",
                )}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}
