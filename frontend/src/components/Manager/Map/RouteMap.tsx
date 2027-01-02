import { useState } from "react";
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
import { RoutePoint, RouteTrail } from "@/assets/Data";
import { MAP_ATTRIBUTION, MAP_TILES_URL } from "@/config";
import { usePeaks, useShelters } from "@/hooks/useMapData";
import { hoverIcon, pointIcon, routeStyle } from "./icons";
import { PeakMarkers, PointPosition, ShelterMarkers } from "./MapPlaces";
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

/** Nowa lista z punktem na początku, przed metą albo na końcu. */
export const insertPoint = (
  points: RoutePoint[],
  point: RoutePoint,
  position: PointPosition,
) => {
  if (position === "start") return [point, ...points];
  if (position === "end" || points.length < 2) return [...points, point];
  return [...points.slice(0, -1), point, points[points.length - 1]];
};

interface RouteMapProps {
  points: RoutePoint[];
  route: RouteTrail | null;
  /** Zmienia się razem z trasą, bo mapa nie podmienia narysowanej linii. */
  routeKey: number;
  hoverPoint?: [number, number] | null;
  /** Miejsce z prawej zasłonięte panelem, w pikselach. */
  paddingRight?: number;
  /** Musi być stała między renderami: mapa ma setki szczytów. */
  onAddPoint: (point: RoutePoint, position: PointPosition) => void;
  onRemovePoint: (index: number) => void;
}

/** Mapa, na której klika się punkty trasy, szczyty i schroniska. */
const RouteMap = ({
  points,
  route,
  routeKey,
  hoverPoint,
  paddingRight = 40,
  onAddPoint,
  onRemovePoint,
}: RouteMapProps) => {
  const [zoom, setZoom] = useState(12);
  const { data: peaks = [] } = usePeaks();
  const { data: shelters = [] } = useShelters();

  // Widok ustawia się raz, przy pierwszym pokazaniu mapy.
  const view =
    points.length > 1
      ? {
          bounds: L.latLngBounds(points.map((p) => p.coordinates)),
          boundsOptions: {
            paddingTopLeft: [40, 40] as [number, number],
            paddingBottomRight: [paddingRight, 40] as [number, number],
          },
        }
      : { center: points[0]?.coordinates ?? TATRY, zoom: 12 };

  return (
    <MapContainer {...view} scrollWheelZoom className="h-full w-full">
      <ZoomHandler onZoomChange={setZoom} />
      <TileLayer
        url={MAP_TILES_URL}
        attribution={MAP_ATTRIBUTION}
        tileSize={512}
        zoomOffset={-1}
      />
      {zoom >= SHELTERS_FROM_ZOOM && (
        <ShelterMarkers shelters={shelters} onAdd={onAddPoint} />
      )}
      {zoom >= PEAKS_FROM_ZOOM && (
        <PeakMarkers peaks={peaks} onAdd={onAddPoint} />
      )}
      <ClickHandler
        onClick={(coordinates) =>
          onAddPoint({ coordinates, type: "custom" }, "end")
        }
      />
      {points.map((point, index) => (
        <Marker
          key={`${index}-${point.coordinates}`}
          position={point.coordinates}
          icon={pointIcon(index, points.length)}
          eventHandlers={{ contextmenu: () => onRemovePoint(index) }}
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
          key={routeKey}
          data={route as GeoJsonObject}
          style={routeStyle}
        />
      )}
      {hoverPoint && <Marker position={hoverPoint} icon={hoverIcon} />}
    </MapContainer>
  );
};

export default RouteMap;
