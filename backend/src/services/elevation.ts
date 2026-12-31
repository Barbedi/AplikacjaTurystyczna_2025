import { Node } from "../routing-graph/graph";
import { Err } from "../Types";

const POINTS_PER_REQUEST = 50;
const PARALLEL_REQUESTS = 6;
const TIMEOUT_MS = 15_000;

// Wysokości się nie zmieniają, a węzłów jest skończona liczba.
const cache = new Map<string, number>();

async function fetchElevations(nodes: Node[], apiKey: string) {
  const points = nodes.map((node) => `${node.lng},${node.lat}`).join(";");
  let data: unknown;
  try {
    const response = await fetch(
      `https://api.maptiler.com/elevation/${points}.json?key=${apiKey}`,
      { signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    if (!response.ok) throw new Error(`status ${response.status}`);
    data = await response.json();
  } catch (error) {
    // Bez adresu, bo zawiera klucz.
    console.error("MapTiler:", error instanceof Error ? error.message : error);
    throw new Err("Nie udało się pobrać wysokości trasy", 502);
  }
  if (!Array.isArray(data) || data.length !== nodes.length) {
    throw new Err("Nieprawidłowe dane o wysokości", 502);
  }

  nodes.forEach((node, index) => {
    const elevation = Number(data[index]?.[2] ?? NaN);
    if (Number.isFinite(elevation)) cache.set(node.id, elevation);
  });
}

/** Dodaje wysokość do punktów trasy. Pyta tylko o te, których jeszcze nie zna. */
export async function withElevation(nodes: Node[]): Promise<number[][]> {
  const missing = [
    ...new Map(
      nodes.filter((n) => !cache.has(n.id)).map((n) => [n.id, n]),
    ).values(),
  ];

  if (missing.length > 0) {
    const apiKey = process.env["API_KEY"];
    if (!apiKey) {
      console.error("Brak klucza MapTiler (API_KEY)");
      throw new Err("Missing API configuration", 500);
    }
    const chunks: Node[][] = [];
    for (let i = 0; i < missing.length; i += POINTS_PER_REQUEST) {
      chunks.push(missing.slice(i, i + POINTS_PER_REQUEST));
    }
    const worker = async () => {
      for (let chunk = chunks.shift(); chunk; chunk = chunks.shift()) {
        await fetchElevations(chunk, apiKey);
      }
    };
    await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, worker));
  }

  return nodes
    .filter((node) => cache.has(node.id))
    .map((node) => [node.lng, node.lat, cache.get(node.id)!]);
}
