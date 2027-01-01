import { Pressable, View } from "react-native";
import { cn } from "@/src/utils/cn";
import { Text } from "./Text";

interface SegmentedControlProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Przełącznik kilku opcji, z których wybrana jest zawsze jedna. */
export const SegmentedControl = <T extends string>({
  label,
  options,
  value: selected,
  onChange,
}: SegmentedControlProps<T>) => (
  <View
    accessibilityRole="radiogroup"
    accessibilityLabel={label}
    className="flex-row gap-1 rounded-lg bg-muted p-1"
  >
    {options.map(({ value, label }) => (
      <Pressable
        key={value}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected === value }}
        onPress={() => onChange(value)}
        className={cn(
          "min-h-11 flex-1 items-center justify-center rounded-md border border-transparent",
          selected === value && "border-border bg-card",
        )}
      >
        <Text
          className={cn(
            "text-sm",
            selected === value ? "font-sans-medium" : "text-muted-foreground",
          )}
        >
          {label}
        </Text>
      </Pressable>
    ))}
  </View>
);
