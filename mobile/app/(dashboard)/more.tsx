import { useEffect, useState } from "react";
import { View } from "react-native";
import { MessageSquareText, UserRound, Users } from "lucide-react-native";
import { MenuItem, MenuList } from "@/src/components/ui/MenuList";
import { Screen } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { Heading } from "@/src/components/ui/Text";
import {
  loadThemePreference,
  saveThemePreference,
  ThemePreference,
} from "@/src/theme";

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
        <SegmentedControl
          label="Motyw"
          options={themes}
          value={theme}
          onChange={(value) => {
            setTheme(value);
            saveThemePreference(value);
          }}
        />
      </View>
    </Screen>
  );
}
