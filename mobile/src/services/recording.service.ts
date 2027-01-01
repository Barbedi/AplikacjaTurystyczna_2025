import * as FileSystem from "expo-file-system/legacy";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { TrackingService } from "./tracking.service";

export interface GpsPoint {
  lat: number;
  lon: number;
  altitude: number | null;
  ts: number;
}

/** Zakończone nagranie, którego serwer jeszcze w całości nie ma. */
interface PendingRoute {
  routeId: number;
  points: GpsPoint[];
  finished: boolean;
  name?: string;
  /** Użytkownik odrzucił nagranie, więc trzeba je usunąć z serwera. */
  discarded?: boolean;
}

/** Czas nagrania bez przerw. `runningSince` jest puste podczas pauzy. */
export interface Clock {
  elapsed: number;
  runningSince: number | null;
}

const ACTIVE_ROUTE_KEY = "active_route_id";
const CLOCK_KEY = "recording_clock";
const HISTORY = "current_route.json";
const BUFFER = "upload_buffer.json";
const PENDING = "pending_routes.json";
const BATCH_SIZE = 1000;

// Operacje na plikach idą po kolei. Inaczej punkt zapisany w trakcie
// wysyłania zniknąłby przy czyszczeniu bufora.
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work);
  queue = result.catch(() => {});
  return result;
}

const path = (file: string) => `${FileSystem.documentDirectory}${file}`;

async function readList<T>(file: string): Promise<T[]> {
  const { exists } = await FileSystem.getInfoAsync(path(file));
  if (!exists) return [];
  try {
    return JSON.parse(await FileSystem.readAsStringAsync(path(file)));
  } catch {
    return []; // plik ucięty, bo system zamknął aplikację w trakcie zapisu
  }
}

const writeList = (file: string, list: unknown[]) =>
  FileSystem.writeAsStringAsync(path(file), JSON.stringify(list));

async function activeRouteId() {
  const id = await SecureStore.getItemAsync(ACTIVE_ROUTE_KEY);
  return id ? Number(id) : undefined;
}

async function readClock(): Promise<Clock> {
  const saved = await AsyncStorage.getItem(CLOCK_KEY);
  return saved ? JSON.parse(saved) : { elapsed: 0, runningSince: null };
}

export const elapsedNow = ({ elapsed, runningSince }: Clock) =>
  elapsed + (runningSince ? Date.now() - runningSince : 0);

type PointsListener = (points: GpsPoint[]) => void;
const listeners = new Set<PointsListener>();

/** Przenosi aktywne nagranie do wysłania. Tylko wewnątrz `exclusive`. */
async function closeActive() {
  const routeId = await activeRouteId();
  if (routeId) {
    const pending = await readList<PendingRoute>(PENDING);
    const points = await readList<GpsPoint>(BUFFER);
    await writeList(PENDING, [
      ...pending,
      { routeId, points, finished: false },
    ]);
    await SecureStore.deleteItemAsync(ACTIVE_ROUTE_KEY);
  }
  await writeList(BUFFER, []);
  return routeId;
}

async function sendPending() {
  let pending = await readList<PendingRoute>(PENDING);
  for (const { routeId } of pending) {
    const route = pending.find((item) => item.routeId === routeId)!;
    const save = (changes: Partial<PendingRoute>) => {
      Object.assign(route, changes);
      return writeList(PENDING, pending);
    };
    try {
      if (route.discarded) await TrackingService.deleteRoute(routeId);
      while (!route.discarded && route.points.length > 0) {
        await TrackingService.sendPoints(
          routeId,
          route.points.slice(0, BATCH_SIZE),
        );
        await save({ points: route.points.slice(BATCH_SIZE) });
      }
      if (!route.discarded && !route.finished) {
        await TrackingService.finishRoute(routeId);
        await save({ finished: true });
      }
      if (!route.discarded && route.name) {
        await TrackingService.updateRoute(routeId, { name: route.name });
      }
    } catch (error: any) {
      // 404: trasy nie ma już na serwerze, więc nie ma czego ponawiać.
      // Przy usuwaniu serwer odpowiada wtedy 403.
      const status = error?.response?.status;
      if (status !== 404 && !(route.discarded && status === 403)) continue;
    }
    pending = pending.filter((item) => item !== route);
    await writeList(PENDING, pending);
  }
  return pending;
}

