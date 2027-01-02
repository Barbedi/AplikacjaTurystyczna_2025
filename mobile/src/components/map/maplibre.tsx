import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { isExpoGo } from "@/src/utils/isExpoGo";

type MapLibre = typeof import("@maplibre/maplibre-react-native");

// W Expo Go sam import MapLibre kończy się błędem, więc jest tam zastępczy widok.
const MapPlaceholder = () => (
  <View className="flex-1 items-center justify-center bg-muted p-6">
    <Text className="text-center text-muted-foreground">
      Mapa nie jest dostępna w Expo Go
    </Text>
  </View>
);

const Empty = () => null;

const mapLibre: MapLibre = isExpoGo
  ? ({
      MapView: MapPlaceholder,
      Camera: Empty,
      RasterSource: Empty,
      RasterLayer: Empty,
      ShapeSource: Empty,
      LineLayer: Empty,
      CircleLayer: Empty,
      UserLocation: Empty,
    } as unknown as MapLibre)
  : require("@maplibre/maplibre-react-native");

export const {
  MapView,
  Camera,
  RasterSource,
  RasterLayer,
  ShapeSource,
  LineLayer,
  CircleLayer,
  UserLocation,
} = mapLibre;
