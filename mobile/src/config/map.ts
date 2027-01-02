import { MAPTILER_KEY } from "@env";

/** Kafelki mapy turystycznej wspólne dla wszystkich map. */
export const mapTiles = [
  `https://api.maptiler.com/maps/outdoor-v2/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
];
