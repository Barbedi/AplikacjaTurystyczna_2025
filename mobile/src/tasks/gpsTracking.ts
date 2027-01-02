import type { LocationObject } from "expo-location";
import * as TaskManager from "expo-task-manager";
import { type GpsPoint, RecordingService } from "../services/recording.service";
import { calculateDistance } from "../utils/calculateDistance";

export const TASK_NAME = "GPS_TRACKING";
const UPLOAD_INTERVAL = 10_000; // ms
const MAX_ERROR = 20; // metry
const MAX_SPEED = 120 / 3.6; // m/s, odrzuca skoki GPS

let lastUploadTime = 0;
let lastPoint: GpsPoint | null = null;

function isJump(point: GpsPoint) {
  if (!lastPoint) return false;
  const seconds = (point.ts - lastPoint.ts) / 1000;
  if (seconds <= 0) return true;
  return (
    calculateDistance(lastPoint.lat, lastPoint.lon, point.lat, point.lon) /
      seconds >
    MAX_SPEED
  );
}

/** Przy nowym nagraniu pierwszy punkt nie ma do czego się porównać. */
export const resetTracking = () => {
  lastPoint = null;
  lastUploadTime = 0;
};

TaskManager.defineTask<{ locations: LocationObject[] }>(
  TASK_NAME,
  async ({ data, error }) => {
    if (error) return;

    // System oddaje punkty paczkami, zwłaszcza przy wyłączonym ekranie.
    const points: GpsPoint[] = [];
    for (const { coords, timestamp } of data.locations) {
      if ((coords.accuracy ?? 0) > MAX_ERROR) continue;
      const point = {
        lat: coords.latitude,
        lon: coords.longitude,
        altitude: coords.altitude,
        ts: timestamp,
      };
      if (isJump(point)) continue;
      lastPoint = point;
      points.push(point);
    }

    try {
      if (points.length > 0) await RecordingService.addPoints(points);
      if (Date.now() - lastUploadTime > UPLOAD_INTERVAL) {
        lastUploadTime = Date.now();
        await RecordingService.uploadBuffer();
      }
    } catch (uploadError) {
      console.warn("[GPS] Punkty czekają na wysłanie:", uploadError);
    }
  },
);