export const RecordingService = {
  start: (routeId: number) =>
    exclusive(async () => {
      await closeActive();
      await writeList(HISTORY, []);
      await SecureStore.setItemAsync(ACTIVE_ROUTE_KEY, String(routeId));
    }),

  addPoints: (points: GpsPoint[]) =>
    exclusive(async () => {
      for (const file of [HISTORY, BUFFER]) {
        await writeList(file, [...(await readList<GpsPoint>(file)), ...points]);
      }
      listeners.forEach((listener) => listener(points));
    }),

  /** Trwające nagranie, także rozpoczęte przed zamknięciem ekranu. */
  active: () =>
    exclusive(async () => {
      if (!(await activeRouteId())) return null;
      return { clock: await readClock() };
    }),

  /** Oddaje dotychczasowe punkty, a potem każdą nową paczkę. */
  watchPoints: (listener: PointsListener) => {
    let stopped = false;
    exclusive(async () => {
      const points = await readList<GpsPoint>(HISTORY);
      if (stopped) return;
      listener(points);
      listeners.add(listener);
    }).catch(console.warn);
    return () => {
      stopped = true;
      listeners.delete(listener);
    };
  },

  setRunning: async (running: boolean, reset = false): Promise<Clock> => {
    const clock = {
      elapsed: reset ? 0 : elapsedNow(await readClock()),
      runningSince: running ? Date.now() : null,
    };
    await AsyncStorage.setItem(CLOCK_KEY, JSON.stringify(clock));
    return clock;
  },

  /**
   * Zatrzymuje zegar na ostatnim punkcie GPS. Gdy system zamknął aplikację,
   * czas do jej ponownego otwarcia nie należy do trasy.
   */
  stopClockAtLastPoint: async (): Promise<Clock> => {
    const { elapsed, runningSince } = await readClock();
    const lastPoint = (await RecordingService.history()).at(-1);
    const clock = {
      elapsed:
        elapsed +
        (runningSince && lastPoint
          ? Math.max(0, lastPoint.ts - runningSince)
          : 0),
      runningSince: null,
    };
    await AsyncStorage.setItem(CLOCK_KEY, JSON.stringify(clock));
    return clock;
  },

  /** Punkty ostatniego nagrania. */
  history: () => exclusive(() => readList<GpsPoint>(HISTORY)),

  /** Wysyła zebrane punkty. Po błędzie zostają w buforze. */
  uploadBuffer: () =>
    exclusive(async () => {
      const routeId = await activeRouteId();
      const points = await readList<GpsPoint>(BUFFER);
      if (!routeId || points.length === 0) return;
      await TrackingService.sendPoints(routeId, points);
      await writeList(BUFFER, []);
    }),

  /** Kończy nagranie na telefonie, także bez zasięgu. */
  stop: () =>
    exclusive(async () => {
      const points = await readList<GpsPoint>(HISTORY);
      const routeId = await closeActive();
      return { routeId, points };
    }),

  /** Ponawia wysyłkę zakończonych nagrań. Zwraca liczbę niewysłanych. */
  sync: () => exclusive(async () => (await sendPending()).length),

  /** Nadaje nazwę; `false` oznacza, że trasa czeka na zasięg. */
  rename: (routeId: number, name: string) =>
    exclusive(async () => {
      const pending = await readList<PendingRoute>(PENDING);
      const waiting = pending.find((item) => item.routeId === routeId);
      if (waiting) waiting.name = name;
      else pending.push({ routeId, points: [], finished: true, name });
      await writeList(PENDING, pending);
      return !(await sendPending()).some((item) => item.routeId === routeId);
    }),

  /** Usuwa nagranie; `false` oznacza, że zniknie z serwera po powrocie zasięgu. */
  discard: (routeId: number) =>
    exclusive(async () => {
      const pending = (await readList<PendingRoute>(PENDING)).filter(
        (item) => item.routeId !== routeId,
      );
      pending.push({ routeId, points: [], finished: true, discarded: true });
      await writeList(PENDING, pending);
      return !(await sendPending()).some((item) => item.routeId === routeId);
    }),
};
