import * as Location from "expo-location";
import { RecordingService } from "../services/recording.service";
import { TrackingService } from "../services/tracking.service";
import { resetTracking, TASK_NAME } from "../tasks/gpsTracking";
import { calculateDistance } from "../utils/calculateDistance";

const resumeRecording = () =>
  Location.startLocationUpdatesAsync(TASK_NAME, {
    accuracy: Location.Accuracy.Highest,
    activityType: Location.ActivityType.Fitness,
    distanceInterval: 5, // metry
    timeInterval: 2500, // ms
    showsBackgroundLocationIndicator: true,
    pausesUpdatesAutomatically: false,
    foregroundService: {
      notificationTitle: "Nagrywanie trasy",
      notificationBody: "Twoja trasa jest nagrywana w tle",
    },
  });

const pauseRecording = async () => {
  if (await Location.hasStartedLocationUpdatesAsync(TASK_NAME)) {
    await Location.stopLocationUpdatesAsync(TASK_NAME);
  }
};

/** Zwraca `false`, gdy brakuje zgody na lokalizację. */
const startRecording = async (userId: number, name: string) => {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (!foreground.granted) return false;
  const background = await Location.requestBackgroundPermissionsAsync();
  if (!background.granted) return false;

  const routeId = await TrackingService.createRoute(userId, name);
  resetTracking();
  await RecordingService.start(routeId);
  await resumeRecording();
  return true;
};

const stopRecording = async () => {
  await pauseRecording();
  const { routeId, points } = await RecordingService.stop();
  const unsent = await RecordingService.sync();

  let distance = 0;
  let elevationGain = 0;
  let elevationLoss = 0;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    distance += calculateDistance(from.lat, from.lon, to.lat, to.lon);
    const climb = (to.altitude ?? 0) - (from.altitude ?? 0);
    if (climb > 0) elevationGain += climb;
    else elevationLoss -= climb;
  }

  return {
    routeId,
    unsent,
    distance,
    elevation_gain: elevationGain,
    elevation_loss: elevationLoss,
  };
};

export const useRouteRecorder = () => ({
  startRecording,
  pauseRecording,
  resumeRecording,
  stopRecording,
});
