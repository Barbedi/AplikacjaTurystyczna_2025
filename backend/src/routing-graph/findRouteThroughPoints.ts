import { findNearestNode } from "./findNearestNode";
import { Graph } from "./graph";
import { shortestPath } from "./shortestPath";

export interface Point {
  lat: number;
  lng: number;
}

export const NOT_FOUND = { found: false, path: [], totalDistance: Infinity };

export function findRouteThroughPoints(graph: Graph, points: Point[]) {
  if (points.length < 2) throw new Error("Co najmniej 2 punkty wymagane");

  const nodeIds = points.map(({ lat, lng }) => findNearestNode(lat, lng, graph));
  const path = [nodeIds[0]!];
  let totalDistance = 0;

  for (let i = 1; i < nodeIds.length; i++) {
    const leg = shortestPath(graph, nodeIds[i - 1]!, nodeIds[i]!);
    if (!leg.found) return NOT_FOUND;
    path.push(...leg.path.slice(1));
    totalDistance += leg.totalDistance;
  }

  return { found: true, path, totalDistance };
}
