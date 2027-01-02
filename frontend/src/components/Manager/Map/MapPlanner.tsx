import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { RoutePoint, RouteType, Trails } from "@/assets/Data";
import { useRoute } from "@/hooks/useMapData";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { PointPosition } from "./MapPlaces";
import PlannerPanel from "./PlannerPanel";
import RouteMap, { insertPoint } from "./RouteMap";

/** Punkty, od których zaczyna się planowanie, np. z trasy grupy. */
export interface PlannerStart {
  points: RoutePoint[];
  routeType: RouteType;
}

interface MapPlannerProps {
  trail?: Trails;
  start?: PlannerStart;
}

const getTrailPoints = (trail?: Trails): RoutePoint[] => {
  if (trail?.points?.length) {
    return [...trail.points]
      .sort((a, b) => a.point_order - b.point_order)
      .map(({ lat, lng, name, id }) => ({
        coordinates: [lat, lng],
        name: name || undefined,
        type: "custom",
        id,
      }));
  }
  return (trail?.geometry?.coordinates ?? []).map(([lng, lat]) => ({
    coordinates: [lat, lng],
    type: "custom",
  }));
};

/** Planowanie nowej trasy albo zmiana podanej. */
const MapPlanner = ({ trail, start }: MapPlannerProps) => {
  const [initialPoints] = useState(
    () => start?.points ?? getTrailPoints(trail),
  );
  const [points, setPoints] = useState(initialPoints);
  const [routeType, setRouteType] = useState<RouteType>(
    start?.routeType ?? trail?.route_type ?? "one-way",
  );
  const [hoverPoint, setHoverPoint] = useState<[number, number] | null>(null);
  const {
    data: route = null,
    error,
    isFetching,
    dataUpdatedAt,
  } = useRoute(points, routeType);

  useEffect(() => {
    if (error) {
      toast.warning(getErrorMessage(error, "Nie udało się wyznaczyć trasy"));
    }
  }, [error]);

  const addPoint = useCallback(
    (point: RoutePoint, position: PointPosition) =>
      setPoints((previous) => insertPoint(previous, point, position)),
    [],
  );
  const removePoint = useCallback(
    (index: number) =>
      setPoints((previous) => previous.filter((_, i) => i !== index)),
    [],
  );
  const handleHover = useCallback(
    (lat: number, lng: number) =>
      setHoverPoint(Number.isNaN(lat) ? null : [lat, lng]),
    [],
  );

  return (
    <div className="relative lg:h-[calc(100svh-3.5rem)]">
      <div className="h-[70svh] lg:h-full">
        <RouteMap
          points={points}
          route={route}
          routeKey={dataUpdatedAt}
          hoverPoint={hoverPoint}
          // Na szerokim ekranie prawą stronę mapy zasłania panel.
          paddingRight={window.innerWidth >= 1024 ? 440 : 40}
          onAddPoint={addPoint}
          onRemovePoint={removePoint}
        />
      </div>
      <PlannerPanel
        trail={trail}
        points={points}
        isRouteChanged={
          points !== initialPoints || routeType !== trail?.route_type
        }
        route={route}
        isRouteLoading={isFetching}
        routeType={routeType}
        onRouteTypeChange={setRouteType}
        onRemovePoint={removePoint}
        onClear={() => setPoints([])}
        onHoverPoint={handleHover}
      />
    </div>
  );
};

export default MapPlanner;
