import { RefObject, useRef } from "react";
import {
  HostInstance,
  RefreshControl,
  ScrollView,
  ScrollViewInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/src/theme";

interface ScreenProps {
  children: React.ReactNode;
  /** Ekran z nagłówkiem nawigacji, który sam omija pasek stanu. */
  withHeader?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Element, do którego ekran przewija się po wczytaniu. */
  scrollTarget?: RefObject<HostInstance | null>;
}

/** Przewijany ekran w kolorach aplikacji. */
export const Screen = ({
  children,
  withHeader = false,
  refreshing = false,
  onRefresh,
  scrollTarget,
}: ScreenProps) => {
  const { colors } = useTheme();
  const scroll = useRef<ScrollViewInstance>(null);
  const touched = useRef(false);

  // Treść wczytuje się po kawałku i przesuwa cel, więc poprawiamy pozycję
  // przy każdej zmianie, aż użytkownik dotknie ekranu.
  const scrollToTarget = () => {
    const content = scroll.current?.getInnerViewRef();
    if (touched.current || !content) return;
    scrollTarget?.current?.measureLayout(content, (_x, y) =>
      scroll.current?.scrollTo({ y: Math.max(0, y - 120), animated: false }),
    );
  };

  return (
    <SafeAreaView
      edges={withHeader ? ["left", "right"] : ["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        ref={scroll}
        onContentSizeChange={scrollToTarget}
        onTouchStart={() => {
          touched.current = true;
        }}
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
