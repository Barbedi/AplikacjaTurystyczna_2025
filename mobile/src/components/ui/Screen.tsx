import { RefreshControl, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/src/theme";

interface ScreenProps {
  children: React.ReactNode;
  /** Ekran z nagłówkiem nawigacji, który sam omija pasek stanu. */
  withHeader?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/** Przewijany ekran w kolorach aplikacji. */
export const Screen = ({
  children,
  withHeader = false,
  refreshing = false,
  onRefresh,
}: ScreenProps) => {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={withHeader ? ["left", "right"] : ["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 24 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh && (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          )
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
};
