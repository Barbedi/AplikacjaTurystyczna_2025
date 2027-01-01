import { View } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { useTheme } from "@/src/theme";
import { Text } from "./Text";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  children,
}: EmptyStateProps) => {
  const { colors } = useTheme();
  return (
    <View className="items-center gap-2 rounded-xl border border-dashed border-border px-6 py-10">
      <Icon size={32} strokeWidth={1.5} color={colors.primary} />
      <Text className="mt-1 text-center font-sans-medium">{title}</Text>
      {description && (
        <Text className="text-center text-sm text-muted-foreground">
          {description}
        </Text>
      )}
      {children && <View className="mt-3">{children}</View>}
    </View>
  );
};
