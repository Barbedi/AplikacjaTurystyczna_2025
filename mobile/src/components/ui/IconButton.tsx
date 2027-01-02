import { Pressable, PressableProps } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";

interface IconButtonProps extends Omit<PressableProps, "children"> {
  /** Czytany przez czytnik ekranu, bo ikona nie ma podpisu. */
  label: string;
  icon: LucideIcon;
  color?: "foreground" | "muted-foreground" | "destructive";
  filled?: boolean;
}

export const IconButton = ({
  label,
  icon: Icon,
  color = "muted-foreground",
  filled = false,
  disabled,
  className,
  ...props
}: IconButtonProps) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      className={cn(
        "size-11 items-center justify-center rounded-full active:bg-accent",
        disabled && "opacity-50",
        className,
      )}
      {...props}
    >
      <Icon
        size={20}
        color={colors[color]}
        fill={filled ? colors[color] : "none"}
      />
    </Pressable>
  );
};
