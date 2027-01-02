import { ActivityIndicator, Pressable, PressableProps } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";
import { Text } from "./Text";

const variants = {
  default: {
    box: "bg-primary",
    text: "text-primary-foreground",
    icon: "primary-foreground",
  },
  outline: {
    box: "border border-input bg-card",
    text: "text-foreground",
    icon: "foreground",
  },
  destructive: {
    box: "bg-destructive",
    text: "text-destructive-foreground",
    icon: "destructive-foreground",
  },
} as const;

interface ButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  icon?: LucideIcon;
  variant?: keyof typeof variants;
  loading?: boolean;
}

export const Button = ({
  title,
  icon: Icon,
  variant = "default",
  loading = false,
  disabled,
  className,
  ...props
}: ButtonProps) => {
  const { colors } = useTheme();
  const style = variants[variant];
  const color = colors[style.icon];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      className={cn(
        "min-h-12 flex-row items-center justify-center gap-2 rounded-lg px-5 py-3 active:opacity-80",
        style.box,
        inactive && "opacity-50",
        className,
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        Icon && <Icon size={18} color={color} />
      )}
      <Text className={cn("font-sans-medium", style.text)}>{title}</Text>
    </Pressable>
  );
};
