import { View } from "react-native";
import { CircleCheck, CircleX, Info } from "lucide-react-native";
import { useTheme } from "@/src/theme";
import { Text } from "./ui/Text";

const types = {
  success: { icon: CircleCheck, color: "success" },
  error: { icon: CircleX, color: "destructive" },
  info: { icon: Info, color: "primary" },
} as const;

interface CustomToastProps {
  text1?: string;
  text2?: string;
  type: keyof typeof types;
}

export function CustomToast({ text1, text2, type }: CustomToastProps) {
  const { colors } = useTheme();
  const { icon: Icon, color } = types[type];
  return (
    <View
      accessibilityRole="alert"
      className="w-[90%] flex-row items-center gap-3 rounded-xl border border-border bg-popover p-4 shadow-lg"
    >
      <Icon size={22} color={colors[color]} />
      <View className="flex-1">
        <Text className="font-sans-medium">{text1}</Text>
        {text2 && (
          <Text className="text-sm text-muted-foreground">{text2}</Text>
        )}
      </View>
    </View>
  );
}
