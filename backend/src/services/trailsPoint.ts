import db from "../db";

class TrailPointsService {
  async addPointsForTrail(
    trailId: number,
    points: { lat: number; lng: number; name?: string; point_order: number }[],
  ) {
    if (points.length === 0) return;

    const params: unknown[] = [trailId];
    const rows = points.map((p) => {
      const base = params.length;
      params.push(p.lat, p.lng, p.name || null, p.point_order);
      return `($1, $${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    });
    const query = `
      INSERT INTO trail_points (trail_id, lat, lng, name, point_order)
      VALUES ${rows.join(",")}
    `;
    await db.query(query, params);
  }

  async getPointsByTrailId(trailId: number) {
    const result = await db.query(
      "SELECT * FROM trail_points WHERE trail_id = $1 ORDER BY point_order ASC",
      [trailId],
    );
    return result.rows;
  }

  async deletePointsByTrailId(trailId: number) {
    await db.query("DELETE FROM trail_points WHERE trail_id = $1", [trailId]);
  }
}

export default new TrailPointsService();
