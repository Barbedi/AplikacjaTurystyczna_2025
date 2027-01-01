import React, { useEffect } from "react";
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  MapView,
  Camera,
  RasterSource,
  RasterLayer,
  ShapeSource,
  LineLayer,
  UserLocation,
} from "@maplibre/maplibre-react-native";
import { mapTiles } from "@/src/config/map";
import { useState } from "react";
import FontAwesome6 from "@expo/vector-icons/build/FontAwesome6";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { useRouteRecorder } from "../../src/hooks/useRouteRecorder";
import { getAuthenticatedUser } from "../../src/config/api";
import { toast } from "../../src/utils/toast";

const RecordScreen = () => {
  const { startRecording, pauseRecording, resumeRecording, stopRecording } =
    useRouteRecorder();
  const [isBusy, setIsBusy] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [coordinates, setCoordinates] = useState<number[][]>([]);
  const [distance, setDistance] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getAuthenticatedUser();
        if (data?.user?.id) {
          setUserId(data.user.id);
        }
      } catch (error) {
        console.error("Failed to fetch user", error);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        toast.error("Błąd", "Brak uprawnień do lokalizacji");
        return;
      }
    })();
  }, []);

  // Liczone z zegara, bo przy wyłączonym ekranie system wstrzymuje timery.
  useEffect(() => {
    if (!isPlaying || isPaused) return;
    const startedAt = Date.now() - duration * 1000;
    const timer = setInterval(
      () => setDuration(Math.floor((Date.now() - startedAt) / 1000)),
      1000,
    );
    return () => clearInterval(timer);
    // duration celowo pominięte: liczy się tylko wartość z chwili startu
  }, [isPlaying, isPaused]);

  // Live Location Tracking for UI
  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    const startWatching = async () => {
      if (isPlaying && !isPaused) {
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Highest,
            distanceInterval: 5, // Update every 5 meters
            timeInterval: 1000,
          },
          (location) => {
            const { latitude, longitude } = location.coords;
            setCoordinates((prev) => {
              const newCoords = [...prev, [longitude, latitude]];

              // Calculate distance added
              if (prev.length > 0) {
                const last = prev[prev.length - 1];
                const dist = calculateDistance(
                  last[1],
                  last[0],
                  latitude,
                  longitude,
                );
                setDistance((d) => d + dist);
              }
              return newCoords;
            });
          },
        );
      } else {
        if (subscription) {
          subscription.remove();
        }
      }
    };

    startWatching();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [isPlaying, isPaused]);

  // Haversine formula for distance in km
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) *
        Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs > 0 ? `${hrs}:` : ""}${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStart = async () => {
    if (isBusy) return;
    if (!userId) {
      toast.error("Błąd", "Sprawdź połączenie i spróbuj ponownie");
      return;
    }

    setIsBusy(true);
    try {
      if (isPaused) {
        await resumeRecording();
        setIsPaused(false);
        return;
      }

      const name = "Trasa " + new Date().toLocaleString("pl-PL");
      if (!(await startRecording(userId, name))) {
        Alert.alert(
          "Potrzebna zgoda na lokalizację",
          "Aby nagrywać trasę także przy wyłączonym ekranie, ustaw dostęp do lokalizacji na „Zawsze”.",
          [
            { text: "Anuluj", style: "cancel" },
            { text: "Otwórz ustawienia", onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }
      setDuration(0);
      setCoordinates([]);
      setDistance(0);
      setIsPlaying(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
      toast.error(
        "Nie udało się rozpocząć nagrywania",
        "Na starcie potrzebne jest połączenie z internetem",
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handlePause = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await pauseRecording();
      setIsPaused(true);
    } catch (error) {
      console.error("Failed to pause recording:", error);
      toast.error("Błąd", "Nie udało się wstrzymać nagrywania");
    } finally {
      setIsBusy(false);
    }
  };

  const handleStop = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      const summary = await stopRecording();
      setIsPlaying(false);
      setIsPaused(false);
      if (summary.unsent > 0) {
        toast.info(
          "Brak zasięgu",
          "Trasa jest bezpieczna w telefonie. Wyślemy ją później.",
        );
      }

      router.push({
        pathname: "/record-summary",
        params: {
          distance: summary.distance,
          elevation_gain: summary.elevation_gain,
          elevation_loss: summary.elevation_loss,
          duration: duration * 1000,
          avg_speed:
            duration > 0 ? summary.distance / 1000 / (duration / 3600) : 0,
          routeId: summary.routeId,
          // We don't pass points here, they are in the file
        },
      });
    } catch (error) {
      console.error("Failed to stop recording:", error);
      toast.error("Błąd", "Nie udało się zatrzymać nagrywania trasy");
    } finally {
      setIsBusy(false);
    }
  };

  const routeGeoJSON = {
    type: "Feature" as const,
    geometry: {
      type: "LineString" as const,
      coordinates: coordinates,
    },
    properties: {},
  };

  return (
    <View style={styles.container}>

      <MapView style={styles.map} logoEnabled={false}>
        <Camera
          followUserLocation={true}
          zoomLevel={15}
        />
        <UserLocation visible={true} renderMode="native" />

        <RasterSource
          id="base"
          tileSize={512}
          tileUrlTemplates={mapTiles}
        >
          <RasterLayer id="baseLayer" sourceID="base" />
        </RasterSource>
        {coordinates.length > 1 && (
          <ShapeSource id="routeSource" shape={routeGeoJSON}>
            <LineLayer
              id="routeFill"
              style={{
                lineColor: "#0000FF",
                lineWidth: 5,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </ShapeSource>
        )}
      </MapView>
      <View className="absolute top-10 w-full flex-row justify-center">
        <View className="bg-black/40 px-6 py-3 rounded-2xl flex-row gap-10">
          <View className="items-center">
            <Text className="text-white text-xs opacity-70">Czas</Text>
            <Text className="text-white text-xl font-bold">
              {formatTime(duration)}
            </Text>
          </View>

          <View className="items-center">
            <Text className="text-white text-xs opacity-70">Dystans</Text>
            <Text className="text-white text-xl font-bold">
              {distance.toFixed(2)} km
            </Text>
          </View>
        </View>
      </View>

      <View className="absolute bottom-10 w-full flex-row justify-center items-center gap-6">
        {(!isPlaying || isPaused) && (
          <Pressable
            className="bg-black/40 rounded-full h-28 w-28 items-center justify-center"
            onPress={handleStart}
          >
            <FontAwesome6 name="play" size={45} color="#ffffff" />
          </Pressable>
        )}

        {isPlaying && (
          <>
            <Pressable
              className="bg-black/40 rounded-full h-20 w-20 items-center justify-center"
              onPress={handleStop}
            >
              <FontAwesome6 name="stop" size={35} color="#ffffff" />
            </Pressable>

            {!isPaused && (
              <Pressable
                className="bg-black/40 rounded-full h-20 w-20 items-center justify-center"
                onPress={handlePause}
              >
                <FontAwesome6 name="pause" size={35} color="#ffffff" />
              </Pressable>
            )}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});

export default RecordScreen;
