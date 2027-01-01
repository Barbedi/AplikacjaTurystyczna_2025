import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";
import { Dialog } from "./Dialog";
import { Text } from "./Text";

interface SelectProps {
  label: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

/** Pole z listą do wyboru, wyglądające jak Field. */
export const Select = ({
  label,
  placeholder = "Wybierz",
  options,
  value: selected,
  onChange,
}: SelectProps) => {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const current = options.find(({ value }) => value === selected)?.label;

  return (
    <View className="gap-2">
      <Text className="font-sans-medium text-sm">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: current ?? placeholder }}
        onPress={() => setOpen(true)}
        className="h-12 flex-row items-center justify-between gap-3 rounded-lg border border-input bg-card px-4 active:bg-accent"
      >
        <Text
          numberOfLines={1}
          className={cn("flex-1", !current && "text-muted-foreground")}
        >
          {current ?? placeholder}
        </Text>
        <ChevronDown size={18} color={colors["muted-foreground"]} />
      </Pressable>
      <Dialog visible={open} title={label} onClose={() => setOpen(false)}>
        <ScrollView style={{ maxHeight: 360 }}>
          {options.map(({ value, label }, index) => (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: value === selected }}
              onPress={() => {
                onChange(value);
                setOpen(false);
              }}
              className={cn(
                "min-h-12 flex-row items-center gap-3 py-2 active:opacity-70",
                index > 0 && "border-t border-border",
              )}
            >
              <Text className="flex-1">{label}</Text>
              {value === selected && <Check size={18} color={colors.primary} />}
            </Pressable>
          ))}
        </ScrollView>
      </Dialog>
    </View>
  );
};
