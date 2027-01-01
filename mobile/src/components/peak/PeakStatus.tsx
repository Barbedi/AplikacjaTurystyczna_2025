import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { cn } from "@/src/utils/cn";

interface PeakStatusProps {
  visited: boolean;
  verified?: boolean;
}

/** Czy szczyt jest zdobyty i potwierdzony zdjęciem z GPS. */
const PeakStatus = ({ visited, verified }: PeakStatusProps) => (
  <View
    className={cn(
      "rounded-full border border-border bg-muted px-2 py-0.5",
      visited && "border-primary/40 bg-primary/10",
      verified && "border-success/40 bg-success/10",
    )}
  >
    <Text
      className={cn(
        "font-sans-medium text-xs text-muted-foreground",
        visited && "text-primary",
        verified && "text-success",
      )}
    >
      {verified ? "Potwierdzony" : visited ? "Zdobyty" : "Do zdobycia"}
    </Text>
  </View>
);

export default PeakStatus;
