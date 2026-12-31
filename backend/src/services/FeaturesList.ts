import db from "../db";
import { Err, FeaturesList } from "../Types";

async function getAll() {
  const query = 'SELECT * FROM "trail_features" ORDER BY name';
  const result = await db.query(query);
  return {
    data: result.rows as FeaturesList[],
    message: "Features retrieved successfully",
  };
}

async function getById(id: number) {
  const query = 'SELECT * FROM "trail_features" WHERE id = $1';
  const result = await db.query(query, [id]);
  if (result.rows.length === 0) {
    throw new Err("Feature not found", 404);
  }
  return {
    data: result.rows[0] as FeaturesList,
    message: "Feature retrieved successfully",
  };
}

async function updateTrailFeatures(trailId: number, featureIds: number[]) {
  await db.transaction(async (tx) => {
    await tx.query("DELETE FROM trail_trail_features WHERE trail_id = $1", [
      trailId,
    ]);
    await tx.query(
      `INSERT INTO trail_trail_features (trail_id, feature_id)
       SELECT DISTINCT $1::int, unnest($2::int[])`,
      [trailId, featureIds],
    );
  });
  return { message: "Cechy trasy zostały zaktualizowane pomyślnie" };
}

export default {
  getAll,
  getById,
  updateTrailFeatures,
};
