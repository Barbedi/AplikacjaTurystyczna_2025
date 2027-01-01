import { Fragment } from "react";
import { Pressable, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import {
  Circle,
  Ellipsis,
  House,
  LucideIcon,
  Mountain,
  Route,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/src/components/ui/Text";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";

const tabs: { name: string; title: string; icon: LucideIcon }[] = [
  { name: "home", title: "Panel", icon: House },
  { name: "trails", title: "Trasy", icon: Route },
  { name: "summits", title: "Szczyty", icon: Mountain },
  { name: "more", title: "Więcej", icon: Ellipsis },
];

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];

const TabBar = ({ state, navigateToTab }: TabBarProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const current = state.routes[state.index].name;

  return (
    <View
      accessibilityRole="tablist"
      className="flex-row items-center border-t border-border bg-card px-1 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      {tabs.map(({ name, title, icon: Icon }, index) => {
        const active = name === current;
        return (
          <Fragment key={name}>
            {/* Nagrywanie to czynność, nie zakładka, więc otwiera osobny ekran. */}
            {index === 2 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Nagraj trasę"
                onPress={() => router.push("/(screen)/record")}
                className="flex-1 items-center gap-1 active:opacity-80"
              >
                <View className="-mt-7 size-14 items-center justify-center rounded-full bg-primary">
                  <Circle
                    size={22}
                    color={colors["primary-foreground"]}
                    fill={colors["primary-foreground"]}
                  />
                </View>
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                  className="font-sans-semibold text-xs text-primary"
                >
                  Nagraj
                </Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                const route = state.routes.find((r) => r.name === name);
                if (route) navigateToTab(route.key);
              }}
              className="min-h-12 flex-1 items-center justify-center gap-1 active:opacity-70"
            >
              <Icon
                size={22}
                color={active ? colors.primary : colors["muted-foreground"]}
              />
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                className={cn(
                  "text-xs",
                  active
                    ? "font-sans-semibold text-primary"
                    : "text-muted-foreground",
                )}
              >
                {title}
              </Text>
            </Pressable>
          </Fragment>
        );
      })}
    </View>
  );
};

export default function DashboardLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {tabs.map(({ name, title }) => (
        <Tabs.Screen key={name} name={name} options={{ title }} />
      ))}
    </Tabs>
  );
}
