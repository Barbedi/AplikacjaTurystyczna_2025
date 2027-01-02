import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Footprints, Trash2 } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { IconButton } from "@/src/components/ui/IconButton";
import { Screen } from "@/src/components/ui/Screen";
import { Heading, Text } from "@/src/components/ui/Text";
import { useActivities, useDeleteActivity } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { Activity } from "@/src/types";
import { formatDate2, formatDuration, formatKm } from "@/src/utils/format";

export default function ActivitiesScreen() {
  const router = useRouter();
  const { data: activities, isError, refetch } = useActivities();
  const deleteActivity = useDeleteActivity();
  const [toDelete, setToDelete] = useState<Activity | null>(null);
  const refresh = useRefresh(refetch);

  return (
    <Screen withHeader {...refresh}>
      {activities?.map((activity) => {
        const name = activity.name || "Aktywność GPS";
        const facts = activity.finished_at
          ? [
              formatKm(activity.distance_m),
              formatDuration(activity.duration_ms),
              `↑ ${Math.round(activity.elevation_gain ?? 0)} m`,
            ]
          : ["Niezakończona"];
        return (
          <View key={activity.id}>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(`/(screen)/activity/${activity.id}`)}
              className="active:opacity-70"
            >
              <Card className="gap-2">
                <Heading className="pr-10">{name}</Heading>
                <View className="flex-row flex-wrap gap-x-4 gap-y-1">
                  {[...facts, formatDate2(activity.created_at)].map((fact) => (
                    <Text key={fact} className="text-sm text-muted-foreground">
                      {fact}
                    </Text>
                  ))}
                </View>
              </Card>
            </Pressable>
            <View className="absolute right-2 top-2">
              <IconButton
                label={`Usuń aktywność ${name}`}
                icon={Trash2}
                onPress={() => setToDelete(activity)}
              />
            </View>
          </View>
        );
      })}

      {activities?.length === 0 && (
        <EmptyState
          icon={Footprints}
          title="Nie masz jeszcze żadnych nagrań"
          description="Włącz nagrywanie na szlaku, a zapiszemy Twoją trasę."
        >
          <Button
            title="Nagraj trasę"
            onPress={() => router.push("/(screen)/record")}
          />
        </EmptyState>
      )}
      {!activities &&
        (isError ? (
          <ErrorState
            title="Nie udało się wczytać aktywności"
            onRetry={refetch}
          />
        ) : (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ))}

      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć aktywność?"
        loading={deleteActivity.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          deleteActivity.mutate(toDelete.id, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToDelete(null),
          })
        }
      />
    </Screen>
  );
}
