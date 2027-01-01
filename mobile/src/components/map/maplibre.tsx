import React from "react";
import { Text, View } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";

type MapLibre = typeof import("@maplibre/maplibre-react-native");

// Expo Go nie zawiera natywnego kodu MapLibre i sam import kończy się błędem.
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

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
