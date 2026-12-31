import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { findNearestNode } = require("../dist/routing-graph/findNearestNode.js");
const { findLoopRoute } = require("../dist/routing-graph/findLoopRoute.js");
const { findRouteThroughPoints } = require("../dist/routing-graph/findRouteThroughPoints.js");
const { haversine } = require("../dist/routing-graph/haversine.js");
const { shortestPath } = require("../dist/routing-graph/shortestPath.js");

/** Siatka szlaków; część odcinków jest dłuższa niż linia prosta. */
function gridGraph(size) {
  const graph = { nodes: {}, edges: {} };
  const id = (x, y) => `${x},${y}`;
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const node = { id: id(x, y), lat: 49.2 + x * 0.003, lng: 20 + y * 0.004 };
      graph.nodes[node.id] = node;
      graph.edges[node.id] = [];
    }
  }
  const connect = (a, b, factor) => {
    const [p, q] = [graph.nodes[a], graph.nodes[b]];
    const distance = haversine(p.lat, p.lng, q.lat, q.lng) * factor;
    graph.edges[a].push({ to: b, distance });
    graph.edges[b].push({ to: a, distance });
  };
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      if (x + 1 < size) connect(id(x, y), id(x + 1, y), 1 + ((x * 7 + y * 3) % 5) / 2);
      if (y + 1 < size) connect(id(x, y), id(x, y + 1), 1 + ((x * 5 + y * 11) % 7) / 3);
    }
  }
  return graph;
}

/** Proste, powolne rozwiązanie wzorcowe (Bellman-Ford). */
function referenceDistance(graph, start, end) {
  const distance = { [start]: 0 };
  for (let changed = true; changed; ) {
    changed = false;
    for (const from of Object.keys(distance)) {
      for (const edge of graph.edges[from]) {
        const next = distance[from] + edge.distance;
        if (next < (distance[edge.to] ?? Infinity) - 1e-9) {
          distance[edge.to] = next;
          changed = true;
        }
      }
    }
  }
  return distance[end];
}

const graph = gridGraph(8);
const ids = Object.keys(graph.nodes);

test("znajduje najkrótszą trasę", () => {
  for (let i = 0; i < ids.length; i += 5) {
    const [start, end] = [ids[i], ids[(i * 13 + 29) % ids.length]];
    const result = shortestPath(graph, start, end);
    assert.ok(result.found);
    assert.equal(result.path[0], start);
    assert.equal(result.path.at(-1), end);
    assert.ok(Math.abs(result.totalDistance - referenceDistance(graph, start, end)) < 1e-6);
  }
});

test("najbliższy węzeł jest taki sam jak przy pełnym przeszukaniu", () => {
  for (const [lat, lng] of [[49.2071, 20.0131], [49.19, 19.95], [49.31, 20.2], [52.2, 21]]) {
    const expected = Math.min(
      ...ids.map((id) => haversine(lat, lng, graph.nodes[id].lat, graph.nodes[id].lng)),
    );
    const node = graph.nodes[findNearestNode(lat, lng, graph)];
    assert.equal(haversine(lat, lng, node.lat, node.lng), expected);
  }
});

test("zgłasza brak trasy między niepołączonymi szlakami", () => {
  const split = gridGraph(2);
  split.nodes.far = { id: "far", lat: 50, lng: 21 };
  split.edges.far = [];
  assert.equal(shortestPath(split, "0,0", "far").found, false);
  assert.equal(
    findRouteThroughPoints(split, [{ lat: 49.2, lng: 20 }, { lat: 50, lng: 21 }]).found,
    false,
  );
});

test("pętla wraca innym szlakiem do punktu startu", () => {
  const { found, path } = findLoopRoute(graph, [
    graph.nodes["1,1"],
    graph.nodes["5,5"],
  ]);
  assert.ok(found);
  assert.equal(path[0], path.at(-1));
  const edges = path.slice(1).map((to, i) => [path[i], to].sort().join("|"));
  assert.equal(new Set(edges).size, edges.length);
});

test("pętla bez innej drogi wraca tym samym szlakiem", () => {
  const line = gridGraph(1);
  line.nodes.end = { id: "end", lat: 49.21, lng: 20 };
  line.edges["0,0"] = [{ to: "end", distance: 1200 }];
  line.edges.end = [{ to: "0,0", distance: 1200 }];
  const result = findLoopRoute(line, [line.nodes["0,0"], line.nodes.end]);
  assert.deepEqual(result.path, ["0,0", "end", "0,0"]);
  assert.equal(result.totalDistance, 2400);
});
