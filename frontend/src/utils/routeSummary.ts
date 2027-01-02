import { RouteTrail } from "@/assets/Data";
import { calculateElevationGainAndLoss } from "./elevation";
import { timeForWalkHours } from "./timeforWalk";

/** Długość, czas i podejścia policzone z wyznaczonej trasy. */
export const summarizeRoute = (route: RouteTrail | null) => {
  const feature = route?.features?.[0];
  if (!feature?.geometry?.coordinates?.length) return null;

  const raw = feature.geometry.coordinates as unknown;
  const coordinates = (
    Array.isArray((raw as number[][][])[0][0]) ? (raw as number[][][])[0] : raw
  ) as number[][];
  const heights = coordinates
    .map(([, , height]) => height)
    .filter((height) => typeof height === "number" && !Number.isNaN(height));
  const range = heights.length
    ? heights.reduce((a, b) => Math.max(a, b)) -
      heights.reduce((a, b) => Math.min(a, b))
    : 0;
  const distanceKm = Number((feature.properties.distance / 1000).toFixed(2));
  const { gain, loss } = calculateElevationGainAndLoss(coordinates);

  return {
    coordinates,
    distanceKm,
    gain: parseInt(gain) || 0,
    loss: parseInt(loss) || 0,
    hours: Number(timeForWalkHours(distanceKm, range / 1000, 3)),
  };
};
