import { z } from "zod";
import { gpsPointSchema, gpsPointsSchema, parseBody, recordingSchema } from "../validation";
import { NextFunction, Request, Response, Router } from "express";
import db from "../db";
import { currentUser, verifyUser } from "../middlewares/verifyUser";
import { assertOwnsRecord } from "../services/access";

const router = Router();

router.use(verifyUser);

/** Nagranie może zmieniać tylko jego autor. */
async function ownRoute(
  req: Request<any>,
  _res: Response,
  next: NextFunction,
) {
  try {
    await assertOwnsRecord("routes", Number(req.params.id), currentUser(req));
    next();
  } catch (error) {
    next(error);
  }
}

router.post("/", async (req, res) => {
  const { name } = parseBody(recordingSchema, req.body);
  const result = await db.query(
    `INSERT INTO routes (user_id, name, created_at)
     VALUES ($1, $2, now())
     RETURNING id`,
    [currentUser(req).id, name],
  );
  res.json({ route_id: result.rows[0].id });
});

const POINTS_PER_INSERT = 1000;

/** Cała paczka albo nic: po błędzie telefon wysyła ją jeszcze raz. */
async function savePoints(
  routeId: string,
  points: z.infer<typeof gpsPointsSchema>["points"],
) {
  await db.transaction(async (tx) => {
    for (let i = 0; i < points.length; i += POINTS_PER_INSERT) {
      const params: unknown[] = [routeId];
      const rows = points
        .slice(i, i + POINTS_PER_INSERT)
        .map(({ altitude, ts, lon, lat }) => {
          const base = params.length;
          params.push(altitude, ts, lon, lat);
          return `($1, $${base + 1}, $${base + 2}, ST_SetSRID(ST_MakePoint($${base + 3}, $${base + 4}), 4326))`;
        });
      await tx.query(
        `INSERT INTO route_points (route_id, altitude, ts, geom)
         VALUES ${rows.join(", ")}`,
        params,
      );
    }
  });
}

router.post("/:id/point", ownRoute, async (req, res) => {
  await savePoints(req.params["id"] as string, [
    parseBody(gpsPointSchema, req.body),
  ]);
  res.json({ ok: true });
});

router.post("/:id/points", ownRoute, async (req, res) => {
  const { points } = parseBody(gpsPointsSchema, req.body);
  await savePoints(req.params["id"] as string, points);
  res.json({ ok: true, count: points.length });
});

router.post("/:id/finish", ownRoute, async (req, res) => {
  const { id } = req.params;

  try {
    const dist = await db.query(
      `WITH ordered AS (
          SELECT geom, LAG(geom) OVER (ORDER BY ts) AS prev
          FROM route_points WHERE route_id = $1
       )
       SELECT SUM(
          CASE WHEN prev IS NULL THEN 0 
               ELSE ST_DistanceSphere(prev, geom)
          END
       ) AS distance_m
       FROM ordered`,
      [id]
    );

    const elev = await db.query(
      `WITH ordered AS (
          SELECT altitude, LAG(altitude) OVER (ORDER BY ts) AS prev_alt
          FROM route_points WHERE route_id = $1
       )
       SELECT
          SUM(GREATEST(altitude - prev_alt, 0)) AS elevation_gain,
          SUM(GREATEST(prev_alt - altitude, 0)) AS elevation_loss
       FROM ordered`,
      [id]
    );

    await db.query(
      `UPDATE routes
       SET distance = $1,
           elevation_gain = $2,
           elevation_loss = $3,
           finished_at = now()
       WHERE id = $4`,
      [
        dist.rows[0].distance_m || 0,
        elev.rows[0].elevation_gain || 0,
        elev.rows[0].elevation_loss || 0,
        id
      ]
    );

    res.json({
      distance: dist.rows[0].distance_m || 0,
      elevation_gain: elev.rows[0].elevation_gain || 0,
      elevation_loss: elev.rows[0].elevation_loss || 0,
    });
  } catch (error) {
    console.error(`[Backend] Error finishing route ${id}:`, error);
    res.status(500).json({ message: "Failed to finish route" });
  }
});

router.put("/:id", ownRoute, async (req, res) => {
  const { name } = parseBody(recordingSchema, req.body);
  await db.query("UPDATE routes SET name = $1 WHERE id = $2", [
    name,
    req.params["id"],
  ]);
  res.json({ ok: true });
});

export default router;
