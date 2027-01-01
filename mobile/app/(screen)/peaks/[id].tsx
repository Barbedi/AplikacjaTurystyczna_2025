import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ImageIcon, Plus } from "lucide-react-native";
import MapInfo from "@/src/components/map/mapinfo";
import PeakStatus from "@/src/components/peak/PeakStatus";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { Stat } from "@/src/components/ui/Stat";
import { Heading, Text } from "@/src/components/ui/Text";
import { usePeak, usePeakVisit } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import filesService from "@/src/services/file.service";
import { formatDate2 } from "@/src/utils/format";

const sections = [
  { value: "map", label: "Mapa" },
  { value: "photo", label: "Zdjęcie" },
] as const;

export default function PeakScreen() {
  const router = useRouter();
  const peakId = Number(useLocalSearchParams<{ id: string }>().id);
  const { data: peak, isError, refetch } = usePeak(peakId);
  const visitQuery = usePeakVisit(peakId);
  const [section, setSection] =
    useState<(typeof sections)[number]["value"]>("map");
  const refresh = useRefresh(() =>
    Promise.all([refetch(), visitQuery.refetch()]),
  );

  if (!peak) {
    return (
      <Screen withHeader>
        {isError ? (
          <ErrorState title="Nie udało się wczytać szczytu" onRetry={refetch} />
        ) : (
          <>
            <Skeleton className="h-20" />
            <Skeleton className="h-24" />
            <Skeleton className="h-96" />
          </>
        )}
      </Screen>
    );
  }

  // undefined: jeszcze nie wiadomo, null: szczyt niezdobyty
  const visit = visitQuery.data;

  return (
    <Screen withHeader {...refresh}>
      <Stack.Screen options={{ title: peak.name }} />

      <View className="gap-3">
        <Heading className="text-2xl">{peak.name}</Heading>
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          {visit !== undefined && (
            <PeakStatus visited={!!visit} verified={visit?.verified} />
          )}
          {peak.region && (
            <Text className="text-sm text-muted-foreground">{peak.region}</Text>
          )}
        </View>
        {visitQuery.isError && (
          <Text className="text-sm text-destructive">
            Nie udało się sprawdzić, czy masz już ten szczyt.
          </Text>
        )}
      </View>

      <View className="flex-row flex-wrap gap-4">
        <Stat label="Wysokość" value={`${peak.elevation} m`} />
        {visit && (
          <Stat
            label="Zdobyty"
            value={visit.visited_at ? formatDate2(visit.visited_at) : "—"}
          />
        )}
        {visit?.distance_from_peak != null && (
          <Stat
            label="Zdjęcie od szczytu"
            value={`${visit.distance_from_peak} m`}
          />
        )}
      </View>

      {visit === null && (
        <Button
          title="Dodaj do zdobytych"
          icon={Plus}
          onPress={() => router.push(`/(screen)/peaks/add?peakId=${peak.id}`)}
        />
      )}

      {visit?.description && (
        <Card className="gap-2">
          <Heading>Moja notatka</Heading>
          <Text>{visit.description}</Text>
        </Card>
      )}

      <View className="gap-4">
        <SegmentedControl
          label="Informacje o szczycie"
          options={[...sections]}
          value={section}
          onChange={setSection}
        />
        {section === "map" && (
          <Card className="h-96 overflow-hidden p-0">
            <MapInfo peakCoordinate={[peak.longitude, peak.latitude]} />
          </Card>
        )}
        {section === "photo" &&
          (visit?.photo_url ? (
            <Image
              source={{ uri: filesService.getPeakImgUrl(visit.photo_url) }}
              style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 12 }}
              contentFit="cover"
              accessibilityLabel={`Moje zdjęcie: ${peak.name}`}
            />
          ) : (
            <EmptyState icon={ImageIcon} title="Brak zdjęcia" />
          ))}
        {visit && !visit.verified && (
          <Text className="text-sm text-muted-foreground">
            Wejście potwierdzisz zdjęciem z GPS na stronie internetowej HikeUp.
            Do koron liczą się tylko potwierdzone szczyty.
          </Text>
        )}
      </View>
    </Screen>
  );
}
