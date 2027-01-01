import { RoutePoint, RouteTrail } from "../types";
import { calculateDistance } from "./calculateDistance";

/** Liczby trasy policzone tak samo jak na stronie internetowej. */
export function summarizeRoute(route: RouteTrail | undefined) {
  const feature = route?.features[0];
  if (!feature || feature.geometry.coordinates.length < 2) return null;

  const { coordinates } = feature.geometry;
  let gain = 0;
  let loss = 0;
  let min = Infinity;
  let max = -Infinity;
  coordinates.forEach(([, , height], index) => {
    min = Math.min(min, height);
    max = Math.max(max, height);
    const delta = index > 0 ? height - coordinates[index - 1][2] : 0;
    if (delta > 0) gain += delta;
    else loss -= delta;
  });

  const distanceKm = Number((feature.properties.distance / 1000).toFixed(2));
  // 12 minut na kilometr i 10 na każde 100 m wysokości, z zapasem na odpoczynek.
  const minutes = (distanceKm * 12 + (max - min) / 10) * 1.1 * 1.1;

  return {
    coordinates,
    distanceKm,
    gain: Math.round(gain),
    loss: Math.round(loss),
    minutes: Math.round(minutes),
  };
}

/** Ile metrów dzieli punkt od wyznaczonej trasy. */
export const distanceToRoute = (
  { coordinates: [lat, lng] }: RoutePoint,
  route: number[][],
) =>
  route.reduce(
    (nearest, [routeLng, routeLat]) =>
      Math.min(nearest, calculateDistance(lat, lng, routeLat, routeLng)),
    Infinity,
  );
