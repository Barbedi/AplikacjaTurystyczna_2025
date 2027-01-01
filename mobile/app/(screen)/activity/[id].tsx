import { View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import ActivityRoute from "@/src/components/Route/ActivityRoute";
import { Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { Stat } from "@/src/components/ui/Stat";
import { Heading, Text } from "@/src/components/ui/Text";
import { useActivity } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import {
  formatDate2,
  formatDuration,
  formatKm,
  formatSpeed,
} from "@/src/utils/format";

export default function ActivityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: activity, isError, refetch } = useActivity(Number(id));
  const refresh = useRefresh(refetch);

  if (!activity) {
    return (
      <Screen withHeader>
        {isError ? (
          <ErrorState
            title="Nie udało się wczytać aktywności"
            onRetry={refetch}
          />
        ) : (
          <>
            <Skeleton className="h-16" />
            <Skeleton className="h-48" />
            <Skeleton className="h-96" />
          </>
        )}
      </Screen>
    );
  }

  const { distance_m, duration_ms, elevation_gain } = activity;

  return (
    <Screen withHeader {...refresh}>
      <View className="gap-1">
        <Stack.Screen options={{ title: activity.name || "Aktywność" }} />
        <Heading className="text-2xl">
          {activity.name || "Aktywność GPS"}
        </Heading>
        <Text className="text-muted-foreground">
          {formatDate2(activity.created_at)}
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-4">
        <Stat label="Dystans" value={formatKm(distance_m)} />
        <Stat label="Czas" value={formatDuration(duration_ms)} />
        <Stat
          label="Przewyższenie"
          value={`${Math.round(elevation_gain ?? 0)} m`}
        />
        <Stat
          label="Śr. prędkość"
          value={formatSpeed(distance_m, duration_ms)}
        />
      </View>

      <ActivityRoute
        points={activity.points}
        distance={Number(distance_m ?? 0)}
      />
    </Screen>
  );
}
