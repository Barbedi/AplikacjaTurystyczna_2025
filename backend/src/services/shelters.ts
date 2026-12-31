import db from "../db";
import helper from "../helper";

async function getALLShelter() {
  const query = `
    SELECT s.id, s.name, s.latitude, s.longitude, s.altitude, m.name AS mountain_range
    FROM shelters s
    JOIN mountain_ranges m ON s.mountain_range_id = m.id
  `;

  const result = await db.query(query);
  const data = helper.emptyOrRows(result.rows);


  return {
    data,
    message: "Successfully fetched all shelters",
  };
}

export default {
  getALLShelter,
};
