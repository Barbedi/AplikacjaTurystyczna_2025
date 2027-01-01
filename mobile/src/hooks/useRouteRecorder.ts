import { useEffect, useState } from "react";
import * as Location from "expo-location";
import {
  Clock,
  elapsedNow,
  GpsPoint,
  RecordingService,
} from "../services/recording.service";
import { TrackingService } from "../services/tracking.service";
import { resetTracking, TASK_NAME } from "../tasks/gpsTracking";
import { calculateDistance } from "../utils/calculateDistance";

const startUpdates = () =>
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

const stopUpdates = async () => {
  if (await Location.hasStartedLocationUpdatesAsync(TASK_NAME)) {
    await Location.stopLocationUpdatesAsync(TASK_NAME);
  }
};

const finishRecording = async () => {
  await stopUpdates();
  const { elapsed: duration } = await RecordingService.setRunning(false);
  const { routeId, points } = await RecordingService.stop();
  return { routeId, points, duration };
};

/**
 * Kończy trwające nagranie przed wylogowaniem, żeby nie trafiło do następnej
 * osoby. Zwraca `false`, gdy nic nie było nagrywane.
 */
export const finishBeforeLogout = async () => {
  if (!(await RecordingService.active())) return false;
  await finishRecording();
  await RecordingService.sync();
  return true;
};

/** Metry i przewyższenia policzone z punktów GPS. */
export const summarize = (points: GpsPoint[]) => {
  let distance = 0;
  let elevationGain = 0;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    distance += calculateDistance(from.lat, from.lon, to.lat, to.lon);
    if (from.altitude !== null && to.altitude !== null) {
      elevationGain += Math.max(0, to.altitude - from.altitude);
    }
  }
  return { distance, elevationGain };
};

type Status = "loading" | "idle" | "recording" | "paused";

/**
 * Nagrywanie trasy. Stan jest w telefonie, a nie na ekranie, więc po powrocie
 * na ekran widać trwające nagranie.
 */
export const useRouteRecorder = () => {
  const [status, setStatus] = useState<Status>("loading");
  const [clock, setClock] = useState<Clock>({ elapsed: 0, runningSince: null });
  const [elapsed, setElapsed] = useState(0);
  const [points, setPoints] = useState<GpsPoint[]>([]);

  useEffect(() => {
    const restore = async () => {
      const active = await RecordingService.active();
      if (!active) return setStatus("idle");
      const running = await Location.hasStartedLocationUpdatesAsync(TASK_NAME);
      // System mógł zatrzymać GPS razem z aplikacją.
      setClock(
        !running && active.clock.runningSince
          ? await RecordingService.stopClockAtLastPoint()
          : active.clock,
      );
      setStatus(running ? "recording" : "paused");
    };
    restore().catch((error) => {
      console.warn("Nie udało się odczytać nagrania:", error);
      setStatus("idle");
    });
  }, []);

  // Liczone z zegara, bo przy wyłączonym ekranie system wstrzymuje timery.
  useEffect(() => {
    setElapsed(elapsedNow(clock));
    if (!clock.runningSince) return;
    const timer = setInterval(() => setElapsed(elapsedNow(clock)), 1000);
    return () => clearInterval(timer);
  }, [clock]);

  const active = status === "recording" || status === "paused";
  useEffect(() => {
    if (!active) return;
    setPoints([]);
    return RecordingService.watchPoints((added) =>
      setPoints((previous) => [...previous, ...added]),
    );
  }, [active]);

  /** Zwraca `false`, gdy brakuje zgody na lokalizację. */
  const start = async (userId: number, name: string) => {
    const foreground = await Location.requestForegroundPermissionsAsync();
    if (!foreground.granted) return false;
    const background = await Location.requestBackgroundPermissionsAsync();
    if (!background.granted) return false;

    const routeId = await TrackingService.createRoute(userId, name);
    resetTracking();
    await RecordingService.start(routeId);
    await RecordingService.setRunning(false, true);
    // Od tej chwili nagranie istnieje; gdy GPS nie ruszy, można je wznowić.
    setStatus("paused");
    await resume();
    return true;
  };

  const resume = async () => {
    await startUpdates();
    setClock(await RecordingService.setRunning(true));
    setStatus("recording");
  };

  const pause = async () => {
    await stopUpdates();
    setClock(await RecordingService.setRunning(false));
    setStatus("paused");
  };

  const finish = async () => {
    const { routeId, points: recorded, duration } = await finishRecording();
    setStatus("idle");
    const unsent = await RecordingService.sync();
    return { routeId, unsent, duration, ...summarize(recorded) };
  };

  return { status, elapsed, points, start, resume, pause, finish };
};
