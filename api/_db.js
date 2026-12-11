import { neon } from "@neondatabase/serverless";

let sql;
export function db() {
  if (!sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL missing");
    sql = neon(url);
  }
  return sql;
}

export const TRACKING_RE = /^VH-\d{2}-\d{6}$/;

export function newTracking() {
  const yy = String(new Date().getFullYear()).slice(2);
  const n = Math.floor(100000 + Math.random() * 900000);
  return `VH-${yy}-${n}`;
}

export function json(res, code, body) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function bad(res, msg) {
  return json(res, 400, { ok: false, error: msg });
}

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export async function ensureSchema() {
  const sql = db();
  await sql`CREATE SCHEMA IF NOT EXISTS visahobe`;
  await sql`CREATE TABLE IF NOT EXISTS visahobe.applications (
    id serial PRIMARY KEY,
    tracking_id text UNIQUE NOT NULL,
    country_id text NOT NULL,
    country_name text NOT NULL,
    full_name text NOT NULL,
    email text NOT NULL,
    phone text,
    passport_no text NOT NULL,
    nationality text,
    purpose text NOT NULL DEFAULT 'Tourism',
    arrival date,
    departure date,
    travellers int NOT NULL DEFAULT 1,
    option text,
    speed text,
    total numeric(12,2) NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'received',
    source text DEFAULT 'web',
    payload jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS visahobe.events (
    id serial PRIMARY KEY,
    tracking_id text NOT NULL REFERENCES visahobe.applications(tracking_id) ON DELETE CASCADE,
    stage text NOT NULL,
    note text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS applications_email_idx ON visahobe.applications (lower(email))`;
  await sql`CREATE INDEX IF NOT EXISTS events_tracking_idx ON visahobe.events (tracking_id)`;
}
