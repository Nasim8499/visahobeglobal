import { ensureSchema, json } from "./_db.js";
export default async function handler(_req, res) {
  try { await ensureSchema(); return json(res, 200, { ok: true, schema: "visahobe" }); }
  catch (e) { return json(res, 500, { ok: false, error: String(e.message || e) }); }
}
