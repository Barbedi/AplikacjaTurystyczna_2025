import { Stack, useLocalSearchParams } from "expo-router";
import CrownProgress from "@/src/components/home/CrownProgress";
import PeakList from "@/src/components/peak/PeakList";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import {
  CrownName,
  useCrownPeaks,
  useMyPeaks,
  useStatistics,
} from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";

const crowns = {
  polish: { title: "Korona Gór Polski", statistic: "kgp" },
  sadecki: { title: "Korona Beskidu Sądeckiego", statistic: "kbs" },
} as const;

export default function CrownScreen() {
  const { name } = useLocalSearchParams<{ name: CrownName }>();
  const { title, statistic } = crowns[name] ?? crowns.polish;
  const peaks = useCrownPeaks(name);
  const myPeaks = useMyPeaks();
  const statistics = useStatistics();

  const refetch = () =>
    Promise.all([peaks.refetch(), myPeaks.refetch(), statistics.refetch()]);
  const refresh = useRefresh(refetch);
  const ready = peaks.data && myPeaks.data;

  return (
    <Screen withHeader {...refresh}>
      <Stack.Screen options={{ title }} />
      <Card className="gap-3">
        <CrownProgress
          title="Potwierdzone szczyty"
          crown={statistics.data?.crowns[statistic]}
        />
        <Text className="text-sm text-muted-foreground">
          Do korony liczą się szczyty potwierdzone zdjęciem z GPS na stronie
          internetowej HikeUp.
        </Text>
      </Card>
      {ready ? (
        <PeakList
          peaks={peaks.data.map((peak) => {
            const visit = myPeaks.data?.find(
              ({ peak_id }) => peak_id === peak.id,
            );
            return {
              id: peak.id,
              name: peak.name,
              detail: [`${peak.elevation} m`, peak.region]
                .filter(Boolean)
                .join(" · "),
              visited: !!visit,
              verified: visit?.verified,
            };
          })}
        />
      ) : peaks.isError || myPeaks.isError ? (
        <ErrorState title="Nie udało się wczytać szczytów" onRetry={refetch} />
      ) : (
        <Skeleton className="h-96" />
      )}
    </Screen>
  );
}
