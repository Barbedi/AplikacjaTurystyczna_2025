import { PoolClient } from "pg";
import db from "../db";

/** Punkt od klienta: współrzędne w kolejności [szerokość, długość]. */
export interface TrailPointInput {
  coordinates: [number, number, ...number[]];
  name?: string | null | undefined;
}

class TrailPointsService {
  async replacePoints(
    tx: PoolClient,
    trailId: number,
    points: TrailPointInput[],
  ) {
    await tx.query("DELETE FROM trail_points WHERE trail_id = $1", [trailId]);
    if (points.length === 0) return;

    const params: unknown[] = [trailId];
    const rows = points.map(({ coordinates: [lat, lng], name }, order) => {
      const base = params.length;
      params.push(lat, lng, name || null, order);
      return `($1, $${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    });
    await tx.query(
      `INSERT INTO trail_points (trail_id, lat, lng, name, point_order)
       VALUES ${rows.join(",")}`,
      params,
    );
  }

  async getPointsByTrailId(
    trailId: number,
    connection: Pick<typeof db, "query"> | PoolClient = db,
  ) {
    const result = await connection.query(
      "SELECT * FROM trail_points WHERE trail_id = $1 ORDER BY point_order ASC",
      [trailId],
    );
    return result.rows;
  }
}

export default new TrailPointsService();
