import { useEffect, useMemo, useState } from "react";
import { Alert, Linking, View } from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { Pause, Play, Square } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Camera,
  LineLayer,
  MapView,
  RasterLayer,
  RasterSource,
  ShapeSource,
  UserLocation,
} from "@/src/components/map/maplibre";
import { Button } from "@/src/components/ui/Button";
import { Text } from "@/src/components/ui/Text";
import { mapTiles } from "@/src/config/map";
import { queryClient } from "@/src/config/queryClient";
import { useProfile } from "@/src/hooks/queries";
import { summarize, useRouteRecorder } from "@/src/hooks/useRouteRecorder";
import { useTheme } from "@/src/theme";
import { formatDuration, formatKm } from "@/src/utils/format";
import { isExpoGo } from "@/src/utils/isExpoGo";
import { toast } from "@/src/utils/toast";

const Value = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-1 items-center">
    <Text className="text-sm text-muted-foreground">{label}</Text>
    <Text className="font-sans-semibold text-3xl">{value}</Text>
  </View>
);

export default function RecordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { data: user } = useProfile();
  const { status, elapsed, points, start, resume, pause, finish } =
    useRouteRecorder();
  const [busy, setBusy] = useState(false);
  const { distance } = useMemo(() => summarize(points), [points]);

  useEffect(() => {
    // Bez zgody mapa nie pokaże, gdzie jesteś.
    Location.requestForegroundPermissionsAsync().catch(console.warn);
  }, []);

  /** Blokuje przyciski na czas pracy i pokazuje błąd. */
  const run = async (work: () => Promise<void>, title: string, hint = "") => {
    setBusy(true);
    try {
      await work();
    } catch (error) {
      console.warn(title, error);
      toast.error(title, hint);
    } finally {
      setBusy(false);
    }
  };

  const handleStart = () => {
    if (!user) {
      toast.error("Nie udało się wczytać profilu", "Sprawdź połączenie");
      return;
    }
    return run(
      async () => {
        const name = `Trasa ${new Date().toLocaleString("pl-PL")}`;
        if (await start(user.id, name)) return;
        Alert.alert(
          "Potrzebna zgoda na lokalizację",
          "Aby nagrywać trasę także przy wyłączonym ekranie, ustaw dostęp do lokalizacji na „Zawsze”.",
          [
            { text: "Anuluj", style: "cancel" },
            {
              text: "Otwórz ustawienia",
              onPress: () => Linking.openSettings(),
            },
          ],
        );
      },
      "Nie udało się rozpocząć nagrywania",
      isExpoGo
        ? "Expo Go może nie obsługiwać nagrywania w tle"
        : "Na starcie potrzebne jest połączenie z internetem",
    );
  };

  const handleFinish = () =>
    run(async () => {
      const summary = await finish();
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      if (summary.unsent > 0) {
        toast.info(
          "Brak zasięgu",
          "Trasa jest bezpieczna w telefonie. Wyślemy ją później.",
        );
      }
      // replace: z podsumowania nie wraca się do zakończonego nagrania.
      router.replace({
        pathname: "/(screen)/record-summary",
        params: {
          routeId: summary.routeId,
          distance: summary.distance,
          elevationGain: summary.elevationGain,
          duration: summary.duration,
        },
      });
    }, "Nie udało się zakończyć nagrywania");

  return (
    <View className="flex-1 bg-background">
      <MapView style={{ flex: 1 }} logoEnabled={false}>
        <Camera followUserLocation zoomLevel={15} />
        <UserLocation visible renderMode="native" />
        <RasterSource id="base" tileSize={512} tileUrlTemplates={mapTiles}>
          <RasterLayer id="baseLayer" sourceID="base" />
        </RasterSource>
        {points.length > 1 && (
          <ShapeSource
            id="routeSource"
            shape={{
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: points.map(({ lon, lat }) => [lon, lat]),
              },
            }}
          >
            <LineLayer
              id="routeFill"
              style={{
                lineColor: colors.primary,
                lineWidth: 5,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </ShapeSource>
        )}
      </MapView>

      <View
        className="gap-5 border-t border-border bg-card px-5 pt-5"
        style={{ paddingBottom: Math.max(insets.bottom, 20) }}
      >
        <View className="flex-row">
          <Value label="Czas" value={formatDuration(elapsed)} />
          <Value label="Dystans" value={formatKm(distance)} />
        </View>
        {status === "paused" && (
          <Text className="text-center text-sm text-muted-foreground">
            Nagrywanie wstrzymane
          </Text>
        )}
        {status === "recording" || status === "paused" ? (
          <View className="flex-row gap-3">
            {status === "recording" ? (
              <Button
                title="Pauza"
                icon={Pause}
                variant="outline"
                className="flex-1"
                disabled={busy}
                onPress={() => run(pause, "Nie udało się wstrzymać nagrywania")}
              />
            ) : (
              <Button
                title="Wznów"
                icon={Play}
                className="flex-1"
                disabled={busy}
                onPress={() => run(resume, "Nie udało się wznowić nagrywania")}
              />
            )}
            <Button
              title="Zakończ"
              icon={Square}
              variant="destructive"
              className="flex-1"
              disabled={busy}
              onPress={handleFinish}
            />
          </View>
        ) : (
          <Button
            title="Rozpocznij nagrywanie"
            icon={Play}
            loading={busy || status === "loading"}
            onPress={handleStart}
          />
        )}
      </View>
    </View>
  );
}
