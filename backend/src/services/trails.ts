import db from "../db";
import { Err, Trails } from "../Types";
import helper from "../helper";
import { PoolClient } from "pg";
import { z } from "zod";
import type { createTrailSchema, updateTrailSchema } from "../validation";
import TrailPointsService, { TrailPointInput } from "./trailsPoint";

class TrailsService {
  // Pobierz wszystkie trasy
  async getAllTrails(): Promise<Trails[]> {
    const result = await db.query(
      "SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails ORDER BY created_at DESC",
    );
    return result.rows.map((row) => ({
      ...row,
      geometry: row.geometry ? JSON.parse(row.geometry) : null,
    }));
  }
  async getTrailsByPublic(page = 1, limit = 5) {
    if (page < 1 || limit < 1) {
      throw new Err("Invalid page or limit", 400);
    }
    const offset = helper.getOffset(page, limit);

    const query = `
      SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails 
      WHERE is_public = true 
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const result = await db.query(query, [limit, offset]);

    const countQuery = `
      SELECT COUNT(*) FROM trails WHERE is_public = true
    `;
    const countResult = await db.query(countQuery);
    const totalCount = parseInt(countResult.rows[0].count, 10);
    const totalPages = Math.ceil(totalCount / limit);

    const trails = result.rows.map((row) => ({
      ...row,
      geometry: row.geometry ? JSON.parse(row.geometry) : null,
    }));

    return {
      data: trails,
      message: "Successfully fetched public trails",
      totalPages,
      page,
      limit,
    };
  }

  async getRandomPublicTrails(limit = 3): Promise<Trails[]> {
    const query = `
      SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails 
      WHERE is_public = true 
      ORDER BY RANDOM()
      LIMIT $1
    `;
    const result = await db.query(query, [limit]);

    // Pobierz zdjęcia dla każdej trasy
    const trails = await Promise.all(
      result.rows.map(async (row) => {
        const photos = await this.getTrailPhotos(row.id);
        return {
          ...row,
          geometry: row.geometry ? JSON.parse(row.geometry) : null,
          photos: photos || [],
        };
      }),
    );

    return trails;
  }

  async getTrailById(id: number): Promise<Trails | null> {
    const result = await db.query(
      "SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails WHERE id = $1",
      [id],
    );

    if (result.rows[0]) {
      const row = result.rows[0];
      const points = await TrailPointsService.getPointsByTrailId(id);
      const allPhotos = await this.getTrailPhotos(id);
      const photos = allPhotos.filter(p => p.image_name !== row.main_photo);
      const featuresResult = await db.query(
        `SELECT f.* FROM trail_features f
       JOIN trail_trail_features tf ON f.id = tf.feature_id
       WHERE tf.trail_id = $1`,
        [id],
      );

      const features = featuresResult.rows || [];

      return {
        ...row,
        geometry: row.geometry ? JSON.parse(row.geometry) : null,
        points: points || [],
        photos: photos || [],
        features, // dodaj cechy do zwracanego obiektu
      };
    }
    return null;
  }

  async getTrailsByRegion(region: string, page = 1, limit = 6) {
    if (page < 1 || limit < 1) {
      throw new Err("Invalid page or limit", 400);
    }
    const offset = helper.getOffset(page, limit);
    const query = `
      SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails
      WHERE region = $1 and is_public = true
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await db.query(query, [region, limit, offset]);
    const countQuery = `
      SELECT COUNT(*) FROM trails WHERE region = $1 and is_public = true
    `;
    const countResult = await db.query(countQuery, [region]);
    const totalCount = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalCount / limit);
    const trails = result.rows.map((row) => ({
      ...row,
      geometry: row.geometry ? JSON.parse(row.geometry) : null,
    }));
    return {
      data: trails,
      message: `Successfully fetched trails for region ${region}`,
      totalPages,
      page,
      limit,
    };
  }
  async getTrailsByRegionAll(region: string) {
  const query = `
    SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails
    WHERE region = $1 AND is_public = true
    ORDER BY created_at DESC
  `;

  const result = await db.query(query, [region]);

  const trails = result.rows.map((row) => ({
    ...row,
    geometry: row.geometry ? JSON.parse(row.geometry) : null,
  }));

  return {
    data: trails,
    message: `Successfully fetched trails for region ${region}`,
  };
}


  async getTrailsByUser(
    userId: string,
    page = 1,
    limit = 7,
    onlyPublic = true,
  ) {
    if (page < 1 || limit < 1) {
      throw new Err("Invalid page or limit", 400);
    }
    const offset = helper.getOffset(page, limit);
    const query = `
      SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails
      WHERE created_by = $1 ${onlyPublic ? "AND is_public = true" : ""}
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await db.query(query, [userId, limit, offset]);

    const countQuery = `
      SELECT COUNT(*) FROM trails
      WHERE created_by = $1 ${onlyPublic ? "AND is_public = true" : ""}
    `;
    const countResult = await db.query(countQuery, [userId]);
    const totalCount = parseInt(countResult.rows[0].count, 10);
    const totalPages = Math.ceil(totalCount / limit);

    const trails = result.rows.map((row) => ({
      ...row,
      geometry: row.geometry ? JSON.parse(row.geometry) : null,
    }));

    return {
      data: trails,
      message: `Successfully fetched trails for user ${userId}`,
      totalPages,
      page,
      limit,
    };
  }

  // Utwórz nową trasę razem z punktami
  async createTrail(
    trail: z.infer<typeof createTrailSchema> & { created_by: number },
    points: TrailPointInput[],
  ): Promise<Trails> {
    return db.transaction(async (tx) => {
      const result = await tx.query(
        `INSERT INTO trails
         (name, description, difficulty, length_km, elevation_gain, region, route_type, geometry, created_by, duration_minutes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,ST_GeomFromGeoJSON($8),$9,$10)
         RETURNING *`,
        [
          trail.name,
          trail.description,
          trail.difficulty,
          trail.length_km,
          trail.elevation_gain,
          trail.region,
          trail.route_type,
          JSON.stringify(trail.geometry),
          trail.created_by,
          trail.duration_minutes,
        ],
      );
      await TrailPointsService.replacePoints(tx, result.rows[0].id, points);
      return result.rows[0];
    });
  }

  /**
   * `needsReview`: po zmianie przez autora publiczna trasa wraca do
   * zatwierdzenia, żeby nie dało się podmienić sprawdzonej treści.
   */
  async updateTrail(
    id: number,
    trail: z.infer<typeof updateTrailSchema>,
    points: TrailPointInput[] | undefined,
    needsReview: boolean,
  ): Promise<Trails | null> {
    return db.transaction(async (tx) => {
      const result = await tx.query(
        `UPDATE trails SET
           name = COALESCE($2, name),
           description = COALESCE($3, description),
           difficulty = COALESCE($4, difficulty),
           length_km = COALESCE($5, length_km),
           elevation_gain = COALESCE($6, elevation_gain),
           region = COALESCE($7, region),
           route_type = COALESCE($8, route_type),
           geometry = COALESCE(ST_GeomFromGeoJSON($9), geometry),
           duration_minutes = COALESCE($10, duration_minutes)
         WHERE id = $1
         RETURNING id`,
        [
          id,
          trail.name,
          trail.description,
          trail.difficulty,
          trail.length_km,
          trail.elevation_gain,
          trail.region,
          trail.route_type,
          trail.geometry ? JSON.stringify(trail.geometry) : null,
          trail.duration_minutes,
        ],
      );
      if (result.rowCount === 0) return null;

      if (points) await TrailPointsService.replacePoints(tx, id, points);
      if (needsReview) await this.sendBackToReview(tx, id);

      const updated = await tx.query(
        "SELECT *, ST_AsGeoJSON(geometry) as geometry FROM trails WHERE id = $1",
        [id],
      );
      const row = updated.rows[0];
      return {
        ...row,
        geometry: row.geometry ? JSON.parse(row.geometry) : null,
        points: await TrailPointsService.getPointsByTrailId(id, tx),
      };
    });
  }

  private async sendBackToReview(tx: PoolClient, id: number) {
    await tx.query(
      `UPDATE trails SET is_public = false, submitted_at = now()
       WHERE id = $1 AND is_public`,
      [id],
    );
  }

  // Usuń trasę
  async deleteTrail(id: number): Promise<void> {
    await db.query("DELETE FROM trails WHERE id = $1", [id]);
  }

  // Usuń zdjęcie trasy
  async deleteTrailPhoto(id: number, photoName: string): Promise<void> {
  // SPRAWDŹ, czy to main_photo
  const trail = await db.query("SELECT main_photo FROM trails WHERE id = $1", [id]);

  if (trail.rows[0].main_photo === photoName) {
    throw new Err("Cannot delete main photo", 400);
  }

  const result = await db.query(
    "DELETE FROM photos WHERE trail_id = $1 AND image_name = $2 RETURNING *",
    [id, photoName],
  );

  if (result.rowCount === 0) {
    throw new Err("Photo not found", 404);
  }
}

  async updateTrailPhotos(
    trailId: number,
    photos: { image_name: string; created_at: Date }[],
    needsReview: boolean,
  ) {
    return db.transaction(async (tx) => {
      // Blokada trasy, żeby dwa zapisy naraz nie przekroczyły limitu.
      await tx.query("SELECT 1 FROM trails WHERE id = $1 FOR UPDATE", [
        trailId,
      ]);
      const existing = await tx.query(
        "SELECT COUNT(*) FROM photos WHERE trail_id = $1",
        [trailId],
      );
      if (Number(existing.rows[0].count) + photos.length > 3) {
        throw new Err("Maximum 3 photos allowed", 400);
      }

      const saved = [];
      for (const photo of photos) {
        const result = await tx.query(
          "INSERT INTO photos (trail_id, image_name, created_at) VALUES ($1, $2, $3) RETURNING *",
          [trailId, photo.image_name, photo.created_at],
        );
        saved.push(result.rows[0]);
      }
      if (needsReview) await this.sendBackToReview(tx, trailId);
      return saved;
    });
  }

  // Get photos for a trail
  async getTrailPhotos(trailId: number) {
    const result = await db.query("SELECT * FROM photos WHERE trail_id = $1", [
      trailId,
    ]);
    return result.rows;
  }
}

export default new TrailsService();
