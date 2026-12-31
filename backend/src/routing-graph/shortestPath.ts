import { Graph } from "./graph";
import { haversine } from "./haversine";

type QueueItem = { nodeId: string; priority: number };

class MinHeap {
  private heap: QueueItem[] = [];

  push(item: QueueItem) {
    const heap = this.heap;
    let index = heap.length;
    heap.push(item);
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (heap[parent]!.priority <= item.priority) break;
      heap[index] = heap[parent]!;
      index = parent;
    }
    heap[index] = item;
  }

  pop(): QueueItem | undefined {
    const heap = this.heap;
    const top = heap[0];
    const last = heap.pop();
    if (!last || heap.length === 0) return top;

    let index = 0;
    for (;;) {
      let child = 2 * index + 1;
      if (child >= heap.length) break;
      if (
        child + 1 < heap.length &&
        heap[child + 1]!.priority < heap[child]!.priority
      ) {
        child++;
      }
      if (heap[child]!.priority >= last.priority) break;
      heap[index] = heap[child]!;
      index = child;
    }
    heap[index] = last;
    return top;
  }
}

export function edgeKey(from: string, to: string) {
  return `${from}|${to}`;
}

/**
 * Najkrótsza trasa algorytmem A*. Odległość w linii prostej kieruje szukanie
 * w stronę celu; nigdy nie jest większa od drogi szlakiem, więc wynik jest
 * tak samo krótki jak w algorytmie Dijkstry.
 */
export function shortestPath(
  graph: Graph,
  startId: string,
  endId: string,
  excludedEdges: ReadonlySet<string> = new Set(),
) {
  const end = graph.nodes[endId];
  if (!graph.nodes[startId] || !end) {
    throw new Error("Węzeł nie istnieje w grafie");
  }

  const distances = new Map<string, number>([[startId, 0]]);
  const previous = new Map<string, string>();
  const visited = new Set<string>();
  const heap = new MinHeap();
  heap.push({ nodeId: startId, priority: 0 });

  for (let item = heap.pop(); item; item = heap.pop()) {
    const { nodeId } = item;
    if (nodeId === endId) break;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);

    const distance = distances.get(nodeId)!;
    for (const edge of graph.edges[nodeId] ?? []) {
      if (visited.has(edge.to)) continue;
      if (excludedEdges.size && excludedEdges.has(edgeKey(nodeId, edge.to))) {
        continue;
      }

      const newDistance = distance + edge.distance;
      if (newDistance >= (distances.get(edge.to) ?? Infinity)) continue;

      const node = graph.nodes[edge.to]!;
      distances.set(edge.to, newDistance);
      previous.set(edge.to, nodeId);
      heap.push({
        nodeId: edge.to,
        priority: newDistance + haversine(node.lat, node.lng, end.lat, end.lng),
      });
    }
  }

  const totalDistance = distances.get(endId);
  if (totalDistance === undefined) {
    return { path: [], totalDistance: Infinity, found: false };
  }

  const path = [endId];
  for (let id = previous.get(endId); id; id = previous.get(id)) path.push(id);
  return { path: path.reverse(), totalDistance, found: true };
}
