import { TextInput, TextInputProps, View } from "react-native";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";
import { Text } from "./Text";

interface FieldProps extends TextInputProps {
  label: string;
}

/** Pole formularza z podpisem. */
export const Field = ({ label, multiline, ...props }: FieldProps) => {
  const { colors, isDark } = useTheme();
  return (
    <View className="gap-2">
      <Text className="font-sans-medium text-sm">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors["muted-foreground"]}
        selectionColor={colors.primary}
        keyboardAppearance={isDark ? "dark" : "light"}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        className={cn(
          "rounded-lg border border-input bg-card px-4 font-sans text-foreground focus:border-ring",
          multiline ? "h-28 py-3" : "h-12",
        )}
        // Bez klasy text-base: jej lineHeight przesuwa tekst w polu na iOS.
        style={{ fontSize: 16 }}
        {...props}
      />
    </View>
  );
};
