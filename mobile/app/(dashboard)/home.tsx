import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { Route, Search, UserRound } from "lucide-react-native";
import CrownProgress from "@/src/components/home/CrownProgress";
import Weather from "@/src/components/home/Weather";
import TrailCard from "@/src/components/trail/TrailCard";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { Screen } from "@/src/components/ui/Screen";
import { Stat } from "@/src/components/ui/Stat";
import { Heading, Text } from "@/src/components/ui/Text";
import { queryClient } from "@/src/config/queryClient";
import { useMyTrails, useProfile, useStatistics } from "@/src/hooks/queries";
import filesService from "@/src/services/file.service";
import { RecordingService } from "@/src/services/recording.service";
import { useTheme } from "@/src/theme";

const refresh = () =>
  Promise.all(
    ["profile", "statistics", "trails"].map((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    ),
  );

export default function Home() {
  const router = useRouter();
  const { colors } = useTheme();
  const profile = useProfile();
  const { data: statistics } = useStatistics();
  const trails = useMyTrails();
  const [refreshing, setRefreshing] = useState(false);

  const user = profile.data;
  const failed = profile.isError || trails.isError;
  const openPlanner = () => router.push("/(screen)/map");

  useFocusEffect(
    useCallback(() => {
      refresh();
      // Trasy zakończone bez zasięgu czekają w telefonie na wysłanie.
      RecordingService.sync().catch(console.warn);
    }, []),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refresh(),
      queryClient.invalidateQueries({ queryKey: ["weather"] }),
    ]);
    setRefreshing(false);
  };

  return (
    <Screen refreshing={refreshing} onRefresh={handleRefresh}>
      <View className="flex-row items-center justify-between gap-4">
        <View className="flex-1">
          <Heading className="text-3xl">
            {user?.name ? `Cześć, ${user.name}` : "Cześć"}
          </Heading>
          <Text className="mt-1 text-muted-foreground">
            Sprawdź pogodę i zaplanuj następne wyjście w góry.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mój profil"
          onPress={() => router.push("/(screen)/profile")}
          className="size-12 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary active:opacity-70"
        >
          {user?.profile_image ? (
            <Image
              source={{ uri: filesService.getImgUrl(user.profile_image) }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <UserRound size={22} color={colors["secondary-foreground"]} />
          )}
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="search"
        onPress={() => router.push("/(screen)/search")}
        className="h-12 flex-row items-center gap-3 rounded-lg border border-input bg-card px-4 active:bg-accent"
      >
        <Search size={18} color={colors["muted-foreground"]} />
        <Text className="text-muted-foreground">Szukaj tras i szczytów</Text>
      </Pressable>

      <Weather />

      <Card className="gap-4">
        <Heading>Korony gór</Heading>
        <CrownProgress
          title="Korona Gór Polski"
          href="/(screen)/crown/polish"
          crown={statistics?.crowns.kgp}
        />
        <CrownProgress
          title="Korona Beskidu Sądeckiego"
          href="/(screen)/crown/sadecki"
          crown={statistics?.crowns.kbs}
        />
      </Card>

      <View className="flex-row flex-wrap gap-4">
        <Stat label="Zdobyte szczyty" value={statistics?.allUserPeaks ?? "—"} />
        <Stat
          label="Utworzone trasy"
          value={statistics?.allUserTrails ?? "—"}
        />
        <Stat
          label="Najdłuższa trasa"
          value={
            statistics?.longestTrail
              ? `${statistics.longestTrail.length_km} km`
              : "—"
          }
          detail={statistics?.longestTrail?.name}
        />
        <Stat
          label="Najwyższy szczyt"
          value={
            statistics?.highestPeak
              ? `${statistics.highestPeak.elevation} m`
              : "—"
          }
          detail={statistics?.highestPeak?.name}
        />
      </View>

      <View className="gap-3">
        <View className="flex-row items-center justify-between gap-4">
          <Heading className="text-xl">Ostatnie trasy</Heading>
          <Pressable
            accessibilityRole="link"
            hitSlop={12}
            onPress={() => router.push("/(screen)/myRoutes")}
          >
            <Text className="font-sans-medium text-sm text-primary">
              Wszystkie trasy
            </Text>
          </Pressable>
        </View>
        {trails.data?.data.slice(0, 3).map((trail) => (
          <TrailCard
            key={trail.id}
            trail={trail}
            href={`/(screen)/myRoutes/${trail.id}`}
          />
        ))}
        {trails.data?.data.length === 0 && (
          <EmptyState
            icon={Route}
            title="Nie masz jeszcze żadnej trasy"
            description="Zaznacz na mapie start i metę, a szlak wyznaczymy za Ciebie."
          >
            <Button title="Zaplanuj trasę" onPress={openPlanner} />
          </EmptyState>
        )}
        {!trails.data &&
          (failed ? (
            <EmptyState
              icon={Route}
              title="Nie udało się wczytać tras"
              description="Sprawdź połączenie z internetem."
            >
              <Button
                title="Spróbuj ponownie"
                variant="outline"
                onPress={refresh}
              />
            </EmptyState>
          ) : (
            <Skeleton className="h-40" />
          ))}
      </View>
    </Screen>
  );
}
