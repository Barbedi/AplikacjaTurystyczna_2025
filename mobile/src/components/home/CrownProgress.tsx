import { Pressable, View } from "react-native";
import { Href, useRouter } from "expo-router";
import { Text } from "@/src/components/ui/Text";

interface CrownProgressProps {
  title: string;
  /** Bez adresu to sam pasek postępu. */
  href?: Href;
  crown?: { visited: number; all: number; percent: number };
}

const CrownProgress = ({ title, href, crown }: CrownProgressProps) => {
  const router = useRouter();
  const { visited = 0, all = 0, percent = 0 } = crown ?? {};
  return (
    <Pressable
      accessibilityRole={href ? "link" : "progressbar"}
      accessibilityLabel={`${title}: ${visited} z ${all}`}
      disabled={!href}
      onPress={() => href && router.push(href)}
      className="gap-2 py-1 active:opacity-70"
    >
      <View className="flex-row items-baseline justify-between gap-3">
        <Text className="flex-1 font-sans-medium">{title}</Text>
        <Text className="text-sm text-muted-foreground">
          {crown ? `${visited} z ${all}` : "—"}
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-primary/20">
        <View
          className="h-full rounded-full bg-primary"
          style={{ width: `${Math.min(100, Number(percent))}%` }}
        />
      </View>
    </Pressable>
  );
};

export default CrownProgress;
