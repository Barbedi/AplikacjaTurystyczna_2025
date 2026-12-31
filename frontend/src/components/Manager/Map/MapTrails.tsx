import {
  GeoJSON,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { GeoJsonObject } from "geojson";
import { MAP_ATTRIBUTION, MAP_TILES_URL } from "../../../config";
import { TrailPoint, Trails } from "../../../assets/Data";
import { hoverIcon, pointIcon, routeStyle } from "./icons";

const TATRY: [number, number] = [49.29, 19.95];

interface MapTrailsProps {
  trail?: Trails;
  hoverPoint?: [number, number] | null;
  trailPoints?: TrailPoint[];
}

/** Mapa z trasą albo, bez trasy, z jednym wskazanym punktem. */
const MapTrails = ({ trail, hoverPoint, trailPoints = [] }: MapTrailsProps) => {
  const coordinates = trail?.geometry?.coordinates ?? [];
  const bounds =
    coordinates.length > 0
      ? L.latLngBounds(coordinates.map(([lng, lat]) => [lat, lng]))
      : undefined;
  const view = bounds
    ? { bounds, boundsOptions: { padding: [20, 20] as [number, number] } }
    : { center: hoverPoint ?? TATRY, zoom: hoverPoint ? 14 : 12 };

  return (
    <div className="h-full w-full overflow-hidden rounded-lg border border-white/20 shadow-lg dark:border-border">
      {/* Widok mapy ustawia się raz, więc nowa trasa lub punkt to nowa mapa. */}
      <MapContainer
        key={trail ? `trail-${trail.id}` : String(hoverPoint)}
        {...view}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          url={MAP_TILES_URL}
          attribution={MAP_ATTRIBUTION}
          tileSize={512}
          zoomOffset={-1}
        />
        {bounds && (
          <GeoJSON data={trail!.geometry as GeoJsonObject} style={routeStyle} />
        )}
        {trailPoints.map((point, index) => (
          <Marker
            key={point.id}
            position={[point.lat, point.lng]}
            icon={pointIcon(index, trailPoints.length)}
          >
            <Tooltip direction="top" offset={[0, -15]}>
              {point.name || `Punkt ${index + 1}`}
            </Tooltip>
          </Marker>
        ))}
        {hoverPoint && <Marker position={hoverPoint} icon={hoverIcon} />}
      </MapContainer>
    </div>
  );
};

export default MapTrails;
