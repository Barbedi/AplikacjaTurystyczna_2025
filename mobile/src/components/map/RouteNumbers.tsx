import { useMemo } from "react";
import { View } from "react-native";
import { isAxiosError } from "axios";
import { Button } from "@/src/components/ui/Button";
import { Skeleton } from "@/src/components/ui/Card";
import { Stat } from "@/src/components/ui/Stat";
import { Text } from "@/src/components/ui/Text";
import { RoutePoint } from "@/src/types";
import { cn } from "@/src/utils/cn";
import { formatMinutes } from "@/src/utils/format";
import { distanceToRoute, summarizeRoute } from "@/src/utils/routeSummary";
import { pointName } from "./RoutePoints";

const FAR_FROM_TRAIL = 1000; // metrów

interface RouteNumbersProps {
  points: RoutePoint[];
  summary: ReturnType<typeof summarizeRoute>;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}

/** Długość, czas i podejścia albo powód, dla którego trasy nie ma. */
const RouteNumbers = ({
  points,
  summary,
  isLoading,
  error,
  onRetry,
}: RouteNumbersProps) => {
  // Serwer przesuwa każdy punkt na najbliższy znany szlak, choćby bardzo daleki.
  const farPoints = useMemo(
    () =>
      summary && !isLoading
        ? points
            .map((point, index) => ({
              name: pointName(point, index),
              distance: distanceToRoute(point, summary.coordinates),
            }))
            .filter(({ distance }) => distance > FAR_FROM_TRAIL)
        : [],
    [summary, points, isLoading],
  );

  return (
    <>
      {!!error && !isLoading && (
        <View className="gap-3">
          <Text className="text-destructive">
            {isAxiosError(error) && error.response?.status === 404
              ? "Nie ma szlaku, który łączy te punkty. Usuń jeden z nich albo wybierz inny."
              : "Nie udało się wyznaczyć trasy. Sprawdź połączenie."}
          </Text>
          <Button
            title="Spróbuj ponownie"
            variant="outline"
            onPress={onRetry}
          />
        </View>
      )}
      {isLoading && !summary && <Skeleton className="h-40" />}
      {summary && (
        <>
          {farPoints.map(({ name, distance }, index) => (
            <Text key={index} className="text-destructive">
              {name}: najbliższy szlak, jaki znamy, jest{" "}
              {(distance / 1000).toFixed(1)} km stąd. Trasa tam nie dojdzie.
            </Text>
          ))}
          <View
            className={cn(
              "flex-row flex-wrap gap-3",
              isLoading && "opacity-50",
            )}
          >
            <Stat label="Długość" value={`${summary.distanceKm} km`} />
            <Stat label="Czas" value={formatMinutes(summary.minutes)} />
            <Stat label="Podejścia" value={`${summary.gain} m`} />
            <Stat label="Zejścia" value={`${summary.loss} m`} />
          </View>
        </>
      )}
    </>
  );
};

export default RouteNumbers;
