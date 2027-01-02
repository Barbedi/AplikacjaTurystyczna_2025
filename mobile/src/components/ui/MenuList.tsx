import { Pressable, View } from "react-native";
import { Href, useRouter } from "expo-router";
import { ChevronRight, LucideIcon } from "lucide-react-native";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { Text } from "./Text";

export interface MenuItem {
  label: string;
  icon: LucideIcon;
  href: Href;
  /** Liczba nowych rzeczy na tym ekranie. */
  badge?: number;
}

/** Lista przejść do kolejnych ekranów. */
export const MenuList = ({ items }: { items: MenuItem[] }) => {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <Card className="overflow-hidden p-0">
      {items.map(({ label, icon: Icon, href, badge = 0 }, index) => (
        <Pressable
          key={label}
          accessibilityRole="link"
          accessibilityLabel={badge ? `${label}, nowe: ${badge}` : label}
          onPress={() => router.push(href)}
          className={cn(
            "min-h-14 flex-row items-center gap-4 px-4 py-3 active:bg-accent",
            index > 0 && "border-t border-border",
          )}
        >
          <View className="size-9 items-center justify-center rounded-lg bg-secondary">
            <Icon size={18} color={colors["secondary-foreground"]} />
          </View>
          <Text className="flex-1 font-sans-medium">{label}</Text>
          <Badge count={badge} />
          <ChevronRight size={18} color={colors["muted-foreground"]} />
        </Pressable>
      ))}
    </Card>
  );
};
