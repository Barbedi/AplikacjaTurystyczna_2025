import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { cn } from "@/src/utils/cn";

const neutral = { box: "border-border bg-muted", text: "text-foreground" };

// Końcówka bywa różna: "Łatwa", "Łatwe" i "Łatwy" to ten sam poziom.
const styles: Record<string, typeof neutral> = {
  "bardzo łatw": {
    box: "border-sky-600/40 bg-sky-500/10",
    text: "text-sky-800 dark:text-sky-300",
  },
  łatw: {
    box: "border-emerald-600/40 bg-emerald-500/10",
    text: "text-emerald-800 dark:text-emerald-300",
  },
  średni: {
    box: "border-amber-600/40 bg-amber-500/10",
    text: "text-amber-800 dark:text-amber-300",
  },
  trudn: {
    box: "border-orange-600/40 bg-orange-500/10",
    text: "text-orange-800 dark:text-orange-300",
  },
  "bardzo trudn": {
    box: "border-red-600/40 bg-red-500/10",
    text: "text-red-800 dark:text-red-300",
  },
};

const DifficultyBadge = ({ difficulty }: { difficulty?: string | null }) => {
  if (!difficulty) return null;
  const level = difficulty.trim().toLowerCase().replace(/[aey]$/, "");
  const { box, text } = styles[level] ?? neutral;
  return (
    <View className={cn("rounded-full border px-2 py-0.5", box)}>
      <Text className={cn("font-sans-medium text-xs", text)}>{difficulty}</Text>
    </View>
  );
};

export default DifficultyBadge;
