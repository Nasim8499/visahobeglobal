import { db, json } from "./_db.js";
export default async function handler(req, res) {
  try {
    const sql = db();
    const r = await sql`select now() as now, current_database() as db`;
    return json(res, 200, { ok: true, db: r[0].db, now: r[0].now });
  } catch (e) {
    return json(res, 500, { ok: false, error: String(e.message || e) });
  }
}
