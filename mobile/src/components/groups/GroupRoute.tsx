import { useMemo, useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PlannerMap from "@/src/components/map/PlannerMap";
import RouteNumbers from "@/src/components/map/RouteNumbers";
import RoutePoints from "@/src/components/map/RoutePoints";
import { Button } from "@/src/components/ui/Button";
import { IconButton } from "@/src/components/ui/IconButton";
import { Select } from "@/src/components/ui/Select";
import { Heading, Text } from "@/src/components/ui/Text";
import { useGroupRoute } from "@/src/hooks/groups";
import { useRoute } from "@/src/hooks/queries";
import { Group, RouteType } from "@/src/types";
import { formatMinutes, timeAgo } from "@/src/utils/format";
import { summarizeRoute } from "@/src/utils/routeSummary";
import { routeTypeOptions } from "@/src/utils/routeTypeLabels";

interface GroupRouteProps {
  group: Group;
  /** Trzymany wyżej, żeby zmiany przetrwały przejście do rozmowy. */
  plan: ReturnType<typeof useGroupRoute>;
}

/** Wspólna trasa: mapa, a pod nią punkty, liczby i zapis. */
const GroupRoute = ({ group, plan }: GroupRouteProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [open, setOpen] = useState(true);
  const [picking, setPicking] = useState(false);
  const { points, routeType } = plan;
  const route = useRoute(points, routeType);
  const summary = useMemo(() => summarizeRoute(route.data), [route.data]);

  const openInPlanner = () =>
    router.push({
      pathname: "/(screen)/map",
      params: { start: JSON.stringify({ points, routeType }) },
    });

  return (
    <View className="flex-1">
      <PlannerMap
        points={points}
        route={route.data}
        onAddPoint={plan.addPoint}
        picking={picking}
        onPickingClose={() => setPicking(false)}
      />

      <View
        className="border-t border-border bg-background"
        style={open && { height: height * 0.42 }}
      >
        <View className="flex-row items-center gap-3 bg-card py-2 pl-5 pr-3">
          <View className="flex-1">
            <Heading>Trasa grupy</Heading>
            {summary && (
              <Text className="text-sm text-muted-foreground">
                {summary.distanceKm} km · {formatMinutes(summary.minutes)}
              </Text>
            )}
          </View>
          <IconButton
            label={open ? "Zwiń panel trasy" : "Rozwiń panel trasy"}
            icon={open ? ChevronDown : ChevronUp}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(!open)}
          />
        </View>

        {open && (
          <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
            <RoutePoints
              points={points}
              onAddPlace={() => setPicking(true)}
              onRemovePoint={plan.removePoint}
              onClear={plan.clear}
            />
            <Select
              label="Typ trasy"
              options={routeTypeOptions}
              value={routeType}
              onChange={(value) => plan.setRouteType(value as RouteType)}
            />
            <RouteNumbers
              points={points}
              summary={summary}
              isLoading={route.isFetching}
              error={route.error}
              onRetry={route.refetch}
            />
            {!plan.isChanged && points.length > 1 && (
              <Button
                title="Dodaj do moich tras"
                variant="outline"
                onPress={openInPlanner}
              />
            )}
            {!plan.isChanged && group.route_updated_at && (
              <Text className="text-sm text-muted-foreground">
                Ostatnia zmiana: {group.route_updated_by ?? "konto usunięte"},{" "}
                {timeAgo(group.route_updated_at)}
              </Text>
            )}
          </ScrollView>
        )}

        {/* Zawsze widoczne: bez zapisu grupa nie zobaczy zmian. */}
        {plan.isChanged && (
          <View className="gap-3 border-t border-border bg-card px-5 pt-3">
            {plan.isOutdated && (
              <Text accessibilityRole="alert" className="text-sm">
                {group.route_updated_by ?? "Ktoś"}: nowa wersja trasy. Wczytaj
                ją albo zastąp swoją.
              </Text>
            )}
            <View className="flex-row gap-3">
              <Button
                title={plan.isOutdated ? "Wczytaj nową" : "Cofnij"}
                variant="outline"
                className="flex-1 px-3"
                disabled={plan.isSaving}
                onPress={plan.discard}
              />
              <Button
                title={plan.isOutdated ? "Zapisz moją" : "Zapisz dla grupy"}
                className="flex-1 px-3"
                disabled={points.length > 1 && route.isError}
                loading={plan.isSaving}
                onPress={plan.save}
              />
            </View>
          </View>
        )}
        <View
          className="bg-card"
          style={{ height: Math.max(insets.bottom, 8) }}
        />
      </View>
    </View>
  );
};

export default GroupRoute;
