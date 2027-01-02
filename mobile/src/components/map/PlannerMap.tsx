import { useMemo, useRef, useState } from "react";
import type { CameraRef } from "@maplibre/maplibre-react-native";
import {
  Camera,
  CircleLayer,
  LineLayer,
  MapView,
  RasterLayer,
  RasterSource,
  ShapeSource,
} from "@/src/components/map/maplibre";
import { mapTiles } from "@/src/config/map";
import { usePlaces } from "@/src/hooks/queries";
import { Place, RoutePoint, RouteTrail } from "@/src/types";
import PlaceDialog from "./PlaceDialog";
import PlacePicker from "./PlacePicker";

const TATRY = [19.945, 49.299];

/** Mapa ma zawsze jasne kafelki, więc kolory nie zależą od motywu. */
const colors = {
  peak: "#1f5fbf",
  shelter: "#bf2f2f",
  route: "#9333ea",
  outline: "#ffffff",
};

const toFeatures = (
  items: { coordinates: number[]; properties?: object }[],
): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: items.map(({ coordinates, properties = {} }) => ({
    type: "Feature",
    properties,
    geometry: { type: "Point", coordinates },
  })),
});

/** Widok obejmujący punkty albo, bez nich, Tatry. */
const getView = (points: RoutePoint[]) => {
  if (points.length === 0) return { centerCoordinate: TATRY, zoomLevel: 12 };
  const lats = points.map(({ coordinates }) => coordinates[0]);
  const lngs = points.map(({ coordinates }) => coordinates[1]);
  const [south, north] = [Math.min(...lats), Math.max(...lats)];
  const [west, east] = [Math.min(...lngs), Math.max(...lngs)];
  // W Polsce stopień szerokości zajmuje na mapie 1,5 raza więcej niż długości.
  const span = Math.max(east - west, (north - south) * 1.5);
  return {
    centerCoordinate: [(west + east) / 2, (south + north) / 2],
    // Przy zoomie 0 świat ma 512 px; trasa ma się zmieścić w około 200.
    zoomLevel: Math.min(14, Math.log2((360 * 200) / 512 / span)),
  };
};

interface PlannerMapProps {
  points: RoutePoint[];
  route?: RouteTrail;
  onAddPoint: (point: RoutePoint) => void;
  /** Otwarta wyszukiwarka szczytów i schronisk. */
  picking: boolean;
  onPickingClose: () => void;
}

/** Mapa, na której dotyka się kolejnych punktów trasy. */
const PlannerMap = ({
  points,
  route,
  onAddPoint,
  picking,
  onPickingClose,
}: PlannerMapProps) => {
  const camera = useRef<CameraRef>(null);
  const [touched, setTouched] = useState<Place | null>(null);
  const [initialView] = useState(() => getView(points));
  const { data: places } = usePlaces();

  const placeFeatures = useMemo(
    () =>
      toFeatures(
        (places ?? []).map(({ kind, id, latitude, longitude }) => ({
          coordinates: [longitude, latitude],
          properties: { kind, id },
        })),
      ),
    [places],
  );

  const addPlace = ({ kind, name, latitude, longitude }: Place) => {
    onAddPoint({ name, type: kind, coordinates: [latitude, longitude] });
    setTouched(null);
    camera.current?.setCamera({
      centerCoordinate: [longitude, latitude],
      animationDuration: 500,
    });
  };

  return (
    <>
      <MapView
        style={{ flex: 1 }}
        logoEnabled={false}
        onPress={({ geometry }) => {
          if (geometry.type !== "Point") return;
          const [lng, lat] = geometry.coordinates;
          onAddPoint({ coordinates: [lat, lng] });
        }}
      >
        <Camera ref={camera} defaultSettings={initialView} />
        <RasterSource id="base" tileSize={512} tileUrlTemplates={mapTiles}>
          <RasterLayer id="baseLayer" sourceID="base" />
        </RasterSource>

        {route && (
          <ShapeSource id="route" shape={route as GeoJSON.FeatureCollection}>
            <LineLayer
              id="route-line"
              style={{
                lineColor: colors.route,
                lineWidth: 4,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
          </ShapeSource>
        )}
        <ShapeSource
          id="places"
          shape={placeFeatures}
          onPress={({ features }) => {
            const { kind, id } = features[0]?.properties ?? {};
            setTouched(
              places?.find((place) => place.kind === kind && place.id === id) ??
                null,
            );
          }}
        >
          <CircleLayer
            id="places-circles"
            style={{
              circleRadius: 5,
              circleColor: [
                "match",
                ["get", "kind"],
                "peak",
                colors.peak,
                colors.shelter,
              ],
              circleStrokeWidth: 2,
              circleStrokeColor: colors.outline,
            }}
          />
        </ShapeSource>
        <ShapeSource
          id="points"
          shape={toFeatures(
            points.map(({ coordinates: [lat, lng] }) => ({
              coordinates: [lng, lat],
            })),
          )}
        >
          <CircleLayer
            id="points-circles"
            style={{
              circleRadius: 7,
              circleColor: colors.route,
              circleStrokeWidth: 3,
              circleStrokeColor: colors.outline,
            }}
          />
        </ShapeSource>
      </MapView>

      <PlaceDialog
        place={touched}
        onClose={() => setTouched(null)}
        onAdd={addPlace}
      />
      <PlacePicker
        visible={picking}
        onClose={onPickingClose}
        onPick={addPlace}
      />
    </>
  );
};

export default PlannerMap;
