import { useMemo, useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Charts from "@/src/components/Route/Charts";
import SaveTrailModal from "@/src/components/SaveTrailModal";
import DifficultyBadge from "@/src/components/trail/DifficultyBadge";
import { Button } from "@/src/components/ui/Button";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { IconButton } from "@/src/components/ui/IconButton";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { Select } from "@/src/components/ui/Select";
import { Stat } from "@/src/components/ui/Stat";
import { Heading, Text } from "@/src/components/ui/Text";
import { useFeatures, useProfile, useSavePlan } from "@/src/hooks/queries";
import { RoutePoint, RouteTrail, RouteType } from "@/src/types";
import { calculateDifficulty } from "@/src/utils/calculateDifficulty";
import { cn } from "@/src/utils/cn";
import { formatMinutes } from "@/src/utils/format";
import { distanceToRoute, summarizeRoute } from "@/src/utils/routeSummary";
import { routeTypeLabels } from "@/src/utils/routeTypeLabels";

// Nazwy jak w bazie: po nich trasy trafiają na listę regionu.
const regions = ["Tatry", "Beskid Sądecki"].map((value) => ({
  value,
  label: value,
}));
const routeTypes = Object.entries(routeTypeLabels).map(([value, label]) => ({
  value,
  label,
}));

const FAR_FROM_TRAIL = 1000; // metrów

const pointName = (point: RoutePoint, index: number) =>
  point.name ?? `Punkt ${index + 1}`;

interface PlannerPanelProps {
  points: RoutePoint[];
  route?: RouteTrail;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  routeType: RouteType;
  onRouteTypeChange: (type: RouteType) => void;
  onAddPlace: () => void;
  onRemovePoint: (index: number) => void;
  onClear: () => void;
}

/** Punkty, liczby i zapis planowanej trasy. Zwinięty odsłania mapę. */
const PlannerPanel = ({
  points,
  route,
  isLoading,
  error,
  onRetry,
  routeType,
  onRouteTypeChange,
  onAddPlace,
  onRemovePoint,
  onClear,
}: PlannerPanelProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { data: user } = useProfile();
  const { data: features = [] } = useFeatures();
  const savePlan = useSavePlan();
  const [open, setOpen] = useState(true);
  const [region, setRegion] = useState("Tatry");
  const [selected, setSelected] = useState<number[]>([]);
  const [naming, setNaming] = useState(false);

  const summary = useMemo(() => summarizeRoute(route), [route]);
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
  const difficulty =
    summary &&
    calculateDifficulty(
      summary.distanceKm,
      summary.gain,
      summary.minutes / 60,
      selected,
      features,
    );

  const save = (name: string) => {
    if (!summary || !user) return;
    savePlan.mutate(
      {
        trail: {
          name,
          description: "",
          difficulty: difficulty ?? "",
          length_km: summary.distanceKm,
          elevation_gain: summary.gain,
          duration_minutes: summary.minutes,
          region,
          route_type: routeType,
          geometry: { type: "LineString", coordinates: summary.coordinates },
          created_by: String(user.id),
          points: points.map(({ coordinates, name: pointLabel }) => ({
            coordinates,
            name: pointLabel,
          })),
        },
        featureIds: selected,
      },
      {
        // replace: z zapisanej trasy nie wraca się do planera.
        onSuccess: (id) => router.replace(`/(screen)/trail/${id}`),
        // Także po błędzie, bo okno zasłania komunikat.
        onSettled: () => setNaming(false),
      },
    );
  };

  return (
    <View
      className="border-t border-border bg-background"
      style={open && { height: height * 0.55 }}
    >
      <View
        className="flex-row items-center gap-3 bg-card py-2 pl-5 pr-3"
        style={!open && { paddingBottom: Math.max(insets.bottom, 8) }}
      >
        <View className="flex-1">
          <Heading>Planer trasy</Heading>
          {!open && summary && (
            <Text className="text-sm text-muted-foreground">
              {summary.distanceKm} km · {formatMinutes(summary.minutes)}
            </Text>
          )}
        </View>
        <IconButton
          label={open ? "Zwiń planer" : "Rozwiń planer"}
          icon={open ? ChevronDown : ChevronUp}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
        />
      </View>

      {open && (
        <ScrollView
          contentContainerStyle={{
            padding: 20,
            gap: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          <View className="gap-3">
            {points.length < 2 && (
              <Text className="text-muted-foreground">
                {points.length === 0
                  ? "Dotknij mapy w miejscu startu albo wybierz szczyt lub schronisko z listy."
                  : "Start gotowy. Teraz dodaj metę."}
              </Text>
            )}
            {points.length > 0 && (
              <Card className="overflow-hidden p-0">
                {points.map((point, index) => (
                  <View
                    key={`${index}-${point.coordinates}`}
                    className={cn(
                      "flex-row items-center gap-3 py-1 pl-4 pr-1",
                      index > 0 && "border-t border-border",
                    )}
                  >
                    <Text className="w-5 text-muted-foreground">
                      {index + 1}.
                    </Text>
                    <Text className="flex-1" numberOfLines={1}>
                      {pointName(point, index)}
                    </Text>
                    <IconButton
                      label={`Usuń z trasy: ${pointName(point, index)}`}
                      icon={X}
                      onPress={() => onRemovePoint(index)}
                    />
                  </View>
                ))}
              </Card>
            )}
            <View className="flex-row gap-3">
              <Button
                title="Dodaj miejsce"
                icon={Plus}
                variant={points.length < 2 ? "default" : "outline"}
                className="flex-1"
                onPress={onAddPlace}
              />
              {points.length > 0 && (
                <Button title="Wyczyść" variant="outline" onPress={onClear} />
              )}
            </View>
          </View>

          <Select
            label="Typ trasy"
            options={routeTypes}
            value={routeType}
            onChange={(value) => onRouteTypeChange(value as RouteType)}
          />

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
              <Charts
                trail={{
                  length_km: summary.distanceKm,
                  geometry: {
                    type: "LineString",
                    coordinates: summary.coordinates,
                  },
                }}
              />

              <View className="gap-3">
                <View className="flex-row items-center justify-between gap-3">
                  <Heading>Trudność</Heading>
                  <DifficultyBadge difficulty={difficulty} />
                </View>
                {features.length > 0 && (
                  <>
                    <Text className="text-sm text-muted-foreground">
                      Zaznacz, co czeka po drodze. Od tego zależy ocena.
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {features.map(({ id, name }) => {
                        const checked = selected.includes(id);
                        return (
                          <Pressable
                            key={id}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked }}
                            onPress={() =>
                              setSelected(
                                checked
                                  ? selected.filter((item) => item !== id)
                                  : [...selected, id],
                              )
                            }
                            className={cn(
                              "min-h-11 justify-center rounded-full border border-input bg-card px-4",
                              checked && "border-primary bg-primary",
                            )}
                          >
                            <Text
                              className={cn(
                                "text-sm",
                                checked && "text-primary-foreground",
                              )}
                            >
                              {name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </>
                )}
              </View>

              <View className="gap-2">
                <Text className="font-sans-medium text-sm">Region</Text>
                <SegmentedControl
                  label="Region"
                  options={regions}
                  value={region}
                  onChange={setRegion}
                />
              </View>
              <Button
                title="Zapisz trasę"
                disabled={isLoading || !user}
                onPress={() => setNaming(true)}
              />
            </>
          )}
        </ScrollView>
      )}

      <SaveTrailModal
        visible={naming}
        loading={savePlan.isPending}
        onCancel={() => setNaming(false)}
        onConfirm={save}
      />
    </View>
  );
};

export default PlannerPanel;
