import { db, ensureSchema, json } from "./_db.js";

export default async function handler(req, res) {
  try {
    await ensureSchema();
    const sql = db();
    const [tot] = await sql`select count(*)::int as applications, count(distinct country_id)::int as countries from visahobe.applications`;
    const [week] = await sql`select count(*)::int as last7 from visahobe.applications where created_at > now() - interval '7 days'`;
    const [byPurpose] = await sql`select coalesce(json_object_agg(purpose, c), '{}'::json) as purposes from (
      select purpose, count(*)::int as c from visahobe.applications group by purpose) s`;
    return json(res, 200, { ok: true, applications: tot.applications, countries: tot.countries, last7: week.last7, purposes: byPurpose.purposes });
  } catch (e) {
    return json(res, 500, { ok: false, error: String(e.message || e) });
  }
}
