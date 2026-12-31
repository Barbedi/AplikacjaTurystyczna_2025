import { useCallback, useEffect, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { GeoJsonObject } from "geojson";
import { toast } from "sonner";
import { RoutePoint, RouteType, Trails } from "@/assets/Data";
import { MAP_ATTRIBUTION, MAP_TILES_URL } from "@/config";
import { usePeaks, useRoute, useShelters } from "@/hooks/useMapData";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { hoverIcon, pointIcon, routeStyle } from "./icons";
import { PeakMarkers, PointPosition, ShelterMarkers } from "./MapPlaces";
import PlannerPanel from "./PlannerPanel";
import ZoomHandler from "./ZoomHandler";

const TATRY: [number, number] = [49.29, 19.95];
const PEAKS_FROM_ZOOM = 11;
const SHELTERS_FROM_ZOOM = 12;

const ClickHandler = ({
  onClick,
}: {
  onClick: (position: [number, number]) => void;
}) => {
  useMapEvents({
    click: ({ latlng }) => onClick([latlng.lat, latlng.lng]),
  });
  return null;
};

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
const MapPlanner = ({ trail }: { trail?: Trails }) => {
  const [initialPoints] = useState(() => getTrailPoints(trail));
  const [points, setPoints] = useState(initialPoints);
  const [routeType, setRouteType] = useState<RouteType>(
    trail?.route_type ?? "one-way",
  );
  const [zoom, setZoom] = useState(12);
  const [hoverPoint, setHoverPoint] = useState<[number, number] | null>(null);
  const { data: peaks = [] } = usePeaks();
  const { data: shelters = [] } = useShelters();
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
      setPoints((previous) => {
        if (position === "start") return [point, ...previous];
        if (position === "end" || previous.length < 2)
          return [...previous, point];
        return [...previous.slice(0, -1), point, previous[previous.length - 1]];
      }),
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

  const view =
    initialPoints.length > 1
      ? {
          bounds: L.latLngBounds(initialPoints.map((p) => p.coordinates)),
          // Na szerokim ekranie prawą stronę mapy zasłania panel.
          boundsOptions: {
            paddingTopLeft: [40, 40] as [number, number],
            paddingBottomRight: [window.innerWidth >= 1024 ? 440 : 40, 40] as [
              number,
              number,
            ],
          },
        }
      : { center: TATRY, zoom: 12 };

  return (
    <div className="relative lg:h-[calc(100svh-3.5rem)]">
      <div className="h-[70svh] lg:h-full">
        <MapContainer {...view} scrollWheelZoom className="h-full w-full">
          <ZoomHandler onZoomChange={setZoom} />
          <TileLayer
            url={MAP_TILES_URL}
            attribution={MAP_ATTRIBUTION}
            tileSize={512}
            zoomOffset={-1}
          />
          {zoom >= SHELTERS_FROM_ZOOM && (
            <ShelterMarkers shelters={shelters} onAdd={addPoint} />
          )}
          {zoom >= PEAKS_FROM_ZOOM && (
            <PeakMarkers peaks={peaks} onAdd={addPoint} />
          )}
          <ClickHandler
            onClick={(coordinates) =>
              addPoint({ coordinates, type: "custom" }, "end")
            }
          />
          {points.map((point, index) => (
            <Marker
              key={`${index}-${point.coordinates}`}
              position={point.coordinates}
              icon={pointIcon(index, points.length)}
              eventHandlers={{ contextmenu: () => removePoint(index) }}
            >
              <Tooltip direction="top" offset={[0, -30]}>
                {point.name ?? `Punkt ${index + 1}`}
                <br />
                Prawy przycisk usuwa punkt
              </Tooltip>
            </Marker>
          ))}
          {route && (
            <GeoJSON
              key={dataUpdatedAt}
              data={route as GeoJsonObject}
              style={routeStyle}
            />
          )}
          {hoverPoint && <Marker position={hoverPoint} icon={hoverIcon} />}
        </MapContainer>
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
