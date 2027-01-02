import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Href, useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import { Card } from "@/src/components/ui/Card";
import { Heading, Text } from "@/src/components/ui/Text";
import { usePeakSearch, usePublicTrails } from "@/src/hooks/queries";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";

interface Result {
  id: number;
  name: string;
  region?: string;
  value: string;
  href: Href;
}

const Results = ({ title, items }: { title: string; items: Result[] }) => {
  const router = useRouter();
  if (items.length === 0) return null;
  return (
    <View className="gap-3">
      <Heading>{title}</Heading>
      <Card className="overflow-hidden p-0">
        {items.map(({ id, name, region, value, href }, index) => (
          <Pressable
            key={id}
            accessibilityRole="link"
            onPress={() => router.push(href)}
            className={cn(
              "flex-row items-center gap-4 px-4 py-3 active:bg-accent",
              index > 0 && "border-t border-border",
            )}
          >
            <View className="flex-1">
              <Text className="font-sans-medium">{name}</Text>
              <Text className="text-sm text-muted-foreground">
                {region || "Nieznany region"}
              </Text>
            </View>
            <Text>{value}</Text>
          </Pressable>
        ))}
      </Card>
    </View>
  );
};

export default function SearchScreen() {
  const { colors, isDark } = useTheme();
  const [text, setText] = useState("");
  const peaks = usePeakSearch(text);
  const publicTrails = usePublicTrails();

  const phrase = text.trim().toLowerCase();
  const ready = phrase.length >= 2;
  const trails = ready
    ? (publicTrails.data?.data ?? []).filter((trail) =>
        `${trail.name} ${trail.region}`.toLowerCase().includes(phrase),
      )
    : [];
  const foundPeaks = ready ? (peaks.data ?? []) : [];
  const failed = peaks.isError || publicTrails.isError;
  const loading = peaks.isFetching || publicTrails.isLoading;

  let message = "";
  if (!ready) message = "Wpisz co najmniej 2 litery, np. Rysy.";
  else if (failed) message = "Nie udało się wczytać wszystkich wyników.";
  else if (loading && !foundPeaks.length && !trails.length)
    message = "Szukam...";
  else if (!foundPeaks.length && !trails.length)
    message = "Nic nie znaleziono. Sprawdź pisownię.";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 24 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View className="h-12 flex-row items-center gap-3 rounded-lg border border-input bg-card pl-4">
        <Search size={18} color={colors["muted-foreground"]} />
        <TextInput
          autoFocus
          accessibilityLabel="Szukaj tras i szczytów"
          placeholder="Szukaj tras i szczytów"
          placeholderTextColor={colors["muted-foreground"]}
          keyboardAppearance={isDark ? "dark" : "light"}
          autoCorrect={false}
          returnKeyType="search"
          value={text}
          onChangeText={setText}
          className="h-full flex-1 font-sans text-foreground"
          style={{ fontSize: 16 }}
        />
        {text !== "" && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Wyczyść"
            onPress={() => setText("")}
            className="h-full w-12 items-center justify-center"
          >
            <X size={18} color={colors["muted-foreground"]} />
          </Pressable>
        )}
      </View>
      {message !== "" && (
        <Text className="text-muted-foreground">{message}</Text>
      )}
      <Results
        title="Szczyty"
        items={foundPeaks.map((peak) => ({
          id: peak.id,
          name: peak.name,
          region: peak.region,
          value: `${peak.elevation} m`,
          href: `/(screen)/peaks/${peak.id}`,
        }))}
      />
      <Results
        title="Trasy"
        items={trails.map((trail) => ({
          id: trail.id,
          name: trail.name,
          region: trail.region,
          value: `${trail.length_km} km`,
          href: `/(screen)/trail/${trail.id}`,
        }))}
      />
    </ScrollView>
  );
}
