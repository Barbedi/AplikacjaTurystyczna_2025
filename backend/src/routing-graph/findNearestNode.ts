import { Graph, Node } from "./graph";
import { haversine } from "./haversine";

const CELL_DEGREES = 0.01;
const MAX_RINGS = 20;
// Stopień długości geograficznej jest krótszy od stopnia szerokości.
const METERS_PER_DEGREE = 111_000;

type Grid = Map<string, Node[]>;
const grids = new WeakMap<Graph, Grid>();

const cellOf = (degrees: number) => Math.floor(degrees / CELL_DEGREES);

/** Węzły podzielone na kratki, żeby nie przeglądać za każdym razem całej mapy. */
function getGrid(graph: Graph): Grid {
  let grid = grids.get(graph);
  if (!grid) {
    grid = new Map();
    for (const node of Object.values(graph.nodes)) {
      const key = `${cellOf(node.lat)},${cellOf(node.lng)}`;
      const cell = grid.get(key);
      if (cell) cell.push(node);
      else grid.set(key, [node]);
    }
    grids.set(graph, grid);
  }
  return grid;
}

export function findNearestNode(
  lat: number,
  lng: number,
  graph: Graph,
): string {
  const grid = getGrid(graph);
  const row = cellOf(lat);
  const column = cellOf(lng);
  const ringWidth =
    CELL_DEGREES * METERS_PER_DEGREE * Math.cos((lat * Math.PI) / 180) * 0.95;

  let nearest: Node | undefined;
  let nearestDistance = Infinity;
  const check = (nodes: Iterable<Node>) => {
    for (const node of nodes) {
      const distance = haversine(lat, lng, node.lat, node.lng);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = node;
      }
    }
  };

  for (let ring = 0; ring <= MAX_RINGS; ring++) {
    for (let r = row - ring; r <= row + ring; r++) {
      const edgeRow = Math.abs(r - row) === ring;
      const step = edgeRow || ring === 0 ? 1 : 2 * ring;
      for (let c = column - ring; c <= column + ring; c += step) {
        check(grid.get(`${r},${c}`) ?? []);
      }
    }
    // Wszystko w dalszych kratkach leży już dalej niż znaleziony węzeł.
    if (nearest && nearestDistance <= ring * ringWidth) return nearest.id;
  }

  // Punkt daleko od szlaków: pełne przeszukanie.
  check(Object.values(graph.nodes));
  if (!nearest) throw new Error("Graf nie zawiera żadnych węzłów");
  return nearest.id;
}
