import { bad, db, ensureSchema, json, newTracking, readBody } from "./_db.js";

const PURPOSES = ["Tourism", "Business", "Work permit", "Study", "Visiting family or friends", "Medical", "Transit"];

export default async function handler(req, res) {
  try {
    await ensureSchema();
    const sql = db();

    if (req.method === "GET") {
      const tracking = String(req.query.tracking || "").trim().toUpperCase();
      const email = String(req.query.email || "").trim();
      if (!tracking && !email) return bad(res, "tracking or email required");

      if (tracking) {
        const rows = await sql`select * from visahobe.applications where tracking_id = ${tracking} limit 1`;
        if (!rows.length) return json(res, 404, { ok: false, error: "not_found" });
        const events = await sql`select stage, note, created_at from visahobe.events where tracking_id = ${tracking} order by created_at asc`;
        return json(res, 200, { ok: true, application: rows[0], events });
      }
      const rows = await sql`select tracking_id, country_name, purpose, status, total, created_at from visahobe.applications where lower(email) = lower(${email}) order by created_at desc limit 20`;
      return json(res, 200, { ok: true, applications: rows });
    }

    if (req.method === "POST") {
      const b = await readBody(req);
      const name = String(b.fullName || b.name || "").trim();
      const email = String(b.email || "").trim();
      const passportNo = String(b.passportNo || "").trim().toUpperCase();
      const countryId = String(b.countryId || "").trim();
      const countryName = String(b.countryName || countryId).trim();
      const purpose = PURPOSES.includes(b.purpose) ? b.purpose : "Tourism";
      if (!name || name.length < 2) return bad(res, "invalid_name");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return bad(res, "invalid_email");
      if (!/^[A-Z0-9]{5,12}$/.test(passportNo)) return bad(res, "invalid_passport");
      if (!countryId) return bad(res, "invalid_country");

      const travellers = Math.min(9, Math.max(1, Number(b.travellers) || 1));
      const total = Number(b.total) || 0;
      const tracking = newTracking();

      const rows = await sql`insert into visahobe.applications
        (tracking_id, country_id, country_name, full_name, email, phone, passport_no, nationality, purpose,
         arrival, departure, travellers, option, speed, total, status, payload)
        values (${tracking}, ${countryId}, ${countryName}, ${name}, ${email}, ${String(b.phone || "")},
                ${passportNo}, ${String(b.nationality || "")}, ${purpose},
                ${b.arrival || null}, ${b.departure || null}, ${travellers},
                ${String(b.option || "single")}, ${String(b.speed || "standard")}, ${total}, 'received',
                ${JSON.stringify(b)}::jsonb)
        returning tracking_id, status, total, created_at`;

      await sql`insert into visahobe.events (tracking_id, stage, note)
        values (${tracking}, 'received', ${`Application received for ${countryName} · ${purpose}`})`;
      await sql`insert into visahobe.events (tracking_id, stage, note)
        values (${tracking}, 'document_check', 'Documents queued for expert check')`;

      return json(res, 201, { ok: true, ...rows[0] });
    }

    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  } catch (e) {
    return json(res, 500, { ok: false, error: String(e.message || e) });
  }
}
