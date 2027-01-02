import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { useFocusEffect } from "expo-router";
import {
  MessageSquareText,
  MessagesSquare,
  UserRound,
  Users,
} from "lucide-react-native";
import { MenuItem, MenuList } from "@/src/components/ui/MenuList";
import { Screen } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { Heading } from "@/src/components/ui/Text";
import { useGroups } from "@/src/hooks/groups";
import {
  loadThemePreference,
  saveThemePreference,
  ThemePreference,
} from "@/src/theme";

const getItems = (unread: number): MenuItem[] => [
  { label: "Społeczność", icon: MessagesSquare, href: "/(screen)/shared" },
  {
    label: "Grupy",
    icon: Users,
    href: "/(screen)/groups",
    badge: unread,
  },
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
  const { data: groups = [], refetch } = useGroups();
  const unread = groups.reduce((sum, group) => sum + group.unread, 0);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  useEffect(() => {
    loadThemePreference().then(setTheme);
  }, []);

  return (
    <Screen>
      <Heading className="text-3xl">Więcej</Heading>
      <MenuList items={getItems(unread)} />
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
