import { View } from "react-native";
import { Text } from "./Text";

/** Liczba nowych rzeczy w kółku; przy zerze nic nie pokazuje. */
export const Badge = ({ count }: { count: number }) =>
  count > 0 ? (
    <View className="h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2">
      <Text
        maxFontSizeMultiplier={1.2}
        className="font-sans-semibold text-xs text-primary-foreground"
      >
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  ) : null;
