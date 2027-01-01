import { useMemo, useRef, useState } from "react";
import { View } from "react-native";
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
import PlaceDialog from "@/src/components/map/PlaceDialog";
import PlacePicker from "@/src/components/map/PlacePicker";
import PlannerPanel from "@/src/components/map/PlannerPanel";
import { mapTiles } from "@/src/config/map";
import { usePlaces, useRoute } from "@/src/hooks/queries";
import { Place, RoutePoint, RouteType } from "@/src/types";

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

export default function PlannerScreen() {
  const camera = useRef<CameraRef>(null);
  const [points, setPoints] = useState<RoutePoint[]>([]);
  const [routeType, setRouteType] = useState<RouteType>("one-way");
  const [touched, setTouched] = useState<Place | null>(null);
  const [picking, setPicking] = useState(false);
  const { data: places } = usePlaces();
  const route = useRoute(points, routeType);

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

  const addPlace = ({ name, latitude, longitude }: Place) => {
    setPoints((previous) => [
      ...previous,
      { name, coordinates: [latitude, longitude] },
    ]);
    setTouched(null);
    camera.current?.setCamera({
      centerCoordinate: [longitude, latitude],
      animationDuration: 500,
    });
  };

  return (
    <View className="flex-1 bg-background">
      <MapView
        style={{ flex: 1 }}
        logoEnabled={false}
        onPress={({ geometry }) => {
          if (geometry.type !== "Point") return;
          const [lng, lat] = geometry.coordinates;
          setPoints((previous) => [...previous, { coordinates: [lat, lng] }]);
        }}
      >
        <Camera
          ref={camera}
          defaultSettings={{ centerCoordinate: TATRY, zoomLevel: 12 }}
        />
        <RasterSource id="base" tileSize={512} tileUrlTemplates={mapTiles}>
          <RasterLayer id="baseLayer" sourceID="base" />
        </RasterSource>

        {route.data && (
          <ShapeSource
            id="route"
            shape={route.data as GeoJSON.FeatureCollection}
          >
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

      <PlaceDialog
        place={touched}
        onClose={() => setTouched(null)}
        onAdd={addPlace}
      />
      <PlacePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={addPlace}
      />
    </View>
  );
}
