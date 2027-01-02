import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import PlannerMap from "@/src/components/map/PlannerMap";
import PlannerPanel from "@/src/components/map/PlannerPanel";
import { useRoute } from "@/src/hooks/queries";
import { RoutePoint, RouteType } from "@/src/types";

/** Trasa przeniesiona z grupy; w adresie mieści się tylko tekst. */
interface PlannerStart {
  points: RoutePoint[];
  routeType: RouteType;
}

export default function PlannerScreen() {
  const params = useLocalSearchParams<{ start?: string }>();
  const [start] = useState<PlannerStart>(() =>
    params.start
      ? JSON.parse(params.start)
      : { points: [], routeType: "one-way" },
  );
  const [points, setPoints] = useState(start.points);
  const [routeType, setRouteType] = useState(start.routeType);
  const [picking, setPicking] = useState(false);
  const route = useRoute(points, routeType);

  return (
    <View className="flex-1 bg-background">
      <PlannerMap
        points={points}
        route={route.data}
        onAddPoint={(point) => setPoints((previous) => [...previous, point])}
        picking={picking}
        onPickingClose={() => setPicking(false)}
      />
      <PlannerPanel
        points={points}
        route={route.data}
        isLoading={route.isFetching}
        error={route.error}
        onRetry={route.refetch}
        routeType={routeType}
        onRouteTypeChange={setRouteType}
        onAddPlace={() => setPicking(true)}
        onRemovePoint={(index) =>
          setPoints((previous) => previous.filter((_, i) => i !== index))
        }
        onClear={() => setPoints([])}
      />
    </View>
  );
}
