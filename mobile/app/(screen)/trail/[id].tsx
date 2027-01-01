import { useState } from "react";
import { View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Share2 } from "lucide-react-native";
import Charts from "@/src/components/Route/Charts";
import MapsRoute from "@/src/components/Route/MapsRoute";
import Photo from "@/src/components/Route/Photo";
import ShareModal from "@/src/components/ShareModal";
import DifficultyBadge from "@/src/components/trail/DifficultyBadge";
import FavouriteButton from "@/src/components/trail/FavouriteButton";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { Stat } from "@/src/components/ui/Stat";
import { Heading, Text } from "@/src/components/ui/Text";
import { useProfile, useTrail } from "@/src/hooks/queries";
import communitytrailsService from "@/src/services/communitytrails.service";
import { formatDate2, formatMinutes } from "@/src/utils/format";
import { getRouteTypeLabel } from "@/src/utils/routeTypeLabels";
import { toast } from "@/src/utils/toast";

const sections = [
  { value: "map", label: "Mapa" },
  { value: "profile", label: "Profil" },
  { value: "photos", label: "Zdjęcia" },
] as const;

export default function TrailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: trail, isError, refetch } = useTrail(Number(id));
  const { data: user } = useProfile();
  const [section, setSection] =
    useState<(typeof sections)[number]["value"]>("map");
  const [shareVisible, setShareVisible] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const share = async (description: string) => {
    setSharing(true);
    try {
      await communitytrailsService.addCommunityTrail(Number(id), description);
      toast.success("Trasa została udostępniona");
    } catch {
      toast.error("Nie udało się udostępnić trasy", "Spróbuj ponownie");
    } finally {
      setSharing(false);
      setShareVisible(false); // okno zasłania komunikat
    }
  };

  if (!trail) {
    return (
      <Screen withHeader>
        {isError ? (
          <ErrorState title="Nie udało się wczytać trasy" onRetry={refetch} />
        ) : (
          <>
            <Skeleton className="h-20" />
            <Skeleton className="h-48" />
            <Skeleton className="h-96" />
          </>
        )}
      </Screen>
    );
  }

  const isMine = !!user && String(trail.created_by) === String(user.id);

  return (
    <Screen withHeader refreshing={refreshing} onRefresh={refresh}>
      <Stack.Screen options={{ title: trail.name }} />

      <View className="gap-3">
        <View className="flex-row items-start gap-3">
          <Heading className="flex-1 text-2xl">{trail.name}</Heading>
          {user && !isMine && <FavouriteButton trailId={trail.id} />}
        </View>
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          <DifficultyBadge difficulty={trail.difficulty} />
          {trail.region && (
            <Text className="text-sm text-muted-foreground">
              {trail.region}
            </Text>
          )}
          {trail.created_at && (
            <Text className="text-sm text-muted-foreground">
              {formatDate2(trail.created_at)}
            </Text>
          )}
        </View>
      </View>

      <View className="flex-row flex-wrap gap-4">
        <Stat label="Długość" value={`${trail.length_km} km`} />
        <Stat
          label="Czas przejścia"
          value={formatMinutes(trail.duration_minutes)}
        />
        <Stat label="Przewyższenie" value={`${trail.elevation_gain ?? 0} m`} />
        <Stat
          label="Typ trasy"
          value={getRouteTypeLabel(trail.route_type) ?? "—"}
        />
      </View>

      <View className="gap-4">
        <SegmentedControl
          label="Informacje o trasie"
          options={[...sections]}
          value={section}
          onChange={setSection}
        />
        {section === "map" && (
          <Card className="h-96 overflow-hidden p-0">
            <MapsRoute
              trail={trail}
              peakCoordinate={
                trail.geometry?.coordinates?.[0] as [number, number]
              }
              trailPoints={trail.points}
            />
          </Card>
        )}
        {section === "profile" && <Charts trail={trail} />}
        {section === "photos" && <Photo trail={trail} readOnly={!isMine} />}
      </View>

      {isMine && (
        <Button
          title="Udostępnij"
          icon={Share2}
          variant="outline"
          onPress={() => setShareVisible(true)}
        />
      )}
      <ShareModal
        visible={shareVisible}
        loading={sharing}
        onCancel={() => setShareVisible(false)}
        onConfirm={share}
      />
    </Screen>
  );
}
