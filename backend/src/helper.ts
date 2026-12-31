import db from "./db";
import { Err } from "./Types";

function getOffset(currentPage = 1, listPerPage: number) {
  return (currentPage - 1) * listPerPage;
}

function emptyOrRows<T = any>(rows?: any[]) {
  if (!rows) return [];
  return rows as T[];
}

async function getPages(tableName: string, limit: number) {
  const query = `SELECT COUNT(*) FROM ${tableName}`;
  const result = await db.query(query);
  const count = parseInt(result.rows[0].count);

  if (!count) {
    throw new Err("No data found", 404);
  }

  return Math.ceil(count / limit);
}

function checkObject(obj: object, objectProperties: string[]) {
  objectProperties.forEach((property) => {
    if (!(property in obj)) {
      throw new Err(`${property} property is missing`, 400);
    }
  });
}

function getSQLOperator(operator?: string) {
  switch (operator?.toUpperCase()) {
    case "=":
    case "LIKE":
    case ">":
    case "<":
    case ">=":
    case "<=":
      return operator.toUpperCase();
    case "BETWEEN":
      return "BETWEEN";
    default:
      return "=";
  }
}

// Nazwy kolumny nie da się przekazać jako parametr SQL, więc musi być z listy.
function assertAllowedColumn(column: unknown, allowedColumns: string[]) {
  if (typeof column !== "string" || !allowedColumns.includes(column)) {
    throw new Err("Invalid column name", 400);
  }
}

function buildFilterQuery(
  filter: string,
  allowedColumns: string[],
  startingParamIndex = 1,
): { query: string; queryParams: unknown[] } {
  try {
    const parsed = JSON.parse(filter) as {
      by: string;
      value: string | [string, string];
      operator?: string;
    }[];

    let query = " WHERE ";
    const queryParams: unknown[] = [];
    let paramIndex = startingParamIndex;

    for (const cond of parsed) {
      if (!cond.by || cond.value === undefined) continue;

      assertAllowedColumn(cond.by, allowedColumns);

      const sqlOp = getSQLOperator(cond.operator);

      if (sqlOp === "BETWEEN" && Array.isArray(cond.value)) {
        query += `"${cond.by}" BETWEEN $${paramIndex} AND $${paramIndex + 1} AND `;
        queryParams.push(cond.value[0], cond.value[1]);
        paramIndex += 2;
      } else {
        query += `"${cond.by}" ${sqlOp} $${paramIndex} AND `;
        queryParams.push(cond.value);
        paramIndex++;
      }
    }

    query = query.slice(0, -5); // Remove last ' AND '

    return { query, queryParams };
  } catch {
    throw new Err("Invalid filter query", 400);
  }
}

function buildSortQuery(
  sort: string,
  allowedColumns: string[],
): { query: string } {
  try {
    const parsed = JSON.parse(sort) as { by: string; order?: string };
    if (!parsed.by) return { query: "" };

    assertAllowedColumn(parsed.by, allowedColumns);

    const order = parsed.order?.toUpperCase() === "DESC" ? "DESC" : "ASC";
    const query = ` ORDER BY "${parsed.by}" ${order}`;

    return { query };
  } catch {
    throw new Err("Invalid sort query", 400);
  }
}

export default {
  getOffset,
  getPages,
  emptyOrRows,
  checkObject,
  buildFilterQuery,
  buildSortQuery,
};
