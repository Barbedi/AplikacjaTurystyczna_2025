import { View } from "react-native";
import CrownProgress from "@/src/components/home/CrownProgress";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { Stat } from "@/src/components/ui/Stat";
import { Heading } from "@/src/components/ui/Text";
import { useProfile, useStatistics } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { formatDate2 } from "@/src/utils/format";

export default function StatsScreen() {
  const profile = useProfile();
  const { data: statistics, isError, refetch } = useStatistics();
  // Bez profilu nie wiadomo, czyje statystyki pobrać.
  const reload = () => (profile.data ? refetch() : profile.refetch());
  const refresh = useRefresh(reload);

  if (!statistics) {
    return (
      <Screen withHeader>
        {isError || profile.isError ? (
          <ErrorState
            title="Nie udało się wczytać statystyk"
            onRetry={reload}
          />
        ) : (
          <>
            <Skeleton className="h-48" />
            <Skeleton className="h-72" />
          </>
        )}
      </Screen>
    );
  }

  const { crowns, longestTrail, highestPeak, lastPeak } = statistics;

  return (
    <Screen withHeader {...refresh}>
      <Card className="gap-4">
        <Heading>Korony gór</Heading>
        <CrownProgress
          title="Korona Gór Polski"
          href="/(screen)/crown/polish"
          crown={crowns.kgp}
        />
        <CrownProgress
          title="Korona Beskidu Sądeckiego"
          href="/(screen)/crown/sadecki"
          crown={crowns.kbs}
        />
      </Card>

      <View className="gap-3">
        <Heading className="text-xl">Szczyty</Heading>
        <View className="flex-row flex-wrap gap-4">
          <Stat label="Zdobyte" value={statistics.allUserPeaks} />
          <Stat
            label="Najwyższy"
            value={highestPeak ? `${highestPeak.elevation} m` : "—"}
            detail={highestPeak?.name}
          />
          <Stat
            label="Ostatnio dodany"
            value={lastPeak?.name ?? "—"}
            detail={lastPeak ? formatDate2(lastPeak.created_at) : undefined}
          />
        </View>
      </View>

      <View className="gap-3">
        <Heading className="text-xl">Trasy</Heading>
        <View className="flex-row flex-wrap gap-4">
          <Stat label="Utworzone" value={statistics.allUserTrails} />
          <Stat label="Udostępnione" value={statistics.allUserTrailsShared} />
          <Stat
            label="Najdłuższa"
            value={longestTrail ? `${longestTrail.length_km} km` : "—"}
            detail={longestTrail?.name}
          />
        </View>
      </View>
    </Screen>
  );
}
