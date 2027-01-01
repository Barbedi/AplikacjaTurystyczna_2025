import React from "react";
import { Text, View } from "react-native";
import { isExpoGo } from "@/src/utils/isExpoGo";

type MapLibre = typeof import("@maplibre/maplibre-react-native");

// W Expo Go sam import MapLibre kończy się błędem, więc jest tam zastępczy widok.
const MapPlaceholder = () => (
  <View
    style={{
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      backgroundColor: "#e5e7eb",
    }}
  >
    <Text style={{ color: "#374151", textAlign: "center" }}>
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
