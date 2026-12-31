import { findNearestNode } from "./findNearestNode";
import { NOT_FOUND, Point } from "./findRouteThroughPoints";
import { Graph } from "./graph";
import { edgeKey, shortestPath } from "./shortestPath";

/** Pętla: każdy odcinek omija szlaki, którymi trasa już prowadziła. */
export function findLoopRoute(graph: Graph, points: Point[]) {
  if (points.length < 2) throw new Error("Co najmniej 2 punkty wymagane");

  const nodeIds = points.map(({ lat, lng }) => findNearestNode(lat, lng, graph));
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const isClosed =
    Math.abs(last.lat - first.lat) < 0.0001 &&
    Math.abs(last.lng - first.lng) < 0.0001;
  if (!isClosed) nodeIds.push(nodeIds[0]!);

  const usedEdges = new Set<string>();
  const path = [nodeIds[0]!];
  let totalDistance = 0;

  for (let i = 1; i < nodeIds.length; i++) {
    const from = nodeIds[i - 1]!;
    const to = nodeIds[i]!;
    let leg = shortestPath(graph, from, to, usedEdges);
    // Gdy innej drogi nie ma, trasa wraca tym samym szlakiem.
    if (!leg.found) leg = shortestPath(graph, from, to);
    if (!leg.found) return NOT_FOUND;

    for (let j = 1; j < leg.path.length; j++) {
      usedEdges.add(edgeKey(leg.path[j - 1]!, leg.path[j]!));
      usedEdges.add(edgeKey(leg.path[j]!, leg.path[j - 1]!));
    }
    path.push(...leg.path.slice(1));
    totalDistance += leg.totalDistance;
  }

  return { found: true, path, totalDistance };
}
