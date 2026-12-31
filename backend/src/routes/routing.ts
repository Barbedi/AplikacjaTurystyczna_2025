import express from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { findLoopRoute } from "../routing-graph/findLoopRoute";
import { findRouteThroughPoints } from "../routing-graph/findRouteThroughPoints";
import { hikingGraph } from "../routing-graph/hikingGraph";
import { withElevation } from "../services/elevation";
import { Err } from "../Types";
import { parseBody, routingSchema } from "../validation";

const router = express.Router();

// Endpoint jest publiczny i korzysta z płatnego API wysokości.
const routingLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip ?? ""),
  message: { message: "Zbyt wiele zapytań, spróbuj za minutę" },
});

router.post("/local", routingLimiter, async (req, res) => {
  const { points, routeType } = parseBody(routingSchema, req.body);

  let result;
  if (routeType === "loop") {
    result = findLoopRoute(hikingGraph, points);
  } else if (routeType === "back-and-forth") {
    result = findRouteThroughPoints(hikingGraph, [
      ...points,
      ...points.slice(0, -1).reverse(),
    ]);
  } else {
    result = findRouteThroughPoints(hikingGraph, points);
  }
  // Jeden węzeł to za mało na linię: wszystkie punkty trafiły w to samo miejsce.
  if (!result.found || result.path.length < 2) {
    throw new Err("Nie znaleziono trasy przez wszystkie punkty", 404);
  }

  const coordinates = await withElevation(
    result.path.map((id) => hikingGraph.nodes[id]!),
  );
  if (coordinates.length === 0) {
    throw new Err("Nieprawidłowe dane o wysokości", 502);
  }

  res.json({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "LineString", coordinates },
        properties: {
          distance: result.totalDistance,
          nodes: result.path.length,
          elevationPoints: coordinates.length,
          routeType,
        },
      },
    ],
  });
});

export default router;
