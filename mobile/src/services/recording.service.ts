import * as FileSystem from "expo-file-system/legacy";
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
}

const ACTIVE_ROUTE_KEY = "active_route_id";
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

/** Przenosi aktywne nagranie do wysłania. Tylko wewnątrz `exclusive`. */
async function closeActive() {
  const routeId = await activeRouteId();
  if (routeId) {
    const pending = await readList<PendingRoute>(PENDING);
    const points = await readList<GpsPoint>(BUFFER);
    await writeList(PENDING, [...pending, { routeId, points, finished: false }]);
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
      while (route.points.length > 0) {
        await TrackingService.sendPoints(
          routeId,
          route.points.slice(0, BATCH_SIZE),
        );
        await save({ points: route.points.slice(BATCH_SIZE) });
      }
      if (!route.finished) {
        await TrackingService.finishRoute(routeId);
        await save({ finished: true });
      }
      if (route.name) {
        await TrackingService.updateRoute(routeId, { name: route.name });
      }
    } catch (error: any) {
      // 404: trasy nie ma już na serwerze, więc nie ma czego ponawiać.
      if (error?.response?.status !== 404) continue;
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
    }),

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
};
