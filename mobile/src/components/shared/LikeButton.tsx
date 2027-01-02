import { Pressable } from "react-native";
import { Heart } from "lucide-react-native";
import { Text } from "@/src/components/ui/Text";
import { useTheme } from "@/src/theme";

interface LikeButtonProps {
  liked: boolean;
  count: number;
  disabled?: boolean;
  onPress: () => void;
}

/** Serce z liczbą polubień, takie samo przy wątku i komentarzu. */
const LikeButton = ({ liked, count, disabled, onPress }: LikeButtonProps) => {
  const { colors } = useTheme();
  const color = liked ? "primary" : "muted-foreground";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Lubię to, polubienia: ${count}`}
      accessibilityState={{ selected: liked, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className="min-h-11 min-w-11 flex-row items-center gap-2 active:opacity-60"
    >
      <Heart
        size={20}
        color={colors[color]}
        fill={liked ? colors.primary : "none"}
      />
      <Text className="text-sm text-muted-foreground">{count}</Text>
    </Pressable>
  );
};

export default LikeButton;
